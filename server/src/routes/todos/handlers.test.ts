import { describe, it, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import Fastify from 'fastify'
import fp from 'fastify-plugin'
import '@fastify/postgres'
import app from '../../app'

const DATABASE_URL = 'postgres://postgres:postgres@localhost:5433/bmad_playground'

async function buildApp() {
  const fastify = Fastify()
  process.env.DATABASE_URL = DATABASE_URL
  process.env.CORS_ORIGIN = '*'
  process.env.PORT = '3000'
  await fastify.register(fp(app))
  await fastify.ready()
  return fastify
}

describe('GET /api/todos', () => {
  let fastify: Awaited<ReturnType<typeof buildApp>>

  before(async () => {
    fastify = await buildApp()
  })

  after(async () => {
    await fastify.close()
  })

  beforeEach(async () => {
    await fastify.pg.query('DELETE FROM todos')
  })

  it('returns 200 with empty array when no todos exist', async () => {
    const res = await fastify.inject({ method: 'GET', url: '/api/todos' })

    assert.equal(res.statusCode, 200)
    assert.deepStrictEqual(res.json(), [])
  })

  it('returns 200 with array of todos in camelCase when data exists', async () => {
    await fastify.pg.query("INSERT INTO todos (text) VALUES ('Buy groceries'), ('Walk the dog')")

    const res = await fastify.inject({ method: 'GET', url: '/api/todos' })

    assert.equal(res.statusCode, 200)
    const todos = res.json()
    assert.equal(todos.length, 2)

    const todo = todos[0]
    assert.ok(todo.id, 'should have id')
    assert.ok(todo.text, 'should have text')
    assert.equal(typeof todo.completed, 'boolean')
    assert.ok(todo.createdAt, 'should have createdAt')
    assert.equal(todo.created_at, undefined, 'should not have snake_case field')

    // Verify ordering: most recent first (ORDER BY created_at DESC)
    const first = new Date(todos[0].createdAt).getTime()
    const second = new Date(todos[1].createdAt).getTime()
    assert.ok(first >= second, 'todos should be ordered by createdAt DESC')
  })
})

describe('POST /api/todos', () => {
  let fastify: Awaited<ReturnType<typeof buildApp>>

  before(async () => {
    fastify = await buildApp()
  })

  after(async () => {
    await fastify.close()
  })

  beforeEach(async () => {
    await fastify.pg.query('DELETE FROM todos')
  })

  it('creates todo and returns 201 with correct shape', async () => {
    const res = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { text: 'Buy groceries' },
    })

    assert.equal(res.statusCode, 201)
    const todo = res.json()
    assert.ok(todo.id, 'should have UUID id')
    assert.equal(todo.text, 'Buy groceries')
    assert.equal(todo.completed, false)
    assert.ok(todo.createdAt, 'should have createdAt')
    assert.equal(todo.created_at, undefined, 'should not have snake_case field')
  })

  it('returns 400 for empty body', async () => {
    const res = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: {},
    })

    assert.equal(res.statusCode, 400)
    const body = res.json()
    assert.ok(body.error)
    assert.equal(body.code, 'VALIDATION_ERROR')
    assert.equal(body.statusCode, 400)
  })

  it('returns 400 for empty text string', async () => {
    const res = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { text: '' },
    })

    assert.equal(res.statusCode, 400)
    const body = res.json()
    assert.ok(body.error)
    assert.equal(body.code, 'VALIDATION_ERROR')
    assert.equal(body.statusCode, 400)
  })

  it('returns 400 for whitespace-only text', async () => {
    const res = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { text: '   ' },
    })

    assert.equal(res.statusCode, 400)
    const body = res.json()
    assert.ok(body.error)
    assert.equal(body.code, 'VALIDATION_ERROR')
    assert.equal(body.statusCode, 400)
  })

  it('generates server-side UUID and defaults completed to false', async () => {
    const res = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { text: 'Test task' },
    })

    const todo = res.json()
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
    assert.match(todo.id, uuidRegex, 'id should be a UUID')
    assert.equal(todo.completed, false)
  })

  it('created todo appears in subsequent GET', async () => {
    await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { text: 'Persisted task' },
    })

    const res = await fastify.inject({ method: 'GET', url: '/api/todos' })
    const todos = res.json()

    assert.equal(todos.length, 1)
    assert.equal(todos[0].text, 'Persisted task')
  })
})

describe('PATCH /api/todos/:id', () => {
  let fastify: Awaited<ReturnType<typeof buildApp>>

  before(async () => {
    fastify = await buildApp()
  })

  after(async () => {
    await fastify.close()
  })

  beforeEach(async () => {
    await fastify.pg.query('DELETE FROM todos')
  })

  it('toggles completed false to true and returns 200 with updated todo', async () => {
    const created = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { text: 'Test toggle' },
    })
    const todo = created.json()
    assert.equal(todo.completed, false)

    const res = await fastify.inject({
      method: 'PATCH',
      url: `/api/todos/${todo.id}`,
      payload: { completed: true },
    })

    assert.equal(res.statusCode, 200)
    const updated = res.json()
    assert.equal(updated.completed, true)
    assert.equal(updated.id, todo.id)
    assert.equal(updated.text, 'Test toggle')
    assert.ok(updated.createdAt, 'should have createdAt')
  })

  it('toggles completed true to false and returns 200 with updated todo', async () => {
    const created = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { text: 'Test toggle back' },
    })
    const todo = created.json()

    // First toggle to true
    await fastify.inject({
      method: 'PATCH',
      url: `/api/todos/${todo.id}`,
      payload: { completed: true },
    })

    // Then toggle back to false
    const res = await fastify.inject({
      method: 'PATCH',
      url: `/api/todos/${todo.id}`,
      payload: { completed: false },
    })

    assert.equal(res.statusCode, 200)
    const updated = res.json()
    assert.equal(updated.completed, false)
  })

  it('returns 400 for invalid UUID', async () => {
    const res = await fastify.inject({
      method: 'PATCH',
      url: '/api/todos/not-a-uuid',
      payload: { completed: true },
    })

    assert.equal(res.statusCode, 400)
    const body = res.json()
    assert.ok(body.error)
    assert.equal(body.code, 'VALIDATION_ERROR')
    assert.equal(body.statusCode, 400)
  })

  it('returns 404 for non-existent but valid UUID', async () => {
    const res = await fastify.inject({
      method: 'PATCH',
      url: '/api/todos/00000000-0000-0000-0000-000000000000',
      payload: { completed: true },
    })

    assert.equal(res.statusCode, 404)
    const body = res.json()
    assert.equal(body.error, 'Todo not found')
    assert.equal(body.code, 'NOT_FOUND')
    assert.equal(body.statusCode, 404)
  })

  it('returns 400 when completed field is missing', async () => {
    const created = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { text: 'Test missing field' },
    })
    const todo = created.json()

    const res = await fastify.inject({
      method: 'PATCH',
      url: `/api/todos/${todo.id}`,
      payload: {},
    })

    assert.equal(res.statusCode, 400)
    const body = res.json()
    assert.ok(body.error)
    assert.equal(body.code, 'VALIDATION_ERROR')
    assert.equal(body.statusCode, 400)
  })

  it('returns 400 when completed is not a boolean', async () => {
    const created = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { text: 'Test bad type' },
    })
    const todo = created.json()

    const res = await fastify.inject({
      method: 'PATCH',
      url: `/api/todos/${todo.id}`,
      payload: { completed: 'yes' },
    })

    assert.equal(res.statusCode, 400)
    const body = res.json()
    assert.ok(body.error)
    assert.equal(body.code, 'VALIDATION_ERROR')
    assert.equal(body.statusCode, 400)
  })

  it('response includes all required fields', async () => {
    const created = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { text: 'Test fields' },
    })
    const todo = created.json()

    const res = await fastify.inject({
      method: 'PATCH',
      url: `/api/todos/${todo.id}`,
      payload: { completed: true },
    })

    const updated = res.json()
    assert.ok(updated.id, 'should have id')
    assert.ok(updated.text, 'should have text')
    assert.equal(typeof updated.completed, 'boolean')
    assert.ok(updated.createdAt, 'should have createdAt')
    assert.equal(updated.created_at, undefined, 'should not have snake_case field')
  })
})

describe('DELETE /api/todos/:id', () => {
  let fastify: Awaited<ReturnType<typeof buildApp>>

  before(async () => {
    fastify = await buildApp()
  })

  after(async () => {
    await fastify.close()
  })

  beforeEach(async () => {
    await fastify.pg.query('DELETE FROM todos')
  })

  it('deletes existing todo and returns 204 with no body', async () => {
    const created = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { text: 'To be deleted' },
    })
    const todo = created.json()

    const res = await fastify.inject({
      method: 'DELETE',
      url: `/api/todos/${todo.id}`,
    })

    assert.equal(res.statusCode, 204)
    assert.equal(res.body, '')
  })

  it('returns 404 for non-existent todo with valid UUID', async () => {
    const res = await fastify.inject({
      method: 'DELETE',
      url: '/api/todos/00000000-0000-0000-0000-000000000000',
    })

    assert.equal(res.statusCode, 404)
    const body = res.json()
    assert.equal(body.error, 'Todo not found')
    assert.equal(body.code, 'NOT_FOUND')
    assert.equal(body.statusCode, 404)
  })

  it('returns 400 for invalid UUID', async () => {
    const res = await fastify.inject({
      method: 'DELETE',
      url: '/api/todos/not-a-uuid',
    })

    assert.equal(res.statusCode, 400)
    const body = res.json()
    assert.ok(body.error)
    assert.equal(body.code, 'VALIDATION_ERROR')
    assert.equal(body.statusCode, 400)
  })

  it('todo is actually removed from database after delete', async () => {
    const created = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { text: 'Delete and verify' },
    })
    const todo = created.json()

    await fastify.inject({
      method: 'DELETE',
      url: `/api/todos/${todo.id}`,
    })

    const getRes = await fastify.inject({ method: 'GET', url: '/api/todos' })
    const todos = getRes.json()
    assert.equal(todos.length, 0, 'todo should be removed from database')
  })
})

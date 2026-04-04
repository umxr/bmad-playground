import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { mapTodo } from './mapTodo'

describe('mapTodo', () => {
  it('converts snake_case DB row to camelCase API shape', () => {
    const dbRow = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      text: 'Buy groceries',
      completed: false,
      created_at: new Date('2026-03-31T12:00:00.000Z'),
    }

    const result = mapTodo(dbRow)

    assert.deepStrictEqual(result, {
      id: '550e8400-e29b-41d4-a716-446655440000',
      text: 'Buy groceries',
      completed: false,
      createdAt: '2026-03-31T12:00:00.000Z',
    })
  })

  it('converts created_at Date to ISO 8601 string', () => {
    const dbRow = {
      id: 'abc-123',
      text: 'Test task',
      completed: true,
      created_at: new Date('2026-01-15T08:30:00.000Z'),
    }

    const result = mapTodo(dbRow)

    assert.equal(typeof result.createdAt, 'string')
    assert.equal(result.createdAt, '2026-01-15T08:30:00.000Z')
  })

  it('preserves all other fields unchanged', () => {
    const dbRow = {
      id: 'test-id',
      text: 'Some task',
      completed: true,
      created_at: new Date('2026-06-01T00:00:00.000Z'),
    }

    const result = mapTodo(dbRow)

    assert.equal(result.id, 'test-id')
    assert.equal(result.text, 'Some task')
    assert.equal(result.completed, true)
  })
})

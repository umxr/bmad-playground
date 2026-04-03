import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import { mapTodo } from '../../utils/mapTodo'

export async function getTodos(fastify: FastifyInstance) {
  const { rows } = await fastify.pg.query(
    'SELECT id, text, completed, created_at FROM todos ORDER BY created_at DESC'
  )
  return rows.map(mapTodo)
}

export async function createTodo(
  fastify: FastifyInstance,
  request: FastifyRequest<{ Body: { text: string } }>,
  reply: FastifyReply
) {
  const trimmed = request.body.text.trim()

  if (!trimmed) {
    return reply.status(400).send({
      error: 'Text is required',
      code: 'VALIDATION_ERROR',
      statusCode: 400
    })
  }

  const { rows } = await fastify.pg.query(
    'INSERT INTO todos (text) VALUES ($1) RETURNING id, text, completed, created_at',
    [trimmed]
  )

  return reply.status(201).send(mapTodo(rows[0]))
}

export async function updateTodo(
  fastify: FastifyInstance,
  request: FastifyRequest<{ Params: { id: string }; Body: { completed: boolean } }>,
  reply: FastifyReply
) {
  const { rows } = await fastify.pg.query(
    'UPDATE todos SET completed = $1 WHERE id = $2 RETURNING id, text, completed, created_at',
    [request.body.completed, request.params.id]
  )

  if (rows.length === 0) {
    return reply.code(404).send({ error: 'Todo not found', code: 'NOT_FOUND', statusCode: 404 })
  }

  return reply.code(200).send(mapTodo(rows[0]))
}

export async function deleteTodo(
  fastify: FastifyInstance,
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) {
  const { rowCount } = await fastify.pg.query(
    'DELETE FROM todos WHERE id = $1',
    [request.params.id]
  )

  if (!rowCount) {
    return reply.code(404).send({ error: 'Todo not found', code: 'NOT_FOUND', statusCode: 404 })
  }

  return reply.code(204).send()
}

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

import { FastifyPluginAsync } from 'fastify'
import { getTodosResponseSchema, todoResponseSchema, createTodoBodySchema } from './schemas'
import { getTodos, createTodo } from './handlers'

const todos: FastifyPluginAsync = async (fastify) => {
  fastify.get('/', {
    schema: {
      response: { 200: getTodosResponseSchema }
    }
  }, async (_request, _reply) => {
    return getTodos(fastify)
  })

  fastify.post('/', {
    schema: {
      body: createTodoBodySchema,
      response: { 201: todoResponseSchema }
    }
  }, async (request, reply) => {
    return createTodo(fastify, request as any, reply)
  })
}

export default todos

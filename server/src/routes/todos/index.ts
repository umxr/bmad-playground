import { FastifyPluginAsync } from 'fastify'
import {
  getTodosResponseSchema,
  todoResponseSchema,
  createTodoBodySchema,
  todoParamsSchema,
  updateTodoBodySchema,
} from './schemas'
import { getTodos, createTodo, updateTodo, deleteTodo } from './handlers'

const todos: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    '/',
    {
      schema: {
        response: { 200: getTodosResponseSchema },
      },
    },
    async (_request, _reply) => {
      return getTodos(fastify)
    }
  )

  fastify.post(
    '/',
    {
      schema: {
        body: createTodoBodySchema,
        response: { 201: todoResponseSchema },
      },
    },
    async (request, reply) => {
      return createTodo(fastify, request as Parameters<typeof createTodo>[1], reply)
    }
  )

  fastify.patch<{ Params: { id: string }; Body: { completed: boolean } }>(
    '/:id',
    {
      schema: {
        params: todoParamsSchema,
        body: updateTodoBodySchema,
        response: { 200: todoResponseSchema },
      },
    },
    async (request, reply) => updateTodo(fastify, request, reply)
  )

  fastify.delete<{ Params: { id: string } }>(
    '/:id',
    {
      schema: {
        params: todoParamsSchema,
        response: { 204: { type: 'null' } },
      },
    },
    async (request, reply) => deleteTodo(fastify, request, reply)
  )
}

export default todos

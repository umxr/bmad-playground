export const todoResponseSchema = {
  type: 'object',
  required: ['id', 'text', 'completed', 'createdAt'],
  properties: {
    id: { type: 'string', format: 'uuid' },
    text: { type: 'string' },
    completed: { type: 'boolean' },
    createdAt: { type: 'string', format: 'date-time' }
  }
} as const

export const createTodoBodySchema = {
  type: 'object',
  required: ['text'],
  properties: {
    text: { type: 'string', minLength: 1, maxLength: 500 }
  }
} as const

export const getTodosResponseSchema = {
  type: 'array',
  items: todoResponseSchema
} as const

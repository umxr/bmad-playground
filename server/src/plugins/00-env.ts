import fp from 'fastify-plugin'
import fastifyEnv from '@fastify/env'

const schema = {
  type: 'object',
  required: ['DATABASE_URL', 'CORS_ORIGIN', 'PORT'],
  properties: {
    DATABASE_URL: { type: 'string' },
    CORS_ORIGIN: { type: 'string' },
    PORT: { type: 'integer', default: 3000 },
  },
}

export default fp(async (fastify) => {
  await fastify.register(fastifyEnv, {
    schema,
    dotenv: true,
  })
})

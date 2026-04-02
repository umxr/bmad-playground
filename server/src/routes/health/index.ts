import { FastifyPluginAsync } from 'fastify'

const health: FastifyPluginAsync = async (fastify) => {
  fastify.get('/', async (_request, _reply) => {
    await fastify.pg.query('SELECT 1')
    return { status: 'ok' }
  })
}

export default health

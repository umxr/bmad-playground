import fp from 'fastify-plugin'
import type { FastifyError } from 'fastify'

export default fp(async (fastify) => {
  fastify.setErrorHandler((error: FastifyError, _request, reply) => {
    const statusCode = error.statusCode ?? 500
    const code = error.validation ? 'VALIDATION_ERROR' : (error.code ?? 'INTERNAL_SERVER_ERROR')

    fastify.log.error(error)

    reply.status(statusCode).send({
      error: statusCode >= 500 ? 'Internal Server Error' : error.message,
      code,
      statusCode,
    })
  })
})

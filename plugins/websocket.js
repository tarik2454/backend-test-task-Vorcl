const fastifyWebsocket = require('@fastify/websocket');
const connectRealtime = require('../services/realtimeSocket');

module.exports = async fastify => {
  await fastify.register(fastifyWebsocket);
  fastify.get('/ws', { websocket: true }, connectRealtime);
};

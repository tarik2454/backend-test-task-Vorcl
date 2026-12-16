const { createServer } = require('node:http');
const { WebSocketServer } = require('ws');
const fastify = require('../server');
const connectRealtime = require('../services/realtimeSocket');

const ready = fastify.ready();
const server = createServer((request, response) => {
  ready.then(
    () => fastify.server.emit('request', request, response),
    () => {
      response.writeHead(503, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ message: 'Service unavailable' }));
    }
  );
});
const sockets = new WebSocketServer({ noServer: true });

server.on('upgrade', (request, socket, head) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  if (!['/ws', '/api/index'].includes(path)) {
    socket.end('HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n');
    return;
  }
  sockets.handleUpgrade(request, socket, head, connectRealtime);
});

module.exports = server;

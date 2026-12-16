const WebSocket = require('ws');

function connectRealtime(client) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    client.close(1011, 'Realtime service is not configured');
    return;
  }

  const model = process.env.OPENAI_REALTIME_MODEL || 'gpt-realtime-2.1-mini';
  const upstream = new WebSocket(
    'wss://api.openai.com/v1/realtime?model=' + encodeURIComponent(model),
    { headers: { Authorization: 'Bearer ' + key } }
  );

  upstream.on('message', data => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data.toString());
    }
  });
  upstream.on('error', () => {
    // Errors can include upstream service details. Return only the status.
    if (client.readyState === WebSocket.OPEN) {
      client.close(1011, 'Realtime service connection failed');
    }
  });
  upstream.on('close', () => {
    if (client.readyState === WebSocket.OPEN) {
      client.close(1000, 'Realtime session ended');
    }
  });
  client.on('message', data => {
    if (upstream.readyState === WebSocket.OPEN) {
      upstream.send(data.toString());
    } else if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({ error: 'Realtime connection is not ready' }));
    }
  });
  client.on('error', () => upstream.terminate());
  client.on('close', () => {
    if (upstream.readyState === WebSocket.OPEN) upstream.close();
    if (upstream.readyState === WebSocket.CONNECTING) upstream.terminate();
  });
}

module.exports = connectRealtime;

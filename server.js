const http = require("http");
const WebSocket = require("ws");

const TARGET = "ws://51.222.8.7:2242885";
const PORT = process.env.PORT || 8080;

const server = http.createServer((req, res) => {
  res.writeHead(200);
  res.end("Wasmer WebSocket Proxy Active");
});

const wss = new WebSocket.Server({
  server,
  perMessageDeflate: false,
});

wss.on("connection", (client) => {
  const target = new WebSocket(TARGET, {
    perMessageDeflate: false,
  });

  target.on("open", () => {
    client.on("message", (data, isBinary) => {
      if (target.readyState === WebSocket.OPEN) {
        target.send(data, { binary: isBinary });
      }
    });

    target.on("message", (data, isBinary) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data, { binary: isBinary });
      }
    });
  });

  const cleanup = () => {
    if (client.readyState === WebSocket.OPEN || client.readyState === WebSocket.CONNECTING) {
      client.close();
    }
    if (target.readyState === WebSocket.OPEN || target.readyState === WebSocket.CONNECTING) {
      target.close();
    }
  };

  client.on("close", cleanup);
  target.on("close", cleanup);
  client.on("error", cleanup);
  target.on("error", cleanup);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Proxy listening on port ${PORT} -> ${TARGET}`);
});

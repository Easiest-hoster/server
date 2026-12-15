const http = require("http");
const WebSocket = require("ws");

const TARGET = "ws://51.222.8.7:26139";
const PORT = process.env.PORT || 8080;

const server = http.createServer((req, res) => {
  res.writeHead(200);
  res.end("Wasmer WebSocket Proxy Active");
});

const wss = new WebSocket.Server({ server });

wss.on("connection", (client) => {
  const target = new WebSocket(TARGET);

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

  client.on("close", () => target.close());
  target.on("close", () => client.close());
  client.on("error", (err) => {
    console.error("Client socket error:", err.message);
    target.close();
  });
  target.on("error", (err) => {
    console.error("FreeMcServer connection error:", err.message);
    client.close();
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Proxy listening on port ${PORT} -> ${TARGET}`);
});

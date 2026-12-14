export default {
  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("WebSocket Proxy Active", { status: 200 });
    }

    const [clientSocket, serverSocket] = Object.values(new WebSocketPair());
    serverSocket.accept();

    const targetResp = await fetch("http://51.222.8.7:26139", {
      headers: { Upgrade: "websocket" },
    });

    const targetSocket = targetResp.webSocket;
    if (!targetSocket) {
      serverSocket.close(1011, "Upstream failed");
      return new Response("Connection failed", { status: 502 });
    }
    targetSocket.accept();

    serverSocket.addEventListener("message", (e) => {
      if (targetSocket.readyState === WebSocket.OPEN) targetSocket.send(e.data);
    });
    targetSocket.addEventListener("message", (e) => {
      if (serverSocket.readyState === WebSocket.OPEN) serverSocket.send(e.data);
    });

    serverSocket.addEventListener("close", () => targetSocket.close());
    targetSocket.addEventListener("close", () => serverSocket.close());

    return new Response(null, { status: 101, webSocket: clientSocket });
  },
};

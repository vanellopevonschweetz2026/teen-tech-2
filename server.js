const WebSocket = require("ws");

const wss = new WebSocket.Server({ port: process.env.PORT || 10000 });
const rooms = {};

wss.on("connection", (ws) => {

  ws.on("message", (message) => {
    const data = JSON.parse(message);

    // JOIN ROOM
    if (data.type === "join") {
      ws.room = data.room;
      ws.role = data.role;
      ws.name = data.name;

      if (!rooms[data.room]) rooms[data.room] = [];
      rooms[data.room].push(ws);
    }

    // CHAT RELAY
    if (data.type === "chat") {
      rooms[data.room]?.forEach(client => {
        if (client !== ws) {
          client.send(JSON.stringify({
            type: "chat",
            sender: data.sender,
            message: data.message
          }));
        }
      });
    }

    // DANGER -> USER
    if (data.type === "danger") {
      rooms[data.room]?.forEach(client => {
        if (client.role === "user") {
          client.send(JSON.stringify({ type: "danger" }));
        }
      });
    }

    // ESCALATE -> PARENT
    if (data.type === "escalate") {
      rooms[data.room]?.forEach(client => {
        if (client.role === "parent") {
          client.send(JSON.stringify({
            type: "escalation",
            reason: data.reason
          }));
        }
      });
    }

    // CLEAR ALL ALERTS
    if (data.type === "clear") {
      rooms[data.room]?.forEach(client => {
        client.send(JSON.stringify({ type: "clear" }));
      });
    }

  });

  ws.on("close", () => {
    if (ws.room && rooms[ws.room]) {
      rooms[ws.room] = rooms[ws.room].filter(client => client !== ws);
    }
  });

});

console.log("TeenTech Secure Server Running (Chat + Pager)");

const { Server } = require("socket.io");

let io;

function initSocket(httpServer) {
  io = new Server(httpServer, { cors: { origin: "*" } });

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);
    io.emit("online_users", io.engine.clientsCount);

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
      io.emit("online_users", io.engine.clientsCount);
    });
  });

  return io;
}

function getIO() {
  if (!io) throw new Error("Socket.IO has not been initialized");
  return io;
}

module.exports = { initSocket, getIO };

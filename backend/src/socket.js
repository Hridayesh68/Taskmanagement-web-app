import { Server } from "socket.io";

let io;

export const setupSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: [
        "http://localhost:5173",
        "http://localhost:5175",
        "https://taskmanagement-web-app.vercel.app"
      ],
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log(`User connected to socket: ${socket.id}`);

    socket.on("subscribe", (username) => {
      // Allow users to join a room by their username so we can target notifications
      if (username) {
        socket.join(username);
        console.log(`User ${username} subscribed to their notification queue.`);
        
        io.to(username).emit("notifications", {
          sender: username,
          message: "Successfully connected to notifications via Socket.io",
        });
      }
    });

    socket.on("test", (payload) => {
      // payload: { message: string, username: string }
      if (payload && payload.username) {
        console.log(`Received test message from user: ${payload.username}`);
        io.to(payload.username).emit("notifications", {
          sender: payload.username,
          message: `Test message received: ${payload.message}`,
        });
      }
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIo = () => {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
};

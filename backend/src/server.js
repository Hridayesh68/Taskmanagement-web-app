import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import { setupSocket } from "./socket.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

// Setup Socket.io
setupSocket(server);

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5175",
  "https://taskmanagement-web-app.vercel.app"
];

app.use(cors({
  origin: true, // Allow all origins during debug
  credentials: true
}));
app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/task/admin", adminRoutes);
app.use("/task", taskRoutes);
app.use("/notification", notificationRoutes);

const PORT = process.env.PORT || 5000;

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR caught:", err);
  res.status(err.status || 500).json({
    error: err.name || "Internal Server Error",
    message: err.message,
    stack: err.stack
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

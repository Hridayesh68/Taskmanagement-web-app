import prisma from "../utils/prisma.js";
import { getIo } from "../socket.js";

// This mimics the Spring Boot scheduler task conceptually.
// The frontend can trigger it manually, or we can use node-cron to run it automatically.
export const checkUpcomingTasks = async (req, res) => {
  try {
    const io = getIo();
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);

    // Find tasks that are due in the next 24 hours
    const tasks = await prisma.task.findMany({
      where: {
        deadline: {
          gte: now,
          lte: tomorrow,
        },
        status: { not: 'COMPLETED' } // assuming there's a status
      },
      include: { user: true }
    });

    for (const task of tasks) {
      if (task.user && task.user.username) {
        // Send notification via socket.io
        io.to(task.user.username).emit("notifications", {
          sender: "System",
          message: `Reminder: Task '${task.title}' is due at ${task.deadline.toLocaleString()}`
        });
      }
    }

    res.json("Notification check completed");
  } catch (error) {
    console.error("Error checking upcoming tasks:", error);
    res.status(500).json({ error: "Server error" });
  }
};

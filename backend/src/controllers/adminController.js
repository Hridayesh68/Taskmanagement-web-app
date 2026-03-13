import prisma from "../utils/prisma.js";

export const getAllTaskFromAdmin = async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      include: {
        user: { select: { id: true, username: true, email: true } }
      }
    });
    res.json(tasks);
  } catch (error) {
    console.error("Admin - get all tasks error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

export const deleteAnyTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    
    await prisma.task.delete({
      where: { id: parseInt(taskId) }
    });
    res.json("Task deleted by admin");
  } catch (error) {
    console.error("Admin - delete task error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

export const updateAnyTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { title, description, deadline, priority, status } = req.body;
    
    const task = await prisma.task.findUnique({
      where: { id: parseInt(taskId) }
    });

    if (!task) return res.status(404).json({ error: "Task not found" });

    const updated = await prisma.task.update({
      where: { id: parseInt(taskId) },
      data: {
        title: title !== undefined ? title : task.title,
        description: description !== undefined ? description : task.description,
        deadline: deadline !== undefined ? (deadline ? new Date(deadline) : null) : task.deadline,
        priority: priority !== undefined ? parseInt(priority) : task.priority,
        status: status !== undefined ? status : task.status
      }
    });

    res.json(updated);
  } catch (error) {
    console.error("Admin - update task error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        role: true
      }
    });
    res.json(users);
  } catch (error) {
    console.error("Admin - get all users error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

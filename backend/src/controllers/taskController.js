import prisma from "../utils/prisma.js";

// Pagination helper
const paginate = (page = 0, size = 10) => {
  return {
    skip: parseInt(page) * parseInt(size),
    take: parseInt(size),
  };
};

export const createTask = async (req, res) => {
  try {
    console.log("DEBUG - Incoming Task Creation Body:", JSON.stringify(req.body, null, 2));
    const { title, description, deadline, priority, status } = req.body;
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        deadline: deadline ? new Date(deadline) : null,
        priority: parseInt(priority) || 0,
        status: status || "pending",
        userId: userId
      }
    });
    
    res.json(task);
  } catch (error) {
    console.error("DEBUG - Full Error Object:", JSON.stringify(error, null, 2));
    console.error("Error creating task:", error);
    res.status(500).json({ error: "Server error", message: error.message });
  }
};

export const getAllTask = async (req, res) => {
  try {
    const { page = 0, size = 10 } = req.query;
    const userId = req.user.id;
    
    const [tasks, totalTasks] = await Promise.all([
      prisma.task.findMany({
        where: { userId },
        ...paginate(page, size),
      }),
      prisma.task.count({ where: { userId } })
    ]);

    const totalPages = Math.ceil(totalTasks / size);

    // Mimicking Spring Data REST Page response partially
    res.json({
      content: tasks,
      totalElements: totalTasks,
      totalPages: totalPages === 0 ? 1 : totalPages,
      number: parseInt(page),
      size: parseInt(size)
    });
  } catch (error) {
    console.error("Error getting tasks:", error);
    res.status(500).json({ error: "Server error" });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { title, description, deadline, priority, status } = req.body;
    const userId = req.user.id;

    const task = await prisma.task.findFirst({
      where: { id: parseInt(taskId), userId: userId }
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
    console.error("Error updating task:", error);
    res.status(500).json({ error: "Server error" });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const userId = req.user.id;

    const task = await prisma.task.findFirst({
      where: { id: parseInt(taskId), userId: userId }
    });

    if (!task) return res.status(404).json({ error: "Task not found" });

    await prisma.task.delete({ where: { id: parseInt(taskId) } });
    res.json("Successfully deleted");
  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(500).json({ error: "Server error" });
  }
};

export const sortByDeadLine = async (req, res) => {
  try {
    const { page = 0, size = 10, order = "asc" } = req.query;
    const userId = req.user.id;

    const [pageContent, totalTasks] = await Promise.all([
      prisma.task.findMany({
        where: { userId },
        orderBy: { deadline: order },
        ...paginate(page, size)
      }),
      prisma.task.count({ where: { userId } })
    ]);

    const totalPages = Math.ceil(totalTasks / size);

    res.json({
      pageContent,
      totalPages,
      page: parseInt(page),
      totalElements: totalTasks
    });
  } catch (error) {
    console.error("Error sorting tasks default to null in some cases:", error);
    res.status(500).json({ error: "Server error" });
  }
};

export const sortByPriority = async (req, res) => {
  try {
    const { page = 0, size = 10, order = "asc" } = req.query;
    const userId = req.user.id;

    const [pageContent, totalTasks] = await Promise.all([
      prisma.task.findMany({
        where: { userId },
        orderBy: { priority: order },
        ...paginate(page, size)
      }),
      prisma.task.count({ where: { userId } })
    ]);

    const totalPages = Math.ceil(totalTasks / size);

    res.json({
      pageContent,
      totalPages,
      page: parseInt(page),
      totalElements: totalTasks
    });
  } catch (error) {
    console.error("Error sorting priority:", error);
    res.status(500).json({ error: "Server error" });
  }
};

export const searchTasks = async (req, res) => {
  try {
    const { query } = req.query;
    const userId = req.user.id;

    const tasks = await prisma.task.findMany({
      where: {
        userId,
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } }
        ]
      }
    });

    res.json(tasks);
  } catch (error) {
    console.error("Error searching tasks:", error);
    res.status(500).json({ error: "Server error" });
  }
};

export const filterTask = async (req, res) => {
  try {
    const { start, end, status } = req.query;
    const userId = req.user.id;

    const whereClause = { userId };
    
    if (status) {
      whereClause.status = status;
    }
    
    if (start || end) {
      whereClause.deadline = {};
      if (start) whereClause.deadline.gte = new Date(start);
      if (end) whereClause.deadline.lte = new Date(end);
    }

    const tasks = await prisma.task.findMany({ where: whereClause });
    res.json(tasks);
  } catch (error) {
    console.error("Error filtering tasks:", error);
    res.status(500).json({ error: "Server error" });
  }
};

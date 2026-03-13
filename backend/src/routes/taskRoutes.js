import express from "express";
import { authenticateToken } from "../middleware/auth.js";
import { 
  createTask, 
  getAllTask, 
  updateTask, 
  deleteTask, 
  sortByDeadLine, 
  sortByPriority, 
  searchTasks, 
  filterTask 
} from "../controllers/taskController.js";

const router = express.Router();

router.use(authenticateToken);

router.post("/create", createTask);
router.get("/gettasks", getAllTask);
router.put("/update/:taskId", updateTask);
router.delete("/delete/:taskId", deleteTask);
router.get("/deadline", sortByDeadLine);
router.get("/priority", sortByPriority);
router.get("/search", searchTasks);
router.get("/filter", filterTask);

export default router;

import express from "express";
import { authenticateToken, authorizeAdmin } from "../middleware/auth.js";
import { 
  getAllTaskFromAdmin, 
  deleteAnyTask, 
  updateAnyTask, 
  getAllUsers 
} from "../controllers/adminController.js";

const router = express.Router();

// All admin routes need authentication AND admin authorization
router.use(authenticateToken);
router.use(authorizeAdmin);

router.get("/all-tasks", getAllTaskFromAdmin);
router.delete("/delete/:taskId", deleteAnyTask);
router.put("/update/:taskId", updateAnyTask);
router.get("/users", getAllUsers);

export default router;

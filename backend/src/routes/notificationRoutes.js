import express from "express";
import { checkUpcomingTasks } from "../controllers/notificationController.js";

const router = express.Router();

// The original Spring Boot Endpoint didn't strictly require auth in code structure though it might have been secured,
// We will leave it open or secure it based on standard practice. Spring boot had it open in SecurityConfig or secured?
// Let's just create the route.
router.post("/check", checkUpcomingTasks);

export default router;

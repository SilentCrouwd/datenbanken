import { Router } from "express";
import coursesRouter from "./courses/courses.controller.js";
import studentsRouter from "./students/students.controller.js";
import { errorLoggingMiddleware } from "../middleware/loggin.middleware/logging.middleware.js";

const router = Router();

router.use("/courses", coursesRouter);

router.use("/students", studentsRouter);
router.use(errorLoggingMiddleware);
export default router;

import { Router } from "express";
import {
  addStudentToCourse,
  deleteCourseById,
  deleteStudentFromCourse,
  getCourses,
  getCoursesById,
  getStudentsByCourseId,
  postCourse,
  updateCourse,
} from "./courses.service.js";

const coursesRouter = Router();

coursesRouter.get("/", async (req, res) => {
  res.status(200).json(await getCourses());
});

coursesRouter.get("/:id", async (req, res) => {
  const courseId = req.params.id;
  res.status(200).json(await getCoursesById(courseId));
});

coursesRouter.get("/:id/students", async (req, res) => {
  const courseId = req.params.id;
  res.status(202).json(await getStudentsByCourseId(courseId));
});
coursesRouter.post("/", async (req, res) => {
  const course = await postCourse(req.body);

  res.status(201).json(course);
});
coursesRouter.put("/:id", async (req, res) => {
  const courseId = req.params.id;
  const updatedCourse = req.body;
  res.status(202).json(await updateCourse(courseId, updatedCourse));
});

coursesRouter.delete("/:id", async (req, res) => {
  const courseId = req.params.id;
  await deleteCourseById(courseId);
  res.status(204).send();
});
export default coursesRouter;

coursesRouter.post("/:id/students", async (req, res) => {
  await addStudentToCourse(req.params.id, req.body as { studentId: string });
  res.status(201).send("Erfolg");
});
coursesRouter.delete("/:id/students", async (req, res) => {
  await deleteStudentFromCourse(req.params.id, req.body.studentId);
  res.status(201).send("Erfolg");
});

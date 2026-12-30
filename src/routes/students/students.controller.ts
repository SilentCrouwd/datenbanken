import { Router } from "express";
import {
  addCourseToStudent,
  deleteStudent,
  getStudentById,
  getStudents,
  postStudent,
  updateStudent,
} from "./students.service.js";

const studentsRouter = Router();

studentsRouter.get("/", async (req, res) => {
  res.status(200).json(await getStudents());
});
studentsRouter.get("/:id", async (req, res) => {
  const id = req.params.id;

  res.status(200).json(await getStudentById(id));
});

studentsRouter.post("/", async (req, res) => {
  const studentName = req.body.name;
  res.status(200).json(await postStudent(studentName));
});
studentsRouter.put("/:id", async (req, res) => {
  const id = req.params.id;
  const updatedName = req.body.name;
  res.status(201).json(await updateStudent(id, updatedName));
});

studentsRouter.delete("/:id", async (req, res) => {
  const studentId = req.params.id;
  await deleteStudent(studentId);
  res.status(202).send();
});
export default studentsRouter;

studentsRouter.post("/:id/course", async (req, res) => {
  const id = req.params.id;

  res
    .status(201)
    .json(await addCourseToStudent(id, req.body as { courseId: string }));
});

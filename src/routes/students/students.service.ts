import { HttpException } from "../../logging/errors/HttpException.js";
import logger from "../../logging/logging.service.js";
import { addCourseToStudentToDb } from "../courses/courses.db.service.js";
import {
  deleteStudentFromDb,
  getStudentByIdFromDb,
  getStudentsFromDb,
  postStudentToDb,
  updateStudentToDb,
} from "./students.db.service.js";
import type { addCourseToStudentDTO } from "./students.interface.js";

export async function getStudents() {
  const students = await getStudentsFromDb();
  if (!students) {
    logger.error("Keine Studenten gefunden");
    throw new HttpException(404, "keine Studenten gefunden");
  }
  return students;
}

export async function getStudentById(studentId: string) {
  const student = await getStudentByIdFromDb(studentId);
  if (!student) {
    logger.error("Keine Studenten gefunden");
    throw new HttpException(404, "keine Studenten gefunden");
  }
  if (!studentId) {
    logger.error("bitte gib eine gültige Id ein");
    throw new HttpException(404, "bitte gib eine gültige Id ein");
  }
  return student;
}

export async function postStudent(studentName: string) {
  if (!studentName) {
    logger.error("Bitte gib einen Gültigen Namen ein");
    throw new HttpException(404, "Bitte gib einen Gültigen Namen ein");
  }

  const student = await postStudentToDb(studentName);
  if (!student) {
    logger.error("Student konnte nicht angelegt werden");
    throw new HttpException(404, "Student konnte nicht angelegt werden");
  }
  return student;
}
export async function updateStudent(studentId: string, updatedName: string) {
  if (!studentId || !updatedName) {
    logger.error("Bitte gib einen gültige Id und Namen ein");
    throw new HttpException(404, "Bitte gib einen gültige Id und Namen ein");
  }
  const updatedStudent = await updateStudentToDb(studentId, updatedName);
  if (!updatedStudent) {
    logger.error("kein Student gefunden");
    throw new HttpException(404, "kein Student gefunden");
  }
  return updatedStudent;
}
export async function deleteStudent(studentId: string) {
  if (!studentId) {
    logger.error("bitte gib eine gültige Id ein");
    throw new HttpException(404, "bitte gib eine gültige Id ein");
  }
  return deleteStudentFromDb(studentId);
}
export async function addCourseToStudent(
  studentId: string,
  addCourseToStudentData: addCourseToStudentDTO,
) {
  if (!studentId) {
    logger.error("student_id nicht gefunden");
    throw new HttpException(400, "Keine student_Id vorhanden");
  }

  if (!addCourseToStudentData.courseId) {
    logger.error("course id nicht gefunden");
    throw new HttpException(400, "Keine course_Id vorhanden");
  }
  return addCourseToStudentToDb(studentId, addCourseToStudentData);
}

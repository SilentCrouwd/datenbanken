import { HttpException } from "../../logging/errors/HttpException.js";
import logger from "../../logging/logging.service.js";
import { getStudentsByCourseIdFromDb } from "../students/students.db.service.js";
import {
  getCoursesFromDb,
  getCourseFromDbById,
  postCourseToDb,
  updateCourseToDb,
  deleteCourseFromDb,
  addStudentToCourseToDb,
  deleteStudentFromCourseInDb,
} from "./courses.db.service.js";
import type {
  addStudentToCourseDto,
  CreateCoursesDto,
} from "./courses.interface.js";
import type { Course } from "./couses.model.js";

export async function getCourses(): Promise<Course> {
  return (await getCoursesFromDb()) as Course;
}
export async function getCoursesById(id: string) {
  if (!id) {
    logger.info("course id is required");
    throw new HttpException(404, "course id is required");
  }
  const course = await getCourseFromDbById(id);
  if (!course) {
    logger.error(`course with id:${id} is not found`);
    throw new HttpException(404, `course with id:${id} is not found`);
  }
  return course;
}
export async function postCourse(courseData: CreateCoursesDto) {
  if (!courseData) {
    logger.info("Keine Kursdaten Vorhanden");
    throw new HttpException(404, "Keine Kursdaten vorhanden");
  }
  return await postCourseToDb(courseData);
}

export async function getStudentsByCourseId(courseId: string) {
  if (!courseId) {
    logger.info("course id is required");
    throw new HttpException(404, "course id is required");
  }
  return await getStudentsByCourseIdFromDb(courseId);
}
export async function updateCourse(
  courseId: string,
  courseData: CreateCoursesDto,
) {
  if (!courseId) {
    logger.info("courseId ist nicht vorhanden");
    throw new HttpException(404, "keine id gefunden");
  }

  if (!courseData) {
    logger.info("course name ist nicht Vorhanden");
    throw new HttpException(404, "course name nicht gefunden");
  }

  return await updateCourseToDb(courseId, courseData);
}
export async function deleteCourseById(courseId: string) {
  if (!courseId) {
    logger.error("course id nicht gefunden");
    throw new HttpException(404, "Keine Id vorhanden");
  }
  return deleteCourseFromDb(courseId);
}

export async function addStudentToCourse(
  courseId: string,
  addStudentToCourseData: addStudentToCourseDto,
) {
  if (!courseId) {
    logger.error("course id nicht gefunden");
    throw new HttpException(400, "Keine Id vorhanden");
  }

  if (!addStudentToCourseData.studentId) {
    logger.error("Student_id nicht gefunden");
    throw new HttpException(400, "Keine Student_Id vorhanden");
  }
  return await addStudentToCourseToDb(courseId, addStudentToCourseData);
}
export async function deleteStudentFromCourse(
  courseId: string,
  studentId: string,
): Promise<void> {
  if (!courseId) {
    logger.error("course id nicht gefunden");
    throw new HttpException(400, "Keine course_Id vorhanden");
  }

  if (!studentId) {
    logger.error("Student id nicht gefunden");
    throw new HttpException(400, "Keine student_Id vorhanden");
  }
  return deleteStudentFromCourseInDb(courseId, studentId);
}

import {
  Course_StudentModel,
  type Course_Student,
} from "./course-students.model.js";

export async function insertCourseStudent(
  studentId: string,
  courseId: string,
): Promise<Course_Student | null> {
  const updatedEnty = await Course_StudentModel.create({
    courseId: courseId,
    studentId: studentId,
  });
  return updatedEnty;
}

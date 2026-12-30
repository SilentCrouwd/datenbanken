import type { Database } from "../../db/db.types.js";

export type CreateStudentDto = {
  name: string;
};
export type addCourseToStudentDTO = {
  courseId: string;
};

export type student = Database["public"]["Tables"]["Students"]["Row"];
export type students = Database["public"]["Tables"]["Students"]["Row"][];
export type courseStudents =
  Database["public"]["Tables"]["course_student"]["Row"];

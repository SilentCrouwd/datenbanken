import type { Database } from "../../db/db.types.js";

export type CreateCoursesDto = {
  name: string;
};
export type addStudentToCourseDto = {
  studentId: string;
};

export type course = Database["public"]["Tables"]["course"]["Row"];

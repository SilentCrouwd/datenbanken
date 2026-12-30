import {
  Course_StudentModel,
  type Course_Student,
} from "../course-student/course-students.model.js";
import { supabase } from "../../db/db.js";
import logger from "../../logging/logging.service.js";
import { StudentModel, type Student } from "../students/student.model.js";
import type {
  addCourseToStudentDTO,
  student,
} from "../students/students.interface.js";
import type {
  addStudentToCourseDto,
  course,
  CreateCoursesDto,
} from "./courses.interface.js";
import { CourseModel, type Course } from "./couses.model.js";
import { insertCourseStudent } from "../course-student/course-students.db.service.js";

async function getCoursesFromSupabase() {
  console.log("Fetching Courses from Supabase");
  const { data: course, error } = await supabase.from("course").select("*");
  if (error) {
    logger.error("ErrorMessage", error);
    throw error;
  } else {
    return course;
  }
}

export async function getCourseFromSupabaseById(
  id: string,
): Promise<course | null> {
  const { data: course, error } = await supabase
    .from("course")
    .select("*,students:course_student(student:Students(*))")
    .eq("id", id)
    .limit(1)
    .maybeSingle();
  if (error) {
    logger.error("ErrorMessage", error);
    throw error;
  }
  if (!course) {
    return null;
  }

  const flatCourse = {
    ...course,
    students: course.students.map((studententry) => {
      return studententry.student;
    }),
  };
  return flatCourse;
}
export async function postCourseInSupabase(
  courseData: CreateCoursesDto,
): Promise<course> {
  const { data, error } = await supabase
    .from("course")
    .insert([{ name: courseData.name }])
    .select()
    .single();
  if (error) {
    logger.error("ErrorMessage", error);
    throw error;
  }
  return data;
}

async function updateCourseInSupabase(
  courseId: string,
  courseData: CreateCoursesDto,
): Promise<course> {
  const { data, error } = await supabase
    .from("course")
    .update({ name: courseData.name })
    .eq("id", courseId)
    .select()
    .single();
  if (error) {
    logger.error("ErrorMessage", error);
    throw error;
  }
  return data;
}

async function deleteCourseFromSupabase(courseId: string): Promise<void> {
  const { error } = await supabase.from("course").delete().eq("id", courseId);
  if (error) {
    throw error;
  }
}

async function getStudentsByCourseIdFromSupabase(
  courseId: string,
): Promise<{ students: student }[] | null> {
  const { data, error } = await supabase
    .from("course_student")
    .select("students:Students(*),course(name)")
    .eq("course_id", courseId);
  if (error) {
    logger.error("ErrorMessage", error);
    throw error;
  }

  return data;
}
async function addStudentToCourseInSupabase(
  courseId: string,
  addStudentToCourseData: addStudentToCourseDto,
): Promise<void> {
  const { error } = await supabase.from("course_student").insert({
    course_id: courseId,
    student_id: addStudentToCourseData.studentId,
  });
  if (error) {
    throw error;
  }
}

async function deleteStudentFromCourseInSupabase(
  courseId: string,
  studentId: string,
) {
  const { error } = await supabase
    .from("course_student")
    .delete()
    .eq("course_id", courseId)
    .eq("student_id", studentId);
  if (error) {
    throw error;
  }
}
async function addCourseToStudentInSupabase(
  studentId: string,
  addCourseToStudentData: addCourseToStudentDTO,
) {
  const { error } = await supabase
    .from("course_student")
    .insert([
      { course_id: addCourseToStudentData.courseId, student_id: studentId },
    ]);
  if (error) {
    throw error;
  }
}

async function getCoursesFromMongoDb(): Promise<Course | null> {
  const courses = await CourseModel.find().populate("student").exec();
  return courses;
}

async function createCourseInMongoDb(
  courseData: CreateCoursesDto,
): Promise<Course> {
  const course = new CourseModel({ name: courseData.name });
  return await course.save();
}
async function getCourseFromMongoDbById(
  courseId: string,
): Promise<Course | null> {
  const course = await CourseModel.findById(courseId)
    .populate("student")
    .exec();
  return course;
}
async function updateCourseInMongoDb(
  courseId: string,
  courseData: CreateCoursesDto,
): Promise<Course | null> {
  const updatedCourse = await CourseModel.findOneAndUpdate(
    { _id: courseId },
    {
      name: courseData.name,
    },
    { returnDocument: "after", runValidators: true }, //Neu in Mongoose NEW ist. Zeigt UpdatedValue an
  );
  return updatedCourse;
}
async function deleteCourseFromMongoDb(courseId: string): Promise<void | null> {
  return await CourseModel.findByIdAndDelete({ _id: courseId });
}
async function addStudentToCourseInMongoDb(
  courseId: string,
  addStudentToCourseData: addStudentToCourseDto,
): Promise<Course_Student | null> {
  const updatedCourse = await insertCourseStudent(
    courseId,
    addStudentToCourseData.studentId,
  );

  return updatedCourse;
}
//  es ist nur add To student auf die neue DB angepasst den rest muss ich ncoh mchan

async function addCourseToStudentInMongoDb(
  studentId: string,
  addCourseToStudentData: addCourseToStudentDTO,
): Promise<Student | null> {
  const updatedStudent = await insertCourseStudent(
    addCourseToStudentData.courseId,
    studentId,
  );
  return updatedStudent;
}

export {
  getCoursesFromMongoDb as getCoursesFromDb,
  getCourseFromMongoDbById as getCourseFromDbById,
  createCourseInMongoDb as postCourseToDb,
  updateCourseInMongoDb as updateCourseToDb,
  deleteCourseFromMongoDb as deleteCourseFromDb,
  getStudentsByCourseIdFromSupabase as getStudentsByCourseIdFromDb,
  addStudentToCourseInMongoDb as addStudentToCourseToDb,
  deleteStudentFromCourseInSupabase as deleteStudentFromCourseInDb,
  addCourseToStudentInMongoDb as addCourseToStudentToDb,
};

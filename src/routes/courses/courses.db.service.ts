import {
  Course_StudentModel,
  type Course_Student,
} from "../course-student/course-students.model.js";
import { supabase } from "../../db/db.js";
import logger from "../../logging/logging.service.js";
import { type Student } from "../students/student.model.js";
import type { addCourseToStudentDTO } from "../students/students.interface.js";
import type {
  addStudentToCourseDto,
  course,
  CreateCoursesDto,
} from "./courses.interface.js";
import { CourseModel, type Course } from "./couses.model.js";
import { insertCourseStudent } from "../course-student/course-students.db.service.js";
import { Types, type PipelineStage } from "mongoose";

async function getCoursesFromSupabase() {
  console.log("Fetching Courses from Supabase");
  const { data: course, error } = await supabase.from("course").select("*");
  if (error) {
    logger.error("ErrorMessage", error);
    throw error;
  } else {
    console.log("Fetched from Supabase");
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
  const courses = await CourseModel.aggregate(buildAggregateCourse()).exec();
  console.log("Fetched from MongoDb");
  return courses as Course;
}

async function createCourseInMongoDb(
  courseData: CreateCoursesDto,
): Promise<Course> {
  const course = new CourseModel({ name: courseData.name });
  return (await course.save()) as Course;
}
export async function getCourseFromMongoDbById(
  courseId: string,
): Promise<Course | null> {
  const result = await CourseModel.aggregate(buildAggregateCourse(courseId));

  return result as Course;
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
  return updatedCourse as Course;
}
async function deleteCourseFromMongoDb(courseId: string): Promise<void | null> {
  return await CourseModel.findByIdAndDelete({ _id: courseId });
}
async function addStudentToCourseInMongoDb(
  courseId: string,
  addStudentToCourseData: addStudentToCourseDto,
): Promise<Course_Student | null> {
  const updatedCourse = await insertCourseStudent(
    addStudentToCourseData.studentId,
    courseId,
  );

  return updatedCourse;
}
async function addCourseToStudentInMongoDb(
  studentId: string,
  addCourseToStudentData: addCourseToStudentDTO,
): Promise<Student | null> {
  const updatedStudent = await insertCourseStudent(
    studentId,
    addCourseToStudentData.courseId,
  );
  return updatedStudent as Student;
}

function buildAggregateCourse(courseId?: string): PipelineStage[] {
  const pipeline = [];

  if (courseId) {
    pipeline.push({
      $match: { _id: new Types.ObjectId(courseId) },
    });
  }
  pipeline.push(
    {
      $lookup: {
        from: "course_students",
        localField: "_id",
        foreignField: "courseId",
        as: "result",
      },
    },
    {
      $unwind: {
        path: "$result",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "students",
        localField: "result.studentId",
        foreignField: "_id",
        as: "students",
      },
    },
    {
      $unwind: {
        path: "$students",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $group: {
        _id: "$_id",
        name: {
          $first: "$name",
        },
        students: {
          $push: "$students",
        },
      },
    },
  );
  return pipeline;
}
async function deleteStudentFromCourseInMongoDb(
  courseId: string,
  studentId: string,
): Promise<void> {
  await Course_StudentModel.findOneAndDelete({
    studentId: studentId,
    courseId: courseId,
  });
}

const isMongoDb = process.env.DATABASE === "mongoDb";

const getCoursesFromDb = isMongoDb
  ? getCoursesFromMongoDb
  : getCoursesFromSupabase;

const getCourseFromDbById = isMongoDb
  ? getCourseFromMongoDbById
  : getCourseFromSupabaseById;

const postCourseToDb = isMongoDb ? createCourseInMongoDb : postCourseInSupabase;

const updateCourseToDb = isMongoDb
  ? updateCourseInMongoDb
  : updateCourseInSupabase;

const deleteCourseFromDb = isMongoDb
  ? deleteCourseFromMongoDb
  : deleteCourseFromSupabase;

const addStudentToCourseToDb = isMongoDb
  ? addStudentToCourseInMongoDb
  : addStudentToCourseInSupabase;

const deleteStudentFromCourseInDb = isMongoDb
  ? deleteStudentFromCourseInMongoDb
  : deleteStudentFromCourseInSupabase;

const addCourseToStudentToDb = isMongoDb
  ? addCourseToStudentInMongoDb
  : addCourseToStudentInSupabase;

export {
  getCoursesFromDb,
  getCourseFromDbById,
  postCourseToDb,
  updateCourseToDb,
  deleteCourseFromDb,
  addStudentToCourseToDb,
  deleteStudentFromCourseInDb,
  addCourseToStudentToDb,
};

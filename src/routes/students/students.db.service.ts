import { Types, type PipelineStage } from "mongoose";
import { supabase } from "../../db/db.js";
import logger from "../../logging/logging.service.js";
import { StudentModel, type Student } from "./student.model.js";
import type {
  CreateStudentDto,
  student,
  students,
} from "./students.interface.js";
import { getCourseFromMongoDbById } from "../courses/courses.db.service.js";

export async function getStudentsFromSupabase(): Promise<students | null> {
  const { data: Students, error } = await supabase
    .from("Students")
    .select("*, course: course_student(course(*))");
  if (error) {
    logger.error({ message: error.message });
    throw error;
  }
  if (!Students) {
    return null;
  }

  const flatStudents = Students.map((student) => {
    return {
      ...student,
      course: student.course.map((entry) => {
        return entry.course;
      }),
    };
  });
  console.log("fetched from Supabase");
  return flatStudents;
}

export async function getStudentFromSubabaseById(
  studentId: string,
): Promise<student | null> {
  let { data: Students, error } = await supabase
    .from("Students")
    .select("*, course: course_student(course(*))")
    .eq("id", studentId)
    .limit(1)
    .maybeSingle();
  if (error) {
    logger.error({ message: error.message });
    throw error;
  }
  if (!Students) {
    return null;
  }
  const detailsStudent = {
    ...Students,
    course: Students.course.map((courseEntry) => {
      return courseEntry.course;
    }),
  };
  return detailsStudent;
}

export async function postStudentInSupabase(
  studentName: string,
): Promise<CreateStudentDto | null> {
  const { data, error } = await supabase
    .from("Students")
    .insert([{ name: studentName }])
    .select("*")
    .limit(1)
    .maybeSingle();
  if (error) {
    logger.error({ message: error.message });
    throw error;
  }
  return data;
}

export async function updateStudentInSupabase(
  studentId: string,
  studentName: string,
): Promise<CreateStudentDto | null> {
  const { data, error } = await supabase
    .from("Students")
    .update({ name: studentName })
    .eq("id", studentId)
    .select("*")
    .limit(0)
    .maybeSingle();
  if (error) {
    logger.error({ Message: error.message });
    throw error;
  }
  return data;
}

export async function deleteStudentFromSupabase(
  studentId: string,
): Promise<void> {
  const { error } = await supabase
    .from("Students")
    .delete()
    .eq("id", studentId);
  if (error) {
    logger.error({ message: error.message });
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
async function createStudentInMongoDb(
  addStudentName: string,
): Promise<Student | null> {
  const newStudent = new StudentModel({ name: addStudentName });
  return (await newStudent.save()) as Student;
}
async function getStudentsFromMongoDb(): Promise<Student[] | null> {
  const students = await StudentModel.aggregate(
    buildAggregateForStudent(),
  ).exec();
  console.log("fetched from MongoDb");
  return students;
}
async function getStudentFromMongoDbById(
  studentId: string,
): Promise<Student | null> {
  const student = await StudentModel.aggregate(
    buildAggregateForStudent(studentId),
  ).exec();
  return student[0];
}

async function updateStudentInMongoDb(
  studentId: string,
  studentName: string,
): Promise<Student | null> {
  const updatedStudent = await StudentModel.findByIdAndUpdate(
    studentId,
    {
      name: studentName,
    },
    { returnDocument: "after" },
  ).exec();
  return { ...updatedStudent, courses: [] };
}

async function deleteStudentFromMongoDb(studentId: string): Promise<void> {
  await StudentModel.findByIdAndDelete(studentId).exec();
}

async function getStudentsByCourseIdFromMongoDb(courseId: string) {
  return await getCourseFromMongoDbById(courseId);
}

function buildAggregateForStudent(studentId?: string): PipelineStage[] {
  const pipeline = [];
  if (studentId) {
    pipeline.push({
      $match: {
        _id: new Types.ObjectId(studentId),
      },
    });
  }
  pipeline.push(
    {
      $lookup: {
        from: "course_students",
        localField: "_id",
        foreignField: "studentId",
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
        from: "courses",
        localField: "result.courseId",
        foreignField: "_id",
        as: "courses",
      },
    },
    {
      $unwind: {
        path: "$courses",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $group: {
        _id: "$_id",
        name: {
          $first: "$name",
        },
        createdAt: {
          $first: "$createdAt",
        },
        courses: {
          $push: "$courses",
        },
      },
    },
  );
  return pipeline;
}
const isMongoDb = process.env.DATABASE === "mongoDb";
const getStudentsFromDb = isMongoDb
  ? getStudentsFromMongoDb
  : getStudentsFromSupabase;

const getStudentByIdFromDb = isMongoDb
  ? getStudentFromMongoDbById
  : getStudentFromSubabaseById;
const postStudentToDb = isMongoDb
  ? createStudentInMongoDb
  : postStudentInSupabase;
const updateStudentToDb = isMongoDb
  ? updateStudentInMongoDb
  : updateStudentInSupabase;
const deleteStudentFromDb = isMongoDb
  ? deleteStudentFromMongoDb
  : deleteStudentFromSupabase;
const getStudentsByCourseIdFromDb = isMongoDb
  ? getStudentsByCourseIdFromMongoDb
  : getStudentsByCourseIdFromSupabase;

export {
  getStudentsFromDb,
  getStudentByIdFromDb,
  postStudentToDb,
  updateStudentToDb,
  deleteStudentFromDb,
  getStudentsByCourseIdFromDb,
};

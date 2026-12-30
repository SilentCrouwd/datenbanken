import { supabase } from "../../db/db.js";
import logger from "../../logging/logging.service.js";
import { StudentModel, type Student } from "./student.model.js";
import type {
  CreateStudentDto,
  student,
  students,
} from "./students.interface.js";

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
async function createStudentInMongoDb(
  addStudentName: string,
): Promise<Student | null> {
  const newStudent = new StudentModel({ name: addStudentName });
  return await newStudent.save();
}
async function getStudentsFromMongoDb(): Promise<Student[] | null> {
  const students = await StudentModel.find().populate("course").exec();
  return students;
}
async function getStudentFromMongoDbById(
  studentId: string,
): Promise<Student | null> {
  const student = await StudentModel.findOne({ _id: studentId })
    .populate("course")
    .exec();
  return student;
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
  return updatedStudent;
}

async function deleteStudentFromMongoDb(studentId: string): Promise<void> {
  await StudentModel.findByIdAndDelete(studentId).exec();
}
export {
  getStudentsFromMongoDb as getStudentsFromDb,
  getStudentFromMongoDbById as getStudentFromDb,
  createStudentInMongoDb as postStudentToDb,
  updateStudentInMongoDb as updateStudentToDb,
  deleteStudentFromMongoDb as deleteStudentFromDb,
};

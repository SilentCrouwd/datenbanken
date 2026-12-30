import mongoose, { Schema, type InferSchemaType } from "mongoose";

export const Course_StudentsSchema = new Schema({
  studentId: { type: Schema.Types.ObjectId, ref: "Student" },
  courseId: { type: Schema.Types.ObjectId, ref: "Course" },
  grade: { type: Number, default: 4 },
});
export const Course_StudentModel = mongoose.model(
  "Course_Student",
  Course_StudentsSchema,
);

export type Course_Student = InferSchemaType<typeof Course_StudentModel>;

import mongoose, { Schema, type InferSchemaType } from "mongoose";
import type { Student } from "../students/student.model.js";

const courseSchema = new Schema({
  name: { type: String, required: true },
});

export const CourseModel = mongoose.model("Course", courseSchema);

export type Course = InferSchemaType<typeof CourseModel> & {
  students?: Student[] | null;
};

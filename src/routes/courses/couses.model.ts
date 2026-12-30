import mongoose, { Schema, type InferSchemaType } from "mongoose";

const courseSchema = new Schema({
  name: { type: String, required: true },
  student: { type: Schema.Types.ObjectId, ref: "Course_Student" },
});

export const CourseModel = mongoose.model("Course", courseSchema);

export type Course = InferSchemaType<typeof CourseModel>;

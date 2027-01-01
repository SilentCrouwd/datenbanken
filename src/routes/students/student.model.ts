import mongoose, { Schema, type InferSchemaType } from "mongoose";
import type { Course } from "../courses/couses.model.js";

export const StudentSchema = new Schema({
  name: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export const StudentModel = mongoose.model("Student", StudentSchema);

export type Student = InferSchemaType<typeof StudentModel> & {
  courses?: Course[] | null;
};

import mongoose, { Schema, type InferSchemaType } from "mongoose";

export const StudentSchema = new Schema({
  name: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  course: [{ type: Schema.Types.ObjectId, ref: "Course_Student" }],
});

export const StudentModel = mongoose.model("Student", StudentSchema);

export type Student = InferSchemaType<typeof StudentModel>;

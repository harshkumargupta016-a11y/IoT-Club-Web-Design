import mongoose, { Schema } from "mongoose";

export const PROJECT_STATUSES = ["draft", "pending_approval", "active", "completed", "rejected"];

const projectSchema = new Schema(
  {
    code: { type: String, trim: true, maxlength: 32 },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 140,
    },
    summary: { type: String, required: true, trim: true, maxlength: 500 },
    level: {
      type: String,
      enum: ["ENTRY-LEVEL", "INTERMEDIATE", "ADVANCED"],
      default: "ENTRY-LEVEL",
    },
    tags: [{ type: String, trim: true, maxlength: 40 }],
    repositoryUrl: { type: String, trim: true, maxlength: 500 },
    guideUrl: { type: String, trim: true, maxlength: 500 },
    featured: { type: Boolean, default: false, required: true },
    status: {
      type: String,
      enum: PROJECT_STATUSES,
      default: "active",
      required: true,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewNote: { type: String, trim: true, maxlength: 400 },
  },
  { timestamps: true }
);

projectSchema.index({ status: 1, featured: -1, createdAt: -1 });

export const ProjectModel = mongoose.models.Project || mongoose.model("Project", projectSchema);

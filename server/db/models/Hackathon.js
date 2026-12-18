import mongoose, { Schema } from "mongoose";

export const HACKATHON_STATUSES = [
  "draft",
  "registration_open",
  "in_progress",
  "judging",
  "results_published",
  "completed",
];

const hackathonSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 140,
    },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    status: {
      type: String,
      enum: HACKATHON_STATUSES,
      default: "registration_open",
      required: true,
    },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    minTeamSize: { type: Number, default: 1, min: 1 },
    maxTeamSize: { type: Number, default: 4, min: 1 },
    isPublic: { type: Boolean, default: true, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

hackathonSchema.index({ status: 1, startsAt: -1 });

export const HackathonModel =
  mongoose.models.Hackathon || mongoose.model("Hackathon", hackathonSchema);

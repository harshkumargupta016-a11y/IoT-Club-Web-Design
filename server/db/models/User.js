import mongoose, { Schema } from "mongoose";

export const USER_ROLES = ["participant", "member", "core", "admin"];
export const USER_STATUSES = ["active", "suspended"];

const userSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: USER_ROLES,
      default: "member",
      required: true,
    },
    status: {
      type: String,
      enum: USER_STATUSES,
      default: "active",
      required: true,
    },
    tokenVersion: { type: Number, default: 0, required: true },
    department: { type: String, trim: true, maxlength: 100 },
    track: { type: String, trim: true, maxlength: 60 },
    bio: { type: String, trim: true, maxlength: 500 },
    skills: { type: [String], default: [] },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, status: 1 });

export const UserModel = mongoose.models.User || mongoose.model("User", userSchema);

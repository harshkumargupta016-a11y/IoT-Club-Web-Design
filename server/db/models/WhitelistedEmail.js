import mongoose, { Schema } from "mongoose";

const whitelistedEmailSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    source: {
      type: String,
      enum: ["application_approval", "manual"],
      default: "manual",
      required: true,
    },
    applicationId: { type: Schema.Types.ObjectId, ref: "MembershipApplication" },
    addedBy: { type: Schema.Types.ObjectId, ref: "User" },
    note: { type: String, trim: true, maxlength: 300 },
    usedAt: { type: Date },
  },
  { timestamps: true }
);

export const WhitelistedEmailModel =
  mongoose.models.WhitelistedEmail || mongoose.model("WhitelistedEmail", whitelistedEmailSchema);

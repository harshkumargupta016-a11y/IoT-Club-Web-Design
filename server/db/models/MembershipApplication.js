import mongoose, { Schema } from "mongoose";

export const APPLICATION_STATUSES = ["pending", "approved", "rejected"];

const membershipApplicationSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    enrollmentNumber: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 40,
    },
    yearOfStudy: { type: Number, min: 1, max: 5, default: 1 },
    department: { type: String, trim: true, maxlength: 120 },
    interestCategory: { type: String, required: true, trim: true, maxlength: 60 },
    interestSubCategory: { type: String, required: true, trim: true, maxlength: 120 },
    statement: { type: String, trim: true, maxlength: 1000 },
    agreedToGuidelines: { type: Boolean, required: true },
    connectTarget: { type: String, trim: true, maxlength: 120 },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: "pending",
      required: true,
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },
    reviewNote: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

membershipApplicationSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } }
);
membershipApplicationSchema.index({ status: 1, createdAt: -1 });

export const MembershipApplicationModel =
  mongoose.models.MembershipApplication ||
  mongoose.model("MembershipApplication", membershipApplicationSchema);

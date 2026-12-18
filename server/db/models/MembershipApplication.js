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
    interestCategory: { type: String, required: true, trim: true, maxlength: 60 },
    interestSubCategory: { type: String, required: true, trim: true, maxlength: 120 },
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

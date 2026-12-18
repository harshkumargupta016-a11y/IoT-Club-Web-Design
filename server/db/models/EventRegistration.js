import mongoose, { Schema } from "mongoose";

const eventRegistrationSchema = new Schema(
  {
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    status: {
      type: String,
      enum: ["confirmed", "waitlisted", "cancelled"],
      default: "confirmed",
      required: true,
    },
    notes: { type: String, trim: true, maxlength: 400 },
  },
  { timestamps: true }
);

eventRegistrationSchema.index(
  { eventId: 1, email: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["confirmed", "waitlisted"] } },
  }
);

export const EventRegistrationModel =
  mongoose.models.EventRegistration ||
  mongoose.model("EventRegistration", eventRegistrationSchema);

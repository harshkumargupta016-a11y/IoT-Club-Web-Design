import mongoose, { Schema } from "mongoose";

export const EVENT_STATUSES = ["draft", "published", "completed", "cancelled"];
export const EVENT_CATEGORIES = ["upcoming", "past"];
export const EVENT_TYPES = ["workshop", "seminar", "competition", "meetup", "session"];
export const EVENT_MODES = ["in_person", "online", "hybrid"];

const eventSchema = new Schema(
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
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    type: { type: String, enum: EVENT_TYPES, default: "workshop", required: true },
    mode: { type: String, enum: EVENT_MODES, default: "in_person", required: true },
    day: { type: String, required: true, trim: true, maxlength: 8 },
    month: { type: String, required: true, trim: true, uppercase: true, maxlength: 12 },
    eventGroup: {
      type: String,
      enum: EVENT_CATEGORIES,
      default: "upcoming",
      required: true,
    },
    venue: { type: String, trim: true, maxlength: 200, default: "SOI IoT Lab, DAVV" },
    startsAt: { type: Date },
    capacity: { type: Number, min: 1, default: null },
    registeredCount: { type: Number, min: 0, default: 0, required: true },
    imageKey: { type: String, trim: true, maxlength: 80, default: "event_photo_1" },
    imageUrl: { type: String, trim: true, maxlength: 500 },
    actionLabel: { type: String, trim: true, maxlength: 40, default: "Register" },
    externalUrl: { type: String, trim: true, maxlength: 500 },
    status: {
      type: String,
      enum: EVENT_STATUSES,
      default: "published",
      required: true,
    },
    isPublic: { type: Boolean, default: true, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

eventSchema.index({ status: 1, eventGroup: 1, createdAt: -1 });

export const EventModel = mongoose.models.Event || mongoose.model("Event", eventSchema);

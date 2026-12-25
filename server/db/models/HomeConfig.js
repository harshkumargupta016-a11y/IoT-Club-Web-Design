import mongoose, { Schema } from "mongoose";

const homePersonSubSchema = new Schema(
  {
    id: { type: String, required: true, trim: true, maxlength: 64 },
    group: { type: String, enum: ["faculty", "team"], required: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    imageKey: { type: String, trim: true, maxlength: 80 },
    imageUrl: { type: String, trim: true, maxlength: 500 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    linkedinUrl: { type: String, trim: true, maxlength: 500 },
    canConnect: { type: Boolean, default: true },
    order: { type: Number, default: 0, required: true },
  },
  { _id: false }
);

const homeSocialLinkSubSchema = new Schema(
  {
    id: { type: String, required: true, trim: true, maxlength: 64 },
    label: { type: String, required: true, trim: true, maxlength: 80 },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    external: { type: Boolean, default: true },
  },
  { _id: false }
);

const homeConfigSchema = new Schema(
  {
    key: { type: String, enum: ["primary"], unique: true, default: "primary", required: true },
    hero: {
      eyebrow: { type: String, trim: true, maxlength: 120 },
      titleTop: { type: String, trim: true, maxlength: 40 },
      titleBottom: { type: String, trim: true, maxlength: 40 },
      statement: { type: String, trim: true, maxlength: 160 },
      tagline: { type: String, trim: true, maxlength: 400 },
    },
    about: {
      headline: { type: String, trim: true, maxlength: 140 },
      subtext: { type: String, trim: true, maxlength: 600 },
      caption: { type: String, trim: true, maxlength: 120 },
    },
    eventsSection: {
      title: { type: String, trim: true, maxlength: 80 },
      subtitle: { type: String, trim: true, maxlength: 240 },
    },
    peopleSection: {
      title: { type: String, trim: true, maxlength: 80 },
      subtitle: { type: String, trim: true, maxlength: 240 },
      people: { type: [homePersonSubSchema], default: [] },
    },
    joinSection: {
      title: { type: String, trim: true, maxlength: 80 },
      subtitle: { type: String, trim: true, maxlength: 160 },
      headline: { type: String, trim: true, maxlength: 120 },
      description: { type: String, trim: true, maxlength: 400 },
    },
    socialLinks: { type: [homeSocialLinkSubSchema], default: [] },
    footer: {
      tagline: { type: String, trim: true, maxlength: 240 },
    },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export const HomeConfigModel =
  mongoose.models.HomeConfig || mongoose.model("HomeConfig", homeConfigSchema);

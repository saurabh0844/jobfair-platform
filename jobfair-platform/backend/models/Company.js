
import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    jobfairId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobFair",
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    contactPerson: {
      type: String,
      required: true,
      trim: true,
    },
    mobile: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    industry: {
      type: String,
      required: true,
      trim: true,
    },
    jobRoles: [String],
    vacancies: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Company", schema);

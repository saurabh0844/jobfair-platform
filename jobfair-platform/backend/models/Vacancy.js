
import mongoose from "mongoose";

const vacancySchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    jobfairId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobFair",
      required: true,
    },
    jobTitle: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    skills: {
      type: [String],
      default: [],
    },
    location: {
      type: String,
      required: true,
    },
    salary: {
      type: String,
      default: "Not specified",
    },
    vacancies: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Vacancy", vacancySchema);

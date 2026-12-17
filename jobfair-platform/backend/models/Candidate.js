import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    jobfairId: { type: mongoose.Schema.Types.ObjectId, ref: "JobFair", required: true, index: true },
    fullName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    college: { type: String, required: true, trim: true },
    qualification: { type: String, required: true, trim: true },
    skills: [String],
  },
  { timestamps: true }
);
export default mongoose.model("Candidate", schema);

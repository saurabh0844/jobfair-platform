
import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    jobfairId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobFair",
      required: true,
      index: true,
    },

    stallNumber: {
      type: String,
      required: true,
      trim: true,
    },

    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      default: null,
    },

    status: {
      type: String,
      enum: ["Available", "Allotted"],
      default: "Available",
    },
  },
  { timestamps: true }
);

schema.index({ jobfairId: 1, stallNumber: 1 }, { unique: true });

export default mongoose.model("Stall", schema);

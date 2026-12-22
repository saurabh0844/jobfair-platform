import { Router } from "express";
import JobCard from "../models/JobCard.js";
import Vacancy from "../models/Vacancy.js";
import studentAuth from "../middleware/studentAuth.js";

const router = Router();

// Get logged-in student's dashboard
router.get("/", studentAuth, async (req, res) => {
  try {
    const student = await JobCard.findOne({
      _id: req.studentId,
      isActive: true,
    }).select("-activationCode");

    if (!student) {
      return res.status(403).json({
        error: "Please activate your Job Card first",
      });
    }

    const vacancies = await Vacancy.find()
      .populate("companyId", "companyName industry email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      student: {
        fullName: student.fullName,
        email: student.email,
        college: student.college,
        qualification: student.qualification,
        skills: student.skills,
      },
      vacancies,
    });
  } catch (error) {
    console.error("Student dashboard error:", error);

    return res.status(500).json({
      error: "Unable to load student dashboard",
    });
  }
});

export default router;
import { Router } from "express";
import companyAuth from "../middleware/companyAuth.js";
import Company from "../models/Company.js";
import Vacancy from "../models/Vacancy.js";
import JobCard from "../models/JobCard.js";
import { sendEmail } from "../utils/sendEmail.js";
import { appendToExcel } from "../utils/excelWriter.js";

const router = Router();

// Company posts a new vacancy
router.post("/", companyAuth, async (req, res) => {
  try {
    const company = await Company.findById(req.companyId);

    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }

    const {
      jobTitle,
      description,
      skills,
      location,
      salary,
      vacancies,
    } = req.body;

    if (!jobTitle || !description || !location || !vacancies) {
      return res.status(400).json({
        error: "Please fill all required fields",
      });
    }

    const vacancy = await Vacancy.create({
      companyId: company._id,
      jobfairId: company.jobfairId,
      jobTitle,
      description,
      skills: Array.isArray(skills)
        ? skills
        : String(skills || "").split(",").map((s) => s.trim()).filter(Boolean),
      location,
      salary: salary || "Not specified",
      vacancies: Number(vacancies),
    });
    await appendToExcel("Vacancies", {
  "Record ID": vacancy._id.toString(),
  "Company ID": vacancy.companyId.toString(),
  "Job Fair ID": vacancy.jobfairId.toString(),
  "Job Title": vacancy.jobTitle,
  "Description": vacancy.description,
  "Skills": vacancy.skills,
  "Location": vacancy.location,
  "Salary": vacancy.salary,
  "Vacancies": vacancy.vacancies,
  "Created At": vacancy.createdAt,
});

    // Notify all activated Job Card students
    const students = await JobCard.find({ isActive: true }).select("email");

    for (const student of students) {
      try {
        await sendEmail(
          student.email,
          `New Job Vacancy: ${jobTitle}`,
          `A new job vacancy has been posted by ${company.companyName}.

Job Title: ${jobTitle}
Location: ${location}
Salary: ${salary || "Not specified"}

Please login to your Student Dashboard to view details.

Regards,
JobFair Team`
        );
      } catch (emailError) {
        console.error("Student notification failed:", student.email);
      }
    }

    return res.status(201).json({
      success: true,
      message: "Vacancy posted successfully",
      vacancy,
    });
  } catch (error) {
    console.error("Vacancy posting error:", error);
    return res.status(500).json({ error: "Unable to post vacancy" });
  }
});

// Get vacancies posted by logged-in company
router.get("/", companyAuth, async (req, res) => {
  try {
    const vacancies = await Vacancy.find({
      companyId: req.companyId,
    }).sort({ createdAt: -1 });

    return res.json({ success: true, vacancies });
  } catch (error) {
    return res.status(500).json({ error: "Unable to load vacancies" });
  }
});

export default router;
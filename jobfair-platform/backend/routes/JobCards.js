
import { Router } from "express";
import JobCard from "../models/JobCard.js";
import { sendEmail } from "../utils/sendEmail.js";
import Counter from "../models/Counter.js";
import jwt from "jsonwebtoken";
import { appendToExcel, updateExcelRow } from "../utils/excelWriter.js";

const router = Router();

// Job Card Registration
router.post("/register", async (req, res) => {
  try {
    const {
      fullName,
      mobile,
      email,
      college,
      qualification,
      skills,
      address,
    } = req.body;

    const data = {
      fullName: String(fullName || "").trim(),
      mobile: String(mobile || "").trim(),
      email: String(email || "").trim().toLowerCase(),
      college: String(college || "").trim(),
      qualification: String(qualification || "").trim(),
      skills: String(skills || "").trim(),
      address: String(address || "").trim(),
    };

    if (Object.values(data).some((value) => !value)) {
      return res.status(400).json({
        error: "Please fill all fields",
      });
    }

    if (!/^\d{10}$/.test(data.mobile)) {
      return res.status(400).json({
        error: "Mobile number must be 10 digits",
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(data.email)) {
      return res.status(400).json({
        error: "Enter a valid email",
      });
    }

    const existing = await JobCard.findOne({ email: data.email });

    if (existing) {
      return res.status(409).json({
        error: "This email is already registered for a Job Card",
      });
    }

    const counter = await Counter.findOneAndUpdate(
  { _id: "jobCard2027" },
  { $inc: { seq: 1 } },
  { new: true, upsert: true, setDefaultsOnInsert: true }
);

if (counter.seq > 1000000) {
  return res.status(400).json({
    error: "All Job Card activation codes have been used",
  });
}

const activationCode = `JF2027${String(counter.seq).padStart(5, "0")}`;

    const student = await JobCard.create({
      ...data,
      activationCode,
      isActive: false,
    });

    await appendToExcel("JobCards", {
  "Record ID": student._id.toString(),
  "Full Name": student.fullName,
  "Mobile": student.mobile,
  "Email": student.email,
  "College": student.college,
  "Qualification": student.qualification,
  "Skills": student.skills,
  "Address": student.address,
  "Is Active": student.isActive,
  "Created At": student.createdAt,
  "Updated At": student.updatedAt,
});

    let emailSent = true;

    try {
      await sendEmail(
        data.email,
        "Job Card Registration Successful",
        `Hello ${data.fullName},

Your Job Card registration was successful.

Your Unique Activation Code is:

${activationCode}

Please use this code on the Job Card page to activate your Job Card.

Regards,
JobFair Team`
      );
    } catch (emailError) {
      emailSent = false;
      console.error("Job Card email failed:", emailError.message);
    }

    return res.status(201).json({
      success: true,
      emailSent,
      message: emailSent
        ? "Registration successful. Activation code sent to your email."
        : "Registration successful, but email could not be sent.",
      studentId: student._id,
    });

  } catch (error) {
    console.error("Job Card registration error:", error);

    return res.status(500).json({
      error: "Job Card registration failed",
    });
  }
});

// Job Card Activation
router.post("/activate", async (req, res) => {
  try {
    const activationCode = String(req.body.activationCode || "")
      .trim()
      .toUpperCase();

    if (!activationCode) {
      return res.status(400).json({
        error: "Please enter your activation code",
      });
    }

    const student = await JobCard.findOne({ activationCode });

    if (!student) {
      return res.status(404).json({
        error: "Invalid activation code",
      });
    }

    if (student.isActive) {
      return res.status(409).json({
        error: "This Job Card is already activated",
      });
    }

    student.isActive = true;
    student.activationCode = undefined;

    await student.save();
    await updateExcelRow("JobCards", student._id.toString(), {
  "Is Active": student.isActive,
  "Updated At": student.updatedAt,
});
    const token = jwt.sign(
  {
    id: student._id,
    role: "student",
  },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);

   return res.status(200).json({
  success: true,
  message: "Your Job Card has been activated successfully!",
  studentId: student._id,
  token,
});

  } catch (error) {
    console.error("Job Card activation error:", error);

    return res.status(500).json({
      error: "Job Card activation failed",
    });
  }
});
export default router;

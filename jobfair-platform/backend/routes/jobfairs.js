import { Router } from "express";
import mongoose from "mongoose";
import auth from "../middleware/auth.js";
import JobFair from "../models/JobFair.js";
import Company from "../models/Company.js";
import Candidate from "../models/Candidate.js";
import Stall from "../models/Stall.js";
import { sendEmail } from "../utils/sendEmail.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { appendToExcel, updateExcelRow } from "../utils/excelWriter.js";

const router = Router();
// POST /api/company/login
router.post("/company/login", async (req, res) => {
  try {
    const email = text(req.body.email).toLowerCase();
    const password = text(req.body.password);

    if (!email || !password) {
      return bad(res, "Email and password are required");
    }

    const company = await Company.findOne({ email }).select("+password");

    if (!company) {
      return bad(res, "Invalid email or password", 401);
    }

    const isMatch = await bcrypt.compare(password, company.password);

    if (!isMatch) {
      return bad(res, "Invalid email or password", 401);
    }

    const token = jwt.sign(
      { id: company._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      token,
      company: {
        id: company._id,
        companyName: company.companyName,
        email: company.email,
      },
    });
  } catch (error) {
    console.error("Company login error:", error);
    return res.status(500).json({ error: "Login failed" });
  }
});
const text = (v) => String(v ?? "").trim();
const list = (v) => (Array.isArray(v) ? v : text(v).split(",")).map((s) => String(s).trim()).filter(Boolean);
const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e);
const mobileOk = (m) => /^\d{10}$/.test(m);
const bad = (res, msg, code = 400) => res.status(code).json({ error: msg });

// load a job fair by :id. Sends the 404 itself and returns null if it does not exist
async function findFair(req, res) {
  const fair = mongoose.isValidObjectId(req.params.id) ? await JobFair.findById(req.params.id) : null;
  if (!fair) bad(res, "Job fair not found", 404);
  return fair;
}

// POST /api/jobfairs  (organizer) create
router.post("/jobfairs", auth, async (req, res) => {
  const b = req.body;
  const [name, venue, city] = [text(b.name), text(b.venue), text(b.city)];
  if (!name || !venue || !city || !b.date) return bad(res, "Name, date, venue and city are required");
 const jobfair = await JobFair.create({
  organizerId: req.organizerId,
  name,
  venue,
  city,
  date: b.date,
  description: text(b.description),
});

await appendToExcel("JobFairs", {
  "Record ID": jobfair._id.toString(),
  "Organizer ID": jobfair.organizerId.toString(),
  "Name": jobfair.name,
  "Date": jobfair.date,
  "Venue": jobfair.venue,
  "City": jobfair.city,
  "Description": jobfair.description,
  "Created At": jobfair.createdAt,
});

res.status(201).json({ jobfair });
});

// GET /api/jobfairs  (organizer) my job fairs with counts
router.get("/jobfairs", auth, async (req, res) => {
  const fairs = await JobFair.find({ organizerId: req.organizerId }).sort({ createdAt: -1 }).lean();
  const jobfairs = await Promise.all(
    fairs.map(async (f) => ({
      ...f,
      companyCount: await Company.countDocuments({ jobfairId: f._id }),
      candidateCount: await Candidate.countDocuments({ jobfairId: f._id }),
    }))
  );
  res.json({ jobfairs });
});

// GET /api/jobfairs/:id  (organizer) detail + registrations
router.get("/jobfairs/:id", auth, async (req, res) => {
  const jobfair = await findFair(req, res);
  if (!jobfair) return;
  if (String(jobfair.organizerId) !== req.organizerId) return bad(res, "Job fair not found", 404);
  const [companies, candidates] = await Promise.all([
    Company.find({ jobfairId: jobfair._id }).sort({ createdAt: -1 }),
    Candidate.find({ jobfairId: jobfair._id }).sort({ createdAt: -1 }),
  ]);
  res.json({ jobfair, companies, candidates });
});

// GET /api/public/jobfairs/:id  (public) basic info for the registration pages
router.get("/public/jobfairs/:id", async (req, res) => {
  const j = await findFair(req, res);
  if (!j) return;
  res.json({ jobfair: { id: j._id, name: j.name, date: j.date, venue: j.venue, city: j.city, description: j.description } });
});

// POST /api/jobfairs/:id/company-register  (public)
router.post("/jobfairs/:id/company-register", async (req, res) => {
  const jobfair = await findFair(req, res);
  if (!jobfair) return;
  const b = req.body;
  const d = {
  companyName: text(b.companyName),
  contactPerson: text(b.contactPerson),
  mobile: text(b.mobile),
  email: text(b.email).toLowerCase(),
  industry: text(b.industry),
  jobRoles: list(b.jobRoles),
  vacancies: Number(b.vacancies),
  password: String(b.password || ""),
};
if (d.password.length < 6) {
  return bad(res, "Password must be at least 6 characters");
}

  if (!d.companyName || !d.contactPerson || !d.industry || !d.jobRoles.length) return bad(res, "Please fill all fields");
  if (!mobileOk(d.mobile)) return bad(res, "Mobile must be 10 digits");
  if (!emailOk(d.email)) return bad(res, "Enter a valid email");
  if (!(d.vacancies >= 1)) return bad(res, "Vacancies must be at least 1");
  if (await Company.findOne({ jobfairId: jobfair._id, email: d.email })) return bad(res, "This email is already registered", 409);
   const hashedPassword = await bcrypt.hash(d.password, 10);

const company = await Company.create({
  ...d,
  password: hashedPassword,
  jobfairId: jobfair._id,
});

await appendToExcel("Companies", {
  "Record ID": company._id.toString(),
  "Job Fair ID": company.jobfairId.toString(),
  "Company Name": company.companyName,
  "Contact Person": company.contactPerson,
  "Mobile": company.mobile,
  "Email": company.email,
  "Industry": company.industry,
  "Job Roles": company.jobRoles,
  "Vacancies": company.vacancies,
  "Created At": company.createdAt,
});

try {
  await sendEmail(
    d.email,
    "Company Registration Successful - JobFair",
    `Hello ${d.contactPerson},

Your company ${d.companyName} has been successfully registered for ${jobfair.name}.

Thank you for registering with JobFair Platform.

Regards,
JobFair Team`
  );
} catch (error) {
  console.error("Company confirmation email failed:", error.message);
}

res.status(201).json({ success: true });
});

// POST /api/jobfairs/:id/candidate-register  (public)
router.post("/jobfairs/:id/candidate-register", async (req, res) => {
  const jobfair = await findFair(req, res);
  if (!jobfair) return;
  const b = req.body;
  const d = {
    fullName: text(b.fullName), mobile: text(b.mobile), email: text(b.email).toLowerCase(),
    college: text(b.college), qualification: text(b.qualification), skills: list(b.skills),
  };
  if (!d.fullName || !d.college || !d.qualification || !d.skills.length) return bad(res, "Please fill all fields");
  if (!mobileOk(d.mobile)) return bad(res, "Mobile must be 10 digits");
  if (!emailOk(d.email)) return bad(res, "Enter a valid email");
  if (await Candidate.findOne({ jobfairId: jobfair._id, email: d.email })) return bad(res, "This email is already registered", 409);
 
  const candidate = await Candidate.create({
  ...d,
  jobfairId: jobfair._id,
});

await appendToExcel("Candidates", {
  "Record ID": candidate._id.toString(),
  "Job Fair ID": candidate.jobfairId.toString(),
  "Full Name": candidate.fullName,
  "Mobile": candidate.mobile,
  "Email": candidate.email,
  "College": candidate.college,
  "Qualification": candidate.qualification,
  "Skills": candidate.skills,
  "Created At": candidate.createdAt,
});
try {
  await sendEmail(
    d.email,
    "Student Registration Successful - JobFair",
    `Hello ${d.fullName},

Your registration for ${jobfair.name} has been completed successfully.

Thank you for registering with JobFair Platform.

Regards,
JobFair Team`
  );
} catch (error) {
  console.error("Student confirmation email failed:", error.message);
}

res.status(201).json({ success: true });
});


// GET all stalls
router.get("/jobfairs/:id/stalls", auth, async (req, res) => {
  const jobfair = await findFair(req, res);
  if (!jobfair) return;

  if (String(jobfair.organizerId) !== req.organizerId)
    return bad(res, "Job fair not found", 404);

  const stalls = await Stall.find({ jobfairId: jobfair._id })
    .populate("companyId", "companyName contactPerson email")
    .sort({ stallNumber: 1 });

  res.json({ stalls });
});

// CREATE stall
router.post("/jobfairs/:id/stalls", auth, async (req, res) => {
  const jobfair = await findFair(req, res);
  if (!jobfair) return;

  if (String(jobfair.organizerId) !== req.organizerId)
    return bad(res, "Job fair not found", 404);

  const stallNumber = text(req.body.stallNumber);

  if (!stallNumber)
    return bad(res, "Stall number is required");

  const existing = await Stall.findOne({
    jobfairId: jobfair._id,
    stallNumber,
  });

  if (existing)
    return bad(res, "Stall number already exists");

  const stall = await Stall.create({
    jobfairId: jobfair._id,
    stallNumber,
  });
  await appendToExcel("Stalls", {
  "Record ID": stall._id.toString(),
  "Job Fair ID": stall.jobfairId.toString(),
  "Stall Number": stall.stallNumber,
  "Company ID": "",
  "Status": stall.status,
  "Created At": stall.createdAt,
  "Updated At": stall.updatedAt,
});

  res.status(201).json({ stall });
});

// ASSIGN stall to company
router.patch("/jobfairs/:id/stalls/:stallId/assign", auth, async (req, res) => {
  const jobfair = await findFair(req, res);
  if (!jobfair) return;

  if (String(jobfair.organizerId) !== req.organizerId)
    return bad(res, "Job fair not found", 404);

  const { companyId } = req.body;

  if (!mongoose.isValidObjectId(companyId))
    return bad(res, "Valid company ID is required");

  const stall = await Stall.findOne({
    _id: req.params.stallId,
    jobfairId: jobfair._id,
  });

  if (!stall) return bad(res, "Stall not found", 404);

  const company = await Company.findOne({
    _id: companyId,
    jobfairId: jobfair._id,
  });

  if (!company) return bad(res, "Company not found", 404);

  if (stall.status === "Allotted")
    return bad(res, "Stall is already allotted");

  stall.companyId = company._id;
  stall.status = "Allotted";

  await stall.save();
  await updateExcelRow("Stalls", stall._id.toString(), {
  "Company ID": stall.companyId ? stall.companyId.toString() : "",
  "Status": stall.status,
  "Updated At": stall.updatedAt,
});

  res.json({ success: true, stall });
});

// UNASSIGN stall
router.patch("/jobfairs/:id/stalls/:stallId/unassign", auth, async (req, res) => {
  const jobfair = await findFair(req, res);
  if (!jobfair) return;

  if (String(jobfair.organizerId) !== req.organizerId)
    return bad(res, "Job fair not found", 404);

  const stall = await Stall.findOne({
    _id: req.params.stallId,
    jobfairId: jobfair._id,
  });

  if (!stall) return bad(res, "Stall not found", 404);

  stall.companyId = null;
  stall.status = "Available";

  await stall.save();
  await updateExcelRow("Stalls", stall._id.toString(), {
  "Company ID": "",
  "Status": stall.status,
  "Updated At": stall.updatedAt,
});

  res.json({ success: true, stall });
});


export default router;

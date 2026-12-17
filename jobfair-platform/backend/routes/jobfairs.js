import { Router } from "express";
import mongoose from "mongoose";
import auth from "../middleware/auth.js";
import JobFair from "../models/JobFair.js";
import Company from "../models/Company.js";
import Candidate from "../models/Candidate.js";

const router = Router();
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
    organizerId: req.organizerId, name, venue, city, date: b.date, description: text(b.description),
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
    companyName: text(b.companyName), contactPerson: text(b.contactPerson), mobile: text(b.mobile),
    email: text(b.email).toLowerCase(), industry: text(b.industry), jobRoles: list(b.jobRoles),
    vacancies: Number(b.vacancies),
  };
  if (!d.companyName || !d.contactPerson || !d.industry || !d.jobRoles.length) return bad(res, "Please fill all fields");
  if (!mobileOk(d.mobile)) return bad(res, "Mobile must be 10 digits");
  if (!emailOk(d.email)) return bad(res, "Enter a valid email");
  if (!(d.vacancies >= 1)) return bad(res, "Vacancies must be at least 1");
  if (await Company.findOne({ jobfairId: jobfair._id, email: d.email })) return bad(res, "This email is already registered", 409);
  await Company.create({ ...d, jobfairId: jobfair._id });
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
  await Candidate.create({ ...d, jobfairId: jobfair._id });
  res.status(201).json({ success: true });
});

export default router;

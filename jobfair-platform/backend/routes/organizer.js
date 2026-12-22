import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Organizer from "../models/Organizer.js";
import { appendToExcel } from "../utils/excelWriter.js";

const router = Router();
const token = (o) => jwt.sign({ id: o._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const pub = (o) => ({ id: o._id, name: o.name, email: o.email });
const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e);

// POST /api/organizer/signup
router.post("/signup", async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!name || !emailOk(email)) return res.status(400).json({ error: "Enter your name and a valid email" });
  if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
  if (await Organizer.findOne({ email })) return res.status(409).json({ error: "Email already registered" });

 const organizer = await Organizer.create({
  name,
  email,
  password: await bcrypt.hash(password, 10),
});

await appendToExcel("Organizers", {
  "Record ID": organizer._id.toString(),
  "Name": organizer.name,
  "Email": organizer.email,
  "Created At": organizer.createdAt,
});

res.status(201).json({
  token: token(organizer),
  organizer: pub(organizer),
});
});

// POST /api/organizer/signin
router.post("/signin", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const organizer = await Organizer.findOne({ email });
  if (!organizer || !(await bcrypt.compare(String(req.body.password || ""), organizer.password)))
    return res.status(401).json({ error: "Wrong email or password" });
  res.json({ token: token(organizer), organizer: pub(organizer) });
});

export default router;

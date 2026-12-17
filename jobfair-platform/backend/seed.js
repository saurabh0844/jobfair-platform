// Adds dummy data: npm run seed   (login: demo@jobfair.com / demo1234)
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Organizer from "./models/Organizer.js";
import JobFair from "./models/JobFair.js";
import Company from "./models/Company.js";
import Candidate from "./models/Candidate.js";

await mongoose.connect(process.env.MONGO_URI);

const old = await Organizer.findOne({ email: "demo@jobfair.com" });
if (old) {
  const ids = (await JobFair.find({ organizerId: old._id })).map((j) => j._id);
  await Company.deleteMany({ jobfairId: { $in: ids } });
  await Candidate.deleteMany({ jobfairId: { $in: ids } });
  await JobFair.deleteMany({ organizerId: old._id });
  await old.deleteOne();
}

const org = await Organizer.create({ name: "Demo Organizer", email: "demo@jobfair.com", password: await bcrypt.hash("demo1234", 10) });
const [pune, nashik] = await JobFair.create([
  { organizerId: org._id, name: "Pune Campus Job Fair 2027", date: "2027-01-12", venue: "MIT College Auditorium", city: "Pune", description: "Walk-in drive for freshers across IT, core and finance." },
  { organizerId: org._id, name: "Nashik Diploma & ITI Drive", date: "2027-02-03", venue: "Govt. Polytechnic Ground", city: "Nashik", description: "Technician and operator roles." },
]);

await Company.create([
  { jobfairId: pune._id, companyName: "Infoserve Technologies", contactPerson: "Neha Kulkarni", mobile: "9876500001", email: "hr@infoserve.example", industry: "IT & Software", jobRoles: ["Software Developer", "Tester"], vacancies: 20 },
  { jobfairId: pune._id, companyName: "Finwise Capital", contactPerson: "Rahul Joshi", mobile: "9876500002", email: "talent@finwise.example", industry: "Banking & Finance", jobRoles: ["Accountant", "Sales Executive"], vacancies: 12 },
  { jobfairId: nashik._id, companyName: "Precision Auto Parts", contactPerson: "Suresh Patil", mobile: "9876500003", email: "jobs@precisionauto.example", industry: "Manufacturing", jobRoles: ["Machinist", "Operator"], vacancies: 35 },
]);
await Candidate.create([
  { jobfairId: pune._id, fullName: "Priya Sharma", mobile: "9123400001", email: "priya@example.com", college: "COEP Pune", qualification: "BTech CSE", skills: ["React", "Node.js", "MongoDB"] },
  { jobfairId: pune._id, fullName: "Amit Deshmukh", mobile: "9123400002", email: "amit@example.com", college: "Fergusson College", qualification: "BCom", skills: ["Tally", "Excel"] },
  { jobfairId: pune._id, fullName: "Sneha More", mobile: "9123400003", email: "sneha@example.com", college: "PICT Pune", qualification: "BTech IT", skills: ["Java", "SQL"] },
  { jobfairId: nashik._id, fullName: "Ganesh Pawar", mobile: "9123400004", email: "ganesh@example.com", college: "ITI Nashik", qualification: "ITI Fitter", skills: ["Fitting", "Welding"] },
  { jobfairId: nashik._id, fullName: "Komal Gaikwad", mobile: "9123400005", email: "komal@example.com", college: "Govt. Polytechnic", qualification: "Diploma Mechanical", skills: ["AutoCAD", "CNC"] },
]);

console.log("Seeded. Login: demo@jobfair.com / demo1234");
await mongoose.disconnect();

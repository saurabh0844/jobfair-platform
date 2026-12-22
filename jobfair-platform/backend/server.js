import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import organizerRoutes from "./routes/organizer.js";
import jobfairRoutes from "./routes/jobfairs.js";
import jobCardsRoutes from "./routes/JobCards.js";
import studentDashboardRoutes from "./routes/studentDashboard.js";
import vacancyRoutes from "./routes/vacancies.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : true }));
app.use(express.json());

app.get("/", (req, res) => res.json({ ok: true, name: "Job Fair API" }));
app.use("/api/organizer", organizerRoutes);
app.use("/api/job-cards", jobCardsRoutes);
app.use("/api/vacancies", vacancyRoutes);
app.use("/api/student-dashboard", studentDashboardRoutes);
app.use("/api", jobfairRoutes);

app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((e) => {
    console.error("MongoDB connection failed:", e.message);
    console.error("Start MongoDB locally or put a real MONGO_URI in backend/.env");
    process.exit(1);
  });

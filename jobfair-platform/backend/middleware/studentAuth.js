
import jwt from "jsonwebtoken";

export default function studentAuth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "student") {
      return res.status(403).json({ error: "Student access only" });
    }

    req.studentId = decoded.id;
    next();
  } catch {
    return res.status(401).json({ error: "Please activate your Job Card first" });
  }
}

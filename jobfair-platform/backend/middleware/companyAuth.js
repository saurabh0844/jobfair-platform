import jwt from "jsonwebtoken";

export default function companyAuth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.companyId = decoded.id;
    next();
  } catch {
    res.status(401).json({ error: "Please sign in as a company" });
  }
}
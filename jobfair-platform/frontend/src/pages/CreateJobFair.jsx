import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import Field from "../components/Field.jsx";

export default function CreateJobFair() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const body = Object.fromEntries(new FormData(e.target));
      const { jobfair } = await api("/api/jobfairs", { method: "POST", body, auth: true });
      navigate(`/dashboard/jobfair/${jobfair._id}`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mx-auto grid max-w-2xl gap-4">
      <h1 className="font-display text-2xl font-bold">Create JobFair</h1>
      <Field label="JobFair Name" name="name" placeholder="Pune Campus Job Fair 2027" />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Date" name="date" type="date" />
        <Field label="City" name="city" placeholder="Pune" />
      </div>
      <Field label="Venue" name="venue" placeholder="College / hall name" />
      <div>
        <label htmlFor="description" className="label">Description</label>
        <textarea id="description" name="description" rows={4} className="input" placeholder="Short details for companies and candidates" />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button className="btn" disabled={loading}>{loading ? "Creating..." : "Create JobFair"}</button>
        <Link to="/dashboard" className="btn-outline">Cancel</Link>
      </div>
    </form>
  );
}

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api, fmtDate } from "../api.js";
import Field from "../components/Field.jsx";

// Text-only forms. No resume upload.
const CONFIG = {
  company: {
    title: "Company Registration",
    endpoint: "company-register",
    fields: [
      ["Company Name", "companyName"],
      ["Contact Person", "contactPerson"],
      ["Mobile", "mobile", "tel", { pattern: "[0-9]{10}", maxLength: 10, placeholder: "10 digit number" }],
      ["Email", "email", "email"],
      ["Password", "password", "password", { minLength: 6, placeholder: "Minimum 6 characters" }],
      ["Industry", "industry", "text", { placeholder: "IT & Software" }],
      ["Job Roles", "jobRoles", "text", { placeholder: "Developer, Tester, Accountant" }],
      ["Vacancies", "vacancies", "number", { min: 1 }],
    ],
  },
  candidate: {
    title: "Candidate Registration",
    endpoint: "candidate-register",
    fields: [
      ["Full Name", "fullName"],
      ["Mobile", "mobile", "tel", { pattern: "[0-9]{10}", maxLength: 10, placeholder: "10 digit number" }],
      ["Email", "email", "email"],
      ["College", "college"],
      ["Qualification", "qualification", "text", { placeholder: "BTech CSE / BCom / Diploma" }],
      ["Skills", "skills", "text", { placeholder: "React, Excel, AutoCAD" }],
    ],
  },
};

export default function PublicRegister({ type }) {
  const { id } = useParams();
  const cfg = CONFIG[type];
  const [fair, setFair] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    api(`/api/public/jobfairs/${id}`).then((d) => setFair(d.jobfair)).catch((e) => setError(e.message));
  }, [id]);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const body = Object.fromEntries(new FormData(e.target));
      await api(`/api/jobfairs/${id}/${cfg.endpoint}`, { method: "POST", body });
      setDone(true);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  if (!fair) return <p className={error ? "text-center text-red-600" : "text-center text-slate-500"}>{error || "Loading..."}</p>;

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm font-semibold text-brand">{fair.name}</p>
      <h1 className="font-display mt-1 text-3xl font-bold">{cfg.title}</h1>
      <p className="mt-1 text-sm text-slate-500">{fmtDate(fair.date)} · {fair.venue}, {fair.city}</p>

      {done ? (
        <div className="card mt-6 text-center">
          <h2 className="font-display text-2xl font-bold text-brand">Registration successful</h2>
          <p className="mt-2 text-slate-600">The organizer will contact you with the next details.</p>
          <button onClick={() => setDone(false)} className="btn-outline mt-5">Register another</button>
        </div>
      ) : (
        <form onSubmit={submit} className="card mt-6 grid gap-4 md:grid-cols-2">
          {cfg.fields.map(([label, name, t, extra]) => (
            <Field key={name} label={label} name={name} type={t} {...extra} />
          ))}
          {error && <p className="text-sm text-red-600 md:col-span-2">{error}</p>}
          <button className="btn md:col-span-2" disabled={loading}>{loading ? "Submitting..." : "Register"}</button>
        </form>
      )}
    </div>
  );
}

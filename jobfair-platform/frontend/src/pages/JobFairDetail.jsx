import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, fmtDate } from "../api.js";

function CopyBox({ url }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(url); } catch { window.prompt("Copy this link:", url); }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <div className="mt-3 flex gap-2">
      <div className="min-w-0 flex-1 truncate rounded-lg border border-slate-300 bg-slate-100 px-3 py-2.5 text-xs">{url}</div>
      <button onClick={copy} className="btn !px-4 !py-2 text-sm">{copied ? "Copied" : "Copy"}</button>
    </div>
  );
}

function Table({ heads, rows }) {
  return (
    <div className="card overflow-x-auto !p-0">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-slate-600"><tr>{heads.map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={heads.length} className="td text-center text-slate-500">No registrations yet.</td></tr>}
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-slate-100">{r.map((c, j) => <td key={j} className="td">{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function JobFairDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/api/jobfairs/${id}`, { auth: true }).then(setData).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <p className="text-slate-500">Loading...</p>;

  const { jobfair: j, companies, candidates } = data;
  const links = [
    { label: "Company Registration", path: `/jobfair/${id}/company-register` },
    { label: "Candidate Registration", path: `/jobfair/${id}/candidate-register` },
  ];

  return (
    <>
      <Link to="/dashboard" className="text-sm text-slate-500 hover:text-brand">← My job fairs</Link>
      <h1 className="font-display mt-2 text-3xl font-bold">{j.name}</h1>
       <Link
  to={`/dashboard/jobfair/${id}/stalls`}
  className="btn mt-4 inline-block"
>
  Manage Stalls
</Link>
      <p className="mt-1 text-sm text-slate-500">{fmtDate(j.date)} · {j.venue}, {j.city}</p>
      {j.description && <p className="mt-3 max-w-2xl text-slate-700">{j.description}</p>}

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {links.map((l) => (
          <div key={l.path} className="card">
            <Link to={l.path} className="btn w-full !py-4 text-lg">{l.label}</Link>
            <p className="mt-4 text-sm text-slate-500">Public link. Anyone can open it, no login needed.</p>
            <CopyBox url={`${window.location.origin}${l.path}`} />
          </div>
        ))}
      </div>

      <h2 className="font-display mb-3 mt-10 text-xl font-bold">Companies ({companies.length})</h2>
      <Table
        heads={["Company", "Contact", "Mobile", "Email", "Industry", "Job roles", "Vacancies"]}
        rows={companies.map((c) => [c.companyName, c.contactPerson, c.mobile, c.email, c.industry, c.jobRoles.join(", "), c.vacancies])}
      />

      <h2 className="font-display mb-3 mt-10 text-xl font-bold">Candidates ({candidates.length})</h2>
      <Table
        heads={["Name", "Mobile", "Email", "College", "Qualification", "Skills"]}
        rows={candidates.map((c) => [c.fullName, c.mobile, c.email, c.college, c.qualification, c.skills.join(", ")])}
      />
    </>
  );
}

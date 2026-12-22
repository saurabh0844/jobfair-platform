import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, fmtDate } from "../api.js";

export default function Dashboard() {
  const [fairs, setFairs] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/jobfairs", { auth: true }).then((d) => setFairs(d.jobfairs)).catch((e) => setError(e.message));
  }, []);

  return (
    <>
      
<div className="flex flex-wrap items-center justify-between gap-4">
  <h1 className="font-display text-3xl font-bold">
    My job fairs
  </h1>

  <div className="flex flex-wrap gap-3">
    <Link
      to="/job-card"
      className="btn-outline !px-8 !py-4 text-lg"
    >
      Job Card
    </Link>

    <Link
      to="/dashboard/create"
      className="btn !px-8 !py-4 text-lg"
    >
      Create JobFair
    </Link>
  </div>
</div>


      {error && <p className="mt-6 text-red-600">{error}</p>}
      {!fairs && !error && <p className="mt-6 text-slate-500">Loading...</p>}
      {fairs?.length === 0 && (
        <p className="card mt-6 text-center text-slate-500">No job fairs yet. Click &quot;Create JobFair&quot; to start.</p>
      )}

      <div className="mt-6 grid gap-4">
        {fairs?.map((f) => (
          <div key={f._id} className="card flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-lg font-bold">{f.name}</div>
              <div className="mt-1 text-sm text-slate-500">{fmtDate(f.date)} · {f.venue}, {f.city}</div>
            </div>
            <div className="text-sm text-slate-700">{f.companyCount} companies · {f.candidateCount} candidates</div>
            <Link to={`/dashboard/jobfair/${f._id}`} className="btn-outline">Open</Link>
          </div>
        ))}
      </div>
    </>
  );
}

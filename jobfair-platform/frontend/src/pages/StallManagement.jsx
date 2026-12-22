
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";

export default function StallManagement() {
  const { id } = useParams();

  const [stalls, setStalls] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [stallNumber, setStallNumber] = useState("");
  const [selectedCompanies, setSelectedCompanies] = useState({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    try {
      setError("");
      const [stallData, fairData] = await Promise.all([
        api(`/api/jobfairs/${id}/stalls`, { auth: true }),
        api(`/api/jobfairs/${id}`, { auth: true }),
      ]);

      setStalls(stallData.stalls || []);
      setCompanies(fairData.companies || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [id]);

  async function createStall(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await api(`/api/jobfairs/${id}/stalls`, {
        method: "POST",
        auth: true,
        body: { stallNumber },
      });

      setStallNumber("");
      setMessage("Stall created successfully!");
      await loadData();
    } catch (e) {
      setError(e.message);
    }
  }

  async function assignStall(stallId) {
    const companyId = selectedCompanies[stallId];
    if (!companyId) {
      setError("Please select a company.");
      return;
    }

    try {
      setError("");
      await api(`/api/jobfairs/${id}/stalls/${stallId}/assign`, {
        method: "PATCH",
        auth: true,
        body: { companyId },
      });

      setMessage("Stall assigned successfully!");
      await loadData();
    } catch (e) {
      setError(e.message);
    }
  }

  async function unassignStall(stallId) {
    try {
      setError("");
      await api(`/api/jobfairs/${id}/stalls/${stallId}/unassign`, {
        method: "PATCH",
        auth: true,
      });

      setMessage("Stall is now available.");
      await loadData();
    } catch (e) {
      setError(e.message);
    }
  }

  if (loading) return <p>Loading stalls...</p>;

  const available = stalls.filter(s => s.status === "Available").length;
  const allotted = stalls.filter(s => s.status === "Allotted").length;

  return (
    <div>
      <Link to={`/dashboard/jobfair/${id}`} className="text-sm text-slate-500">
        ← Back to JobFair
      </Link>

      <h1 className="mt-4 text-3xl font-bold">Stall Management</h1>
      <p className="mt-2 text-slate-500">
        Create stalls and assign them to registered companies.
      </p>

      {error && <p className="mt-4 text-red-600">{error}</p>}
      {message && <p className="mt-4 text-green-600">{message}</p>}

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="card">
          <p className="text-slate-500">Total Stalls</p>
          <h2 className="text-2xl font-bold">{stalls.length}</h2>
        </div>
        <div className="card">
          <p className="text-slate-500">Available</p>
          <h2 className="text-2xl font-bold text-green-600">{available}</h2>
        </div>
        <div className="card">
          <p className="text-slate-500">Allotted</p>
          <h2 className="text-2xl font-bold text-blue-600">{allotted}</h2>
        </div>
      </div>

      <form onSubmit={createStall} className="card mt-6 flex flex-wrap gap-3">
        <input
          className="input flex-1"
          placeholder="Enter Stall Number (Example: A1)"
          value={stallNumber}
          onChange={e => setStallNumber(e.target.value)}
          required
        />
        <button className="btn" type="submit">Create Stall</button>
      </form>

      <h2 className="mt-8 mb-4 text-xl font-bold">All Stalls</h2>

      <div className="grid gap-4 md:grid-cols-2">
        {stalls.map(stall => (
          <div className="card" key={stall._id}>
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">
                Stall {stall.stallNumber}
              </h3>
              <span className={
                stall.status === "Available"
                  ? "text-green-600 font-semibold"
                  : "text-blue-600 font-semibold"
              }>
                {stall.status}
              </span>
            </div>

            {stall.status === "Available" ? (
              <div className="mt-4 flex flex-wrap gap-2">
                <select
                  className="input min-w-0 flex-1"
                  value={selectedCompanies[stall._id] || ""}
                  onChange={e =>
                    setSelectedCompanies({
                      ...selectedCompanies,
                      [stall._id]: e.target.value,
                    })
                  }
                >
                  <option value="">Select Company</option>
                  {companies.map(company => (
                    <option key={company._id} value={company._id}>
                      {company.companyName}
                    </option>
                  ))}
                </select>

                <button
                  className="btn"
                  onClick={() => assignStall(stall._id)}
                  type="button"
                >
                  Assign
                </button>
              </div>
            ) : (
              <>
                <p className="mt-3 text-sm text-slate-600">
                  Company: {stall.companyId?.companyName || "Assigned"}
                </p>
                <button
                  className="btn-outline mt-4"
                  onClick={() => unassignStall(stall._id)}
                  type="button"
                >
                  Unassign
                </button>
              </>
            )}
          </div>
        ))}
      </div>

      {stalls.length === 0 && (
        <p className="card mt-4 text-center text-slate-500">
          No stalls created yet. Create your first stall.
        </p>
      )}
    </div>
  );
}

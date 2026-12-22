import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api.js";
import Field from "../components/Field.jsx";

export default function CompanyLogin() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const body = Object.fromEntries(new FormData(e.target));

      const data = await api("/api/company/login", {
        method: "POST",
        body,
      });

      localStorage.setItem("companyToken", data.token);
      localStorage.setItem("companyName", data.company.companyName);

      navigate("/company-dashboard");
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mx-auto grid max-w-md gap-4">
      <h1 className="font-display text-2xl font-bold">
        Company Login
      </h1>

      <Field label="Email" name="email" type="email" />
      <Field label="Password" name="password" type="password" />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button className="btn" disabled={loading}>
        {loading ? "Please wait..." : "Login"}
      </button>

      <p className="text-sm text-slate-500">
        New company? Register through the Job Fair registration link.
      </p>
    </form>
  );
}
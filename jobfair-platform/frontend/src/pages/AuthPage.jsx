import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import Field from "../components/Field.jsx";

export default function AuthPage({ mode }) {
  const signup = mode === "signup";
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const body = Object.fromEntries(new FormData(e.target));
      const data = await api(`/api/organizer/${signup ? "signup" : "signin"}`, { method: "POST", body });
      localStorage.setItem("token", data.token);
      localStorage.setItem("organizerName", data.organizer.name);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mx-auto grid max-w-md gap-4">
      <h1 className="font-display text-2xl font-bold">{signup ? "Create organizer account" : "Organizer login"}</h1>
      {signup && <Field label="Name" name="name" />}
      <Field label="Email" name="email" type="email" />
      <Field label="Password" name="password" type="password" minLength={6} />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="btn" disabled={loading}>{loading ? "Please wait..." : signup ? "Sign up" : "Log in"}</button>
      <p className="text-sm text-slate-500">
        {signup ? "Already have an account? " : "New organizer? "}
        <Link to={signup ? "/login" : "/signup"} className="font-semibold text-brand">{signup ? "Log in" : "Sign up"}</Link>
      </p>
    </form>
  );
}

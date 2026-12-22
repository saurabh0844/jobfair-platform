import { useEffect, useState } from "react";
import { API_URL } from "../api.js";

export default function CompanyDashboard() {
  const [vacancies, setVacancies] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("companyToken");

  async function loadVacancies() {
    try {
      const response = await fetch(`${API_URL}/api/vacancies`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Unable to load vacancies");

      setVacancies(data.vacancies || []);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    loadVacancies();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const form = e.target;
    const body = Object.fromEntries(new FormData(form));

    body.vacancies = Number(body.vacancies);
    body.skills = body.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    try {
      const response = await fetch(`${API_URL}/api/vacancies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Unable to post vacancy");

      setMessage("Vacancy posted successfully!");
      form.reset();
      loadVacancies();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Company Dashboard</h1>

      <form onSubmit={submit} className="card grid gap-4">
        <h2 className="text-xl font-semibold">Post New Vacancy</h2>

        <input className="input" name="jobTitle" placeholder="Job Title" required />
        <textarea className="input" name="description" placeholder="Job Description" required />
        <input className="input" name="skills" placeholder="Skills (Java, React, Python)" />
        <input className="input" name="location" placeholder="Job Location" required />
        <input className="input" name="salary" placeholder="Salary" />
        <input className="input" name="vacancies" type="number" min="1" placeholder="Number of Vacancies" required />

        <button className="btn" disabled={loading}>
          {loading ? "Posting..." : "Post Vacancy"}
        </button>
      </form>

      {message && <p>{message}</p>}

      <section className="card space-y-3">
        <h2 className="text-xl font-semibold">My Posted Vacancies</h2>

        {vacancies.length === 0 && <p>No vacancies posted yet.</p>}

        {vacancies.map((vacancy) => (
          <div key={vacancy._id} className="border-b py-3">
            <h3 className="font-semibold">{vacancy.jobTitle}</h3>
            <p>{vacancy.location}</p>
            <p>{vacancy.description}</p>
            <p>Vacancies: {vacancy.vacancies}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
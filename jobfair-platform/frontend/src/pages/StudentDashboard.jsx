import { useEffect, useState } from "react";

export default function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [vacancies, setVacancies] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      const token = localStorage.getItem("studentToken");

      if (!token) {
        setError("Please activate your Job Card first.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5000/api/student-dashboard",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load dashboard");
        }

        setStudent(data.student);
        setVacancies(data.vacancies || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) return <p className="p-6">Loading dashboard...</p>;

  if (error) return <p className="p-6 text-red-600">{error}</p>;

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <h1 className="text-3xl font-bold">Student Dashboard</h1>

      {student && (
        <div className="card space-y-2 p-5">
          <h2 className="text-xl font-semibold">Welcome, {student.fullName}</h2>
          <p>Email: {student.email}</p>
          <p>College: {student.college}</p>
          <p>Qualification: {student.qualification}</p>
          <p>Skills: {student.skills?.join(", ")}</p>
        </div>
      )}

      <div className="card space-y-4 p-5">
        <h2 className="text-xl font-semibold">Available Job Vacancies</h2>

        {vacancies.length === 0 && <p>No vacancies available yet.</p>}

        {vacancies.map((vacancy) => (
          <div key={vacancy._id} className="border-b py-4">
            <h3 className="font-semibold">{vacancy.jobTitle}</h3>
            <p>{vacancy.description}</p>
            <p>Location: {vacancy.location}</p>
            <p>Salary: {vacancy.salary || "Not specified"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

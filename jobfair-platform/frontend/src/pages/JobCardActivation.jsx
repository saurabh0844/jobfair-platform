import { useState } from "react";

export default function JobCardActivation() {
  const [activationCode, setActivationCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const response = await fetch(
        "http://localhost:5000/api/job-cards/activate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ activationCode }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Activation failed");
      }

      setSuccess(true);
      localStorage.setItem("studentToken", result.token);
      localStorage.setItem("studentId", result.studentId);
      setMessage(result.message);
      setActivationCode("");
      window.location.href = "/student-dashboard";
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl p-6">
      <h1 className="mb-2 text-3xl font-bold">
        Activate Your Job Card
      </h1>

      <p className="mb-6 text-gray-600">
        Enter the unique activation code received in your email.
      </p>

      <form onSubmit={handleSubmit} className="card grid gap-4 p-6">
        <label>
          Activation Code
          <input
            type="text"
            value={activationCode}
            onChange={(e) => setActivationCode(e.target.value.toUpperCase())}
            placeholder="JF202700001"
            className="input w-full"
            required
          />
        </label>

        <button type="submit" className="btn" disabled={loading}>
          {loading ? "Activating..." : "Activate Job Card"}
        </button>

        {message && (
          <p className={success ? "text-green-600" : "text-red-600"}>
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
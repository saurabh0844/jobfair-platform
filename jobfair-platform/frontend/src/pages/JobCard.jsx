
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function JobCard() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setRegistrationSuccess(false);

    const formData = Object.fromEntries(new FormData(e.target));

    try {
      const response = await fetch(
        "http://localhost:5000/api/job-cards/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Registration failed");
      }

      if (!result.emailSent) {
        setMessage(
          "Registration saved, but activation email could not be sent. Please contact the JobFair team."
        );
        return;
      }

      setRegistrationSuccess(true);
      setMessage(
        "Job Card Registration Successful! Activation code has been sent to your email."
      );

      e.target.reset();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="mb-2 text-3xl font-bold">
        Job Card Registration
      </h1>

      <p className="mb-6 text-gray-600">
        Fill your details to register for a Job Card.
      </p>

      <form onSubmit={handleSubmit} className="card grid gap-4 p-6">
        <label>
          Full Name
          <input
            name="fullName"
            className="input w-full"
            required
          />
        </label>

        <label>
          Mobile Number
          <input
            name="mobile"
            type="tel"
            maxLength="10"
            pattern="[0-9]{10}"
            className="input w-full"
            required
          />
        </label>

        <label>
          Email
          <input
            name="email"
            type="email"
            className="input w-full"
            required
          />
        </label>

        <label>
          College Name
          <input
            name="college"
            className="input w-full"
            required
          />
        </label>

        <label>
          Qualification
          <input
            name="qualification"
            className="input w-full"
            required
          />
        </label>

        <label>
          Skills
          <input
            name="skills"
            className="input w-full"
            required
          />
        </label>

        <label>
          Address
          <textarea
            name="address"
            className="input w-full"
            required
          />
        </label>

        <button
          type="submit"
          className="btn"
          disabled={loading}
        >
          {loading ? "Submitting..." : "Register for Job Card"}
        </button>

        {message && (
          <div className="mt-4">
            <p className={registrationSuccess ? "text-green-600" : "text-red-600"}>
              {message}
            </p>

            {registrationSuccess && (
              <button
                type="button"
                className="btn mt-3"
                onClick={() => navigate("/job-card/activate")}
              >
                Go to Activate Job Card
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  );
}

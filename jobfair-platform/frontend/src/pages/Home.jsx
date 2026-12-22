import { Link } from "react-router-dom";

const steps = [
  ["Create your job fair", "Add the name, date, venue and city. It takes a minute."],
  ["Share two public links", "One link for companies and one for candidates. No login, no app."],
  ["Watch registrations arrive", "See every company and candidate on your dashboard."],
];

export default function Home() {
  return (
    <>
      <section className="py-10 md:py-16">
        <h1 className="font-display max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">
          Run your whole job fair from two links.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-slate-600">
          Create a job fair, send one link to companies and one to candidates, and keep every registration in one place.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/signup" className="btn !px-7 !py-3 text-base">Sign up as organizer</Link>
          <Link to="/login" className="btn-outline !px-7 !py-3 text-base">Organizer login</Link>
          
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {steps.map(([t, d], i) => (
          <div key={t} className="card">
            <div className="font-display text-sm font-bold text-brand">Step {i + 1}</div>
            <h2 className="mt-2 text-lg font-bold">{t}</h2>
            <p className="mt-1 text-sm text-slate-600">{d}</p>
          </div>
        ))}
      </section>

      <p className="mt-8 rounded-lg bg-mint px-4 py-3 text-sm text-brand-dark">
        Demo login (after running <code className="font-semibold">npm run seed</code> in the backend):{" "}
        <b>demo@jobfair.com</b> / <b>demo1234</b>
      </p>
    </>
  );
}

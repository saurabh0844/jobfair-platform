import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

export default function Layout() {
  useLocation(); // re-render the header after login / logout
  const navigate = useNavigate();
  const loggedIn = !!localStorage.getItem("token");
  const name = localStorage.getItem("organizerName");

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("organizerName");
    navigate("/");
  }

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link to="/" className="font-display text-lg font-extrabold text-brand">JobFair Platform</Link>
          <div className="flex items-center gap-4 text-sm font-medium">
            {loggedIn ? (
              <>
                <Link to="/dashboard" className="hover:text-brand">Dashboard</Link>
                <span className="hidden text-slate-500 sm:inline">{name}</span>
                <button onClick={logout} className="btn-outline !px-3 !py-1.5">Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-brand">Log in</Link>
                <Link to="/signup" className="btn !px-4 !py-2">Sign up</Link>
              </>
            )}
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10"><Outlet /></main>
    </>
  );
}

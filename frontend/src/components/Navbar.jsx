import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="flex items-center justify-between border-b border-line bg-white px-5 py-3">
      <Link to="/" className="font-display text-xl font-extrabold">Hire<span className="text-cobalt">Genius</span> AI</Link>
      <nav className="flex items-center gap-3">
        {user ? (
          <>
            <Link to="/dashboard" className="btn btn-ghost">Dashboard</Link>
            <button onClick={logout} className="btn btn-ghost">Log out</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost">Log in</Link>
            <Link to="/register" className="btn btn-primary">Get started</Link>
          </>
        )}
      </nav>
    </header>
  );
}

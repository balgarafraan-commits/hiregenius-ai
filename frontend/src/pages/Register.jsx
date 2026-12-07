import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errMsg } from "../services/api";
import Navbar from "../components/Navbar";
import PasswordInput from "../components/PasswordInput";

export default function Register() {
  const { user, register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try { await register(f.name, f.email, f.password); nav("/dashboard"); }
    catch (x) { setErr(errMsg(x)); }
    finally { setBusy(false); }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div><Navbar />
      <form onSubmit={submit} className="card mx-auto mt-14 w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <div><label className="label" htmlFor="name">Name</label><input id="name" required className="input" value={f.name} onChange={set("name")} /></div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" required className="input" value={f.email} onChange={set("email")} /></div>
        <div><label className="label" htmlFor="pw">Password (8+ characters)</label><PasswordInput id="pw" minLength={8} value={f.password} onChange={set("password")} /></div>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn btn-primary w-full justify-center" disabled={busy}>{busy ? "Creating…" : "Sign up"}</button>
        <p className="text-sm text-muted">Already registered? <Link to="/login" className="text-cobalt underline">Log in</Link></p>
      </form>
    </div>
  );
}

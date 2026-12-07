import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { authApi, errMsg } from "../services/api";

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const [f, setF] = useState({ name: user.name, target_role: user.target_role || "" });
  const [msg, setMsg] = useState("");
  const save = async (e) => {
    e.preventDefault();
    try { setUser((await authApi.update(f)).data); setMsg("Saved"); } catch (x) { setMsg(errMsg(x)); }
  };
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Profile</h1>
      <form onSubmit={save} className="card max-w-md space-y-3">
        <p className="text-muted">{user.email}</p>
        <div><label className="label" htmlFor="n">Name</label><input id="n" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label" htmlFor="t">Target role</label><input id="t" className="input" value={f.target_role} onChange={(e) => setF({ ...f, target_role: e.target.value })} /></div>
        <div className="flex items-center gap-3"><button className="btn btn-primary">Save</button><button type="button" className="btn btn-ghost" onClick={logout}>Log out</button><span role="status" className="text-sm text-muted">{msg}</span></div>
      </form>
    </div>
  );
}

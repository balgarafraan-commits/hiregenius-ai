import { useEffect, useState } from "react";
import useResumes from "../hooks/useResumes";
import { errMsg, jobsApi } from "../services/api";
import ResumeSelect from "../components/ResumeSelect";
import Loader from "../components/Loader";

const ROLES = ["Data Scientist", "Machine Learning Engineer", "Backend Developer", "Frontend Developer", "Full Stack Developer", "DevOps Engineer", "Data Analyst"];

export default function JobMatcher() {
  const { resumes, selectedId, select, loading } = useResumes();
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState({ title: "", company: "", location: "", description: "" });
  const [matches, setMatches] = useState(null);
  const [role, setRole] = useState(ROLES[2]);
  const [gap, setGap] = useState(null);
  const [err, setErr] = useState("");

  const loadJobs = () => jobsApi.list().then((r) => setJobs(r.data));
  useEffect(() => { loadJobs(); }, []);

  const run = async (fn) => { setErr(""); try { await fn(); } catch (x) { setErr(errMsg(x)); } };
  const addJob = (e) => { e.preventDefault(); run(async () => { await jobsApi.create(form); setForm({ title: "", company: "", location: "", description: "" }); setMatches(null); await loadJobs(); }); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  if (loading) return <Loader />;
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Job Matcher</h1>
      <ResumeSelect resumes={resumes} selectedId={selectedId} onChange={select} />
      {err && <p className="err" role="alert">{err}</p>}

      <form onSubmit={addJob} className="card space-y-3">
        <h2 className="text-lg font-bold">Add a job to compare</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input aria-label="Job title" required placeholder="Title" className="input" value={form.title} onChange={set("title")} />
          <input aria-label="Company" placeholder="Company" className="input" value={form.company} onChange={set("company")} />
          <input aria-label="Location" placeholder="Location" className="input" value={form.location} onChange={set("location")} />
        </div>
        <textarea aria-label="Job description" required rows={4} placeholder="Paste the job description" className="input" value={form.description} onChange={set("description")} />
        <button className="btn btn-primary">Save job</button>
      </form>

      <div className="card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Saved jobs ({jobs.length})</h2>
          <button className="btn btn-primary" disabled={!selectedId || !jobs.length} onClick={() => run(async () => setMatches((await jobsApi.match(selectedId)).data))}>Match my resume</button>
        </div>
        {!jobs.length && <p className="text-muted">No jobs yet.</p>}
        {(matches ?? jobs.map((j) => ({ job_id: j.id, title: j.title, company: j.company }))).map((m) => (
          <div key={m.job_id} className="border-t border-line py-3">
            <div className="flex justify-between"><p className="font-semibold">{m.title}{m.company && ` · ${m.company}`}</p>
              {m.score !== undefined && <p className="font-display font-bold">{m.score}%</p>}</div>
            {m.score !== undefined && (<>
              <div className="my-2 h-2 rounded-full bg-paper"><div className="h-2 rounded-full bg-cobalt" style={{ width: `${m.score}%` }} /></div>
              <div className="flex flex-wrap gap-2">
                {m.matched_skills.map((s) => <span key={s} className="chip chip-ok">{s}</span>)}
                {m.missing_skills.map((s) => <span key={s} className="chip chip-miss">{s}</span>)}
              </div></>)}
          </div>))}
      </div>

      <div className="card space-y-3">
        <h2 className="text-lg font-bold">Skill gap for a target role</h2>
        <div className="flex gap-3">
          <select aria-label="Target role" className="input" value={role} onChange={(e) => setRole(e.target.value)}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
          <button className="btn btn-primary" disabled={!selectedId} onClick={() => run(async () => setGap((await jobsApi.gap(selectedId, role)).data))}>Check</button>
        </div>
        {gap && !gap.error && (
          <div className="space-y-2">
            <p className="font-display text-2xl font-bold">{gap.readiness}% ready</p>
            <div className="flex flex-wrap gap-2">{gap.have.map((s) => <span key={s} className="chip chip-ok">{s}</span>)}{gap.missing.map((s) => <span key={s} className="chip chip-miss">{s}</span>)}</div>
            {gap.learning_plan.length > 0 && <ul className="list-disc pl-5">{gap.learning_plan.map((t) => <li key={t}>{t}</li>)}</ul>}
          </div>)}
      </div>
    </div>
  );
}

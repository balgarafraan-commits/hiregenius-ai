import { Link } from "react-router-dom";

export default function ResumeSelect({ resumes, selectedId, onChange }) {
  if (!resumes.length)
    return <p className="text-muted">No resume yet. <Link className="text-cobalt underline" to="/resume">Upload one first</Link>.</p>;
  return (
    <div>
      <label className="label" htmlFor="resume-select">Resume</label>
      <select id="resume-select" className="input" value={selectedId ?? ""} onChange={(e) => onChange(Number(e.target.value))}>
        {resumes.map((r) => <option key={r.id} value={r.id}>{r.filename} (score {r.analysis?.score ?? "–"})</option>)}
      </select>
    </div>
  );
}

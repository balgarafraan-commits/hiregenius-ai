import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import useResumes from "../hooks/useResumes";
import { errMsg, resumeApi } from "../services/api";
import ScoreRing from "../components/ScoreRing";
import ResumeSelect from "../components/ResumeSelect";
import Loader from "../components/Loader";

const PARTS = [
  ["sections", "Resume sections", 35, "Include summary, experience, education, skills and projects."],
  ["contact", "Contact details", 15, "Add email, phone and a LinkedIn or GitHub link."],
  ["skills", "Skills listed", 15, "Name at least 12 relevant technical skills."],
  ["results", "Measurable results", 15, "Add numbers: percentages, users, time saved."],
  ["action_verbs", "Action verbs", 10, "Start bullets with built, led, optimized, reduced."],
  ["length", "Length", 5, "Aim for 300 to 800 words."],
  ["dates", "Dates", 5, "Add years to your jobs and education."],
];

function Breakdown({ b }) {
  const gaps = PARTS.map(([k, , max]) => max - (b[k] ?? 0));
  const worst = Math.max(...gaps) > 0 ? gaps.indexOf(Math.max(...gaps)) : -1;
  return (
    <div className="card space-y-4">
      <h2 className="text-lg font-bold">Score breakdown</h2>
      {PARTS.map(([k, label, max, hint], i) => {
        const v = b[k] ?? 0, ratio = v / max;
        const color = ratio >= 0.8 ? "var(--color-mint)" : ratio >= 0.5 ? "var(--color-amber)" : "var(--color-rose)";
        return (
          <div key={k}>
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold">{label}{i === worst && <span className="chip chip-miss ml-2">Biggest opportunity</span>}</span>
              <span className="text-muted">{v} / {max}</span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-paper" role="progressbar" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={max}>
              <div className="h-2 rounded-full" style={{ width: `${ratio * 100}%`, background: color }} />
            </div>
            {ratio < 1 && <p className="mt-1 text-sm text-muted">{hint}</p>}
          </div>
        );
      })}
    </div>
  );
}

export default function ResumeAnalyzer() {
  const { resumes, selected, selectedId, select, reload, loading } = useResumes();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const input = useRef(null);

  const onFile = async (file) => {
    if (!file) return;
    setBusy(true); setErr("");
    try { const { data } = await resumeApi.upload(file); await reload(); select(data.id); }
    catch (x) { setErr(errMsg(x)); }
    finally { setBusy(false); if (input.current) input.current.value = ""; }
  };
  const a = selected?.analysis;
  if (loading) return <Loader />;
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Resume Analyzer</h1>
      <div className="card border-dashed text-center"
        onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}>
        <Upload className="mx-auto text-muted" />
        <p className="mt-2 font-semibold">Drop your resume here (PDF, DOCX or TXT)</p>
        <input ref={input} id="file" type="file" accept=".pdf,.docx,.txt" className="sr-only" onChange={(e) => onFile(e.target.files[0])} />
        <label htmlFor="file" className="btn btn-primary mt-3 cursor-pointer">{busy ? "Analyzing…" : "Choose file"}</label>
        {err && <p className="err mt-2" role="alert">{err}</p>}
      </div>
      {resumes.length > 0 && <ResumeSelect resumes={resumes} selectedId={selectedId} onChange={select} />}
      {a && (
        <div className="space-y-4">
          <div className="card flex flex-wrap items-center gap-6">
            <ScoreRing score={a.score} />
            <div className="space-y-1 text-sm text-muted">
              <p>{a.word_count} words</p>
              <p>Sections found: {a.sections_found.join(", ") || "none"}</p>
            </div>
          </div>
          {a.breakdown ? <Breakdown b={a.breakdown} /> : <p className="text-sm text-muted">Upload this resume again to see the score breakdown.</p>}
          <div className="card"><h2 className="mb-2 text-lg font-bold">Skills detected</h2>
            <div className="flex flex-wrap gap-2">{a.skills.length ? a.skills.map((s) => <span key={s} className="chip">{s}</span>) : <span className="text-muted">None recognised</span>}</div></div>
          <div className="card"><h2 className="mb-2 text-lg font-bold">How to improve</h2>
            {a.suggestions.length ? <ul className="list-disc space-y-1 pl-5">{a.suggestions.map((s) => <li key={s}>{s}</li>)}</ul> : <p className="text-muted">No major issues found.</p>}</div>
          {a.ai_feedback && (
            <div className="card"><h2 className="mb-2 text-lg font-bold">AI review</h2>
              {Object.entries(a.ai_feedback).map(([k, v]) => (
                <div key={k} className="mb-2"><p className="font-semibold capitalize">{k.replace("_", " ")}</p>
                  <ul className="list-disc pl-5">{(Array.isArray(v) ? v : [v]).map((t, i) => <li key={i}>{String(t)}</li>)}</ul></div>))}
            </div>)}
        </div>
      )}
    </div>
  );
}
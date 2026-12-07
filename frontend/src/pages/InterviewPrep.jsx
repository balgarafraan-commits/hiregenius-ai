import { useEffect, useRef, useState } from "react";
import { Mic, Square, Volume2 } from "lucide-react";
import useResumes from "../hooks/useResumes";
import { errMsg, interviewApi } from "../services/api";
import ResumeSelect from "../components/ResumeSelect";
import { analyzeAnswer } from "../utils/feedback";

const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
const lang = () => navigator.language || "en-US";
const say = (t) => {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t);
  u.lang = lang();
  window.speechSynthesis.speak(u);
};

function Mock({ questions, onClose }) {
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState("");
  const [listening, setListening] = useState(false);
  const [fb, setFb] = useState(null);
  const [results, setResults] = useState([]);
  const [err, setErr] = useState("");
  const rec = useRef(null);
  const base = useRef("");
  const q = questions[i];
  const finished = i >= questions.length;

  useEffect(() => { if (!finished) say(q.question); }, [i]); // eslint-disable-line
  useEffect(() => () => { rec.current?.abort(); window.speechSynthesis?.cancel(); }, []);

  const start = () => {
    window.speechSynthesis?.cancel();
    const r = new SR();
    r.lang = lang(); r.continuous = true; r.interimResults = true;
    base.current = answer ? answer + " " : "";
    r.onresult = (e) => { let t = ""; for (const res of e.results) t += res[0].transcript; setAnswer(base.current + t); };
    r.onerror = (e) => setErr(e.error === "not-allowed" ? "Microphone blocked. Click the lock icon in the address bar and allow it." : `Voice error: ${e.error}`);
    r.onend = () => setListening(false);
    rec.current = r; setErr(""); setListening(true); r.start();
  };
  const stop = () => rec.current?.stop();
  const submit = () => {
    rec.current?.abort(); setListening(false);
    const f = analyzeAnswer(answer);
    setFb(f); setResults((r) => [...r, f.score]);
  };
  const next = () => { setFb(null); setAnswer(""); setI(i + 1); };

  if (finished) {
    const avg = Math.round(results.reduce((a, b) => a + b, 0) / (results.length || 1));
    return (
      <div className="card space-y-3">
        <h2 className="text-xl font-bold">Mock interview complete</h2>
        <p className="font-display text-4xl font-extrabold">{avg}<span className="text-lg text-muted"> / 100 average</span></p>
        <ul className="list-disc pl-5">{results.map((s, k) => <li key={k}>Question {k + 1}: {s}</li>)}</ul>
        <button className="btn btn-primary" onClick={onClose}>Close</button>
      </div>
    );
  }
  return (
    <div className="card space-y-3">
      <p className="text-sm text-muted">Question {i + 1} of {questions.length}</p>
      <p className="text-xl font-semibold">{q.question}</p>
      <button className="btn btn-ghost" onClick={() => say(q.question)}><Volume2 size={16} /> Repeat question</button>
      <label className="label" htmlFor="ans">Your answer {SR ? "(speak, or type here)" : "(type here; voice needs Chrome or Edge)"}</label>
      <textarea id="ans" rows={5} className="input" value={answer} onChange={(e) => setAnswer(e.target.value)} />
      {err && <p className="err" role="alert">{err}</p>}
      {!fb && (
        <div className="flex flex-wrap gap-2">
          {SR && (listening
            ? <button className="btn animate-pulse bg-rose text-white" onClick={stop}><Square size={16} /> Stop recording</button>
            : <button className="btn btn-ghost" onClick={start}><Mic size={16} /> {answer ? "Continue recording" : "Start answering"}</button>)}
          <button className="btn btn-primary" disabled={!answer.trim()} onClick={submit}>Get feedback</button>
        </div>)}
      {fb && (
        <div className="space-y-2 border-t border-line pt-3">
          <p className="font-display text-2xl font-bold">{fb.score} / 100 <span className="text-sm font-normal text-muted">({fb.words} words)</span></p>
          {fb.tips.length ? <ul className="list-disc pl-5">{fb.tips.map((t) => <li key={t}>{t}</li>)}</ul> : <p className="text-mint">Strong answer. Well structured with a clear example.</p>}
          <button className="btn btn-primary" onClick={next}>{i + 1 < questions.length ? "Next question" : "Finish"}</button>
        </div>)}
      <button className="text-sm text-muted underline" onClick={onClose}>End mock interview</button>
    </div>
  );
}

export default function InterviewPrep() {
  const { resumes, selectedId, select } = useResumes();
  const [role, setRole] = useState("Backend Developer");
  const [count, setCount] = useState(8);
  const [qs, setQs] = useState([]);
  const [mock, setMock] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const go = async () => {
    setBusy(true); setErr(""); setMock(false);
    try { setQs((await interviewApi.generate({ role, count, resume_id: selectedId })).data.questions); }
    catch (x) { setErr(errMsg(x)); }
    finally { setBusy(false); }
  };
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Interview Prep</h1>
      <div className="card space-y-3">
        <ResumeSelect resumes={resumes} selectedId={selectedId} onChange={select} />
        <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
          <div><label className="label" htmlFor="role">Role</label><input id="role" className="input" value={role} onChange={(e) => setRole(e.target.value)} /></div>
          <div><label className="label" htmlFor="count">Questions</label><input id="count" type="number" min={1} max={20} className="input" value={count} onChange={(e) => setCount(Number(e.target.value))} /></div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" disabled={busy || !role.trim()} onClick={go}>{busy ? "Generating…" : "Generate questions"}</button>
          {qs.length > 0 && !mock && <button className="btn btn-ghost" onClick={() => setMock(true)}><Mic size={16} /> Start voice mock interview</button>}
        </div>
        {err && <p className="err" role="alert">{err}</p>}
      </div>
      {mock && <Mock questions={qs} onClose={() => setMock(false)} />}
      {!mock && (
        <ol className="space-y-3">
          {qs.map((q, i) => (
            <li key={i} className="card">
              <span className={`chip ${q.type === "technical" ? "" : "chip-ok"}`}>{q.type}</span>
              <p className="mt-2 font-semibold">{q.question}</p>
              <details className="mt-2 text-sm text-muted"><summary className="cursor-pointer">What interviewers look for</summary><p className="mt-1">{q.what_to_look_for}</p></details>
            </li>))}
        </ol>)}
    </div>
  );
}
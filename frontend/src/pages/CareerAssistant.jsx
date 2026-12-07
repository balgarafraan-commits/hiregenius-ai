import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react";
import { assistantApi, errMsg } from "../services/api";

const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
const lang = () => navigator.language || "en-US";

export default function CareerAssistant() {
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [listening, setListening] = useState(false);
  const [speak, setSpeak] = useState(false);
  const end = useRef(null);
  const rec = useRef(null);
  const sendRef = useRef(null);
  const speakRef = useRef(false);
  speakRef.current = speak;

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);
  useEffect(() => () => { rec.current?.abort(); window.speechSynthesis?.cancel(); }, []);

  const say = (t) => {
    if (!speakRef.current || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t.replace(/[*_`#>]/g, ""));
    u.lang = lang();
    window.speechSynthesis.speak(u);
  };

  const sendText = async (raw) => {
    const message = raw.trim();
    if (!message || busy) return;
    const history = msgs;
    setMsgs([...msgs, { role: "user", content: message }]);
    setText(""); setBusy(true); setErr("");
    try {
      const { data } = await assistantApi.chat(message, history);
      setMsgs((m) => [...m, { role: "assistant", content: data.reply }]);
      say(data.reply);
    } catch (x) { setErr(errMsg(x)); }
    finally { setBusy(false); }
  };
  sendRef.current = sendText;

  const toggleMic = () => {
    if (listening) { rec.current?.stop(); return; }
    window.speechSynthesis?.cancel();
    const r = new SR();
    r.lang = lang(); r.interimResults = true; r.continuous = false;
    let finalText = "";
    r.onresult = (e) => {
      let t = "";
      for (const res of e.results) t += res[0].transcript;
      setText(t);
      if (e.results[e.results.length - 1].isFinal) finalText = t;
    };
    r.onerror = (e) => setErr(
      e.error === "not-allowed" ? "Microphone blocked. Click the lock icon in the address bar and allow the microphone."
      : e.error === "no-speech" ? "I didn't hear anything. Try again."
      : `Voice input error: ${e.error}`);
    r.onend = () => { setListening(false); if (finalText) sendRef.current(finalText); };
    rec.current = r;
    setErr(""); setListening(true); r.start();
  };

  const toggleSpeak = () => { if (speak) window.speechSynthesis?.cancel(); setSpeak(!speak); };

  return (
    <div className="flex h-[75vh] flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Career Assistant</h1>
        <button type="button" onClick={toggleSpeak} aria-pressed={speak} className="btn btn-ghost">
          {speak ? <Volume2 size={16} /> : <VolumeX size={16} />} Speak replies: {speak ? "On" : "Off"}
        </button>
      </div>
      <div className="card flex-1 space-y-3 overflow-y-auto" aria-live="polite">
        <p className="text-muted">Ask about your resume, a job offer, a career switch, or an upcoming interview. {SR ? "Tap the microphone to talk." : "Voice input needs Chrome or Edge."}</p>
        {msgs.map((m, i) => (
          <div key={i} className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-4 py-2 ${m.role === "user" ? "ml-auto bg-ink text-white" : "bg-paper"}`}>{m.content}</div>))}
        {busy && <p className="text-muted">Thinking…</p>}
        {err && <p className="err" role="alert">{err}</p>}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); sendText(text); }} className="flex gap-2">
        <input aria-label="Message" className="input" value={text} onChange={(e) => setText(e.target.value)}
          placeholder={listening ? "Listening…" : "Type or tap the microphone"} />
        {SR && (
          <button type="button" onClick={toggleMic} aria-pressed={listening} aria-label={listening ? "Stop listening" : "Start voice input"}
            className={`btn ${listening ? "animate-pulse bg-rose text-white" : "btn-ghost"}`}>
            {listening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>)}
        <button className="btn btn-primary" disabled={busy}><Send size={16} /> Send</button>
      </form>
    </div>
  );
}
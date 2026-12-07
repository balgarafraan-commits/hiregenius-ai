import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ScoreRing from "../components/ScoreRing";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-10 px-5 py-14 md:grid-cols-2">
        <div>
          <h1 className="text-5xl font-extrabold leading-[1.05] md:text-6xl">See your resume the way a recruiter does.</h1>
          <p className="mt-5 max-w-md text-lg text-muted">
            Upload a resume, get a score and concrete fixes, match it against real job descriptions, find the skills you're missing, and rehearse the questions you'll be asked.
          </p>
          <div className="mt-7 flex gap-3">
            <Link to="/register" className="btn btn-primary">Analyze my resume</Link>
            <Link to="/login" className="btn btn-ghost">I have an account</Link>
          </div>
        </div>
        <div className="card flex flex-col items-center gap-4 py-8">
          <ScoreRing score={82} size={180} />
          <p className="font-display text-lg font-bold">Backend Developer resume</p>
          <div className="flex flex-wrap justify-center gap-2">
            {["python", "fastapi", "docker", "postgresql"].map((s) => <span key={s} className="chip chip-ok">{s}</span>)}
            <span className="chip chip-miss">kubernetes</span>
          </div>
          <p className="text-sm text-muted">Example result</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

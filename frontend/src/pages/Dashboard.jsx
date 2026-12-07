import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useResumes from "../hooks/useResumes";
import DashboardCard from "../components/DashboardCard";
import ScoreRing from "../components/ScoreRing";
import Loader from "../components/Loader";

export default function Dashboard() {
  const { user } = useAuth();
  const { resumes, selected, loading } = useResumes();
  if (loading) return <Loader />;
  const best = Math.max(0, ...resumes.map((r) => r.analysis?.score ?? 0));
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Hello, {user.name.split(" ")[0]}</h1>
      {!resumes.length ? (
        <div className="card">
          <p className="text-lg font-semibold">Start by uploading your resume.</p>
          <p className="mt-1 text-muted">Everything else (job matching, skill gaps, interview prep) builds on it.</p>
          <Link to="/resume" className="btn btn-primary mt-4">Upload resume</Link>
        </div>
      ) : (
        <>
          <div className="card flex items-center gap-6">
            <ScoreRing score={selected?.analysis?.score ?? 0} />
            <div>
              <p className="text-sm text-muted">Current resume</p>
              <p className="font-display text-xl font-bold">{selected?.filename}</p>
              <p className="mt-1 text-muted">{selected?.analysis?.suggestions?.[0] ?? "Looking strong. Try matching it to a job."}</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <DashboardCard title="Resumes uploaded" value={resumes.length} />
            <DashboardCard title="Best score" value={best} />
            <DashboardCard title="Skills detected" value={selected?.analysis?.skills?.length ?? 0} />
          </div>
        </>
      )}
    </div>
  );
}

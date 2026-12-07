import { NavLink } from "react-router-dom";
import { Briefcase, FileText, LayoutDashboard, ListChecks, Sparkles, UserRound } from "lucide-react";

const items = [
  ["/dashboard", "Dashboard", LayoutDashboard],
  ["/resume", "Resume Analyzer", FileText],
  ["/jobs", "Job Matcher", Briefcase],
  ["/interview", "Interview Prep", ListChecks],
  ["/assistant", "Career Assistant", Sparkles],
  ["/profile", "Profile", UserRound],
];

export default function Sidebar() {
  return (
    <nav className="flex gap-1 overflow-x-auto border-b border-line bg-white p-2 md:w-60 md:flex-col md:border-r md:border-b-0 md:p-4" aria-label="Main">
      {items.map(([to, label, Icon]) => (
        <NavLink key={to} to={to}
          className={({ isActive }) => `flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-ink text-white" : "text-muted hover:bg-paper"}`}>
          <Icon size={18} /> {label}
        </NavLink>
      ))}
    </nav>
  );
}

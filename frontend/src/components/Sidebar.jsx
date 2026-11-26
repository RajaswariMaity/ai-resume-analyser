import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  CheckCircle,
  BriefcaseBusiness,
  Settings,
  LogOut,
  Sparkles,
 FileEdit,
  History,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/" },
    { name: "Resume Analyzer", icon: FileText, path: "/analyze" },
    { name: "Job Matcher", icon: CheckCircle, path: "/matcher" },
    { name: "My Applications", icon: BriefcaseBusiness, path: "/applications" },
    { name: "Resume History", icon: History, path: "/resume-history" },
    { name: "Resume Builder",icon: FileEdit,path: "/resume-builder"},
    { name: "Settings", icon: Settings, path: "/settings" },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="w-64 min-h-screen bg-[#0c1020] border-r border-white/5 flex flex-col p-5">
      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center">
          <Sparkles size={22} />
        </div>

        <div>
          <h1 className="font-bold text-lg">AIResume</h1>
          <p className="text-xs text-gray-500">Career intelligence</p>
        </div>
      </div>

      <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">
        Workspace
      </p>

      <nav className="space-y-2">
        {links.map(({ name, icon: Icon, path }) => (
          <NavLink
            key={name}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition ${isActive
                ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/20"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <Icon size={18} />
            <span className="text-sm">{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border-t border-white/5 pt-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-semibold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition"
        >
          <LogOut size={18} />
          <span className="text-sm">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
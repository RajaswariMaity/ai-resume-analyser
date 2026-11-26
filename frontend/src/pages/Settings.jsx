import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  User,
  Mail,
  Save,
  Loader2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const Settings = () => {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Keep input synced with global user
  useEffect(() => {
    setName(user?.name || "");
  }, [user?.name]);

  const handleSave = async (e) => {
    e.preventDefault();

    setSuccess("");
    setError("");

    if (!name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    if (name.trim() === user?.name) {
      return;
    }

    try {
      setLoading(true);

      const response = await api.put("/settings/profile", {
        name: name.trim(),
      });

      // Update global state and localStorage
      updateUser(response.data.user);

      setName(response.data.user.name);

      setSuccess(
        response.data.message || "Profile updated successfully!"
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#080b16] text-white">
      <Sidebar />

      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-9">
        <header className="mb-8">
          <p className="text-sm text-gray-500 mb-2">
            Workspace / Settings
          </p>

          <h1 className="text-2xl md:text-3xl font-bold">
            Settings
          </h1>

          <p className="text-gray-400 mt-2 text-sm sm:text-base">
            Manage your account information.
          </p>
        </header>

        <section className="max-w-2xl">
          <div className="bg-[#111627] border border-white/5 rounded-2xl overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                  <SettingsIcon size={22} />
                </div>

                <div>
                  <h2 className="font-semibold text-lg">
                    Account Information
                  </h2>

                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Update your personal details
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSave} className="p-5 sm:p-6">
              {/* Full Name */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Full Name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSuccess("");
                      setError("");
                    }}
                    placeholder="Enter your full name"
                    maxLength={100}
                    className="w-full bg-[#080b16] border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm outline-none focus:border-indigo-500 transition"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    type="email"
                    value={user?.email || ""}
                    readOnly
                    className="w-full bg-[#080b16]/70 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-sm text-gray-400 cursor-not-allowed"
                  />
                </div>

                <p className="text-xs text-gray-600 mt-2">
                  Email address cannot be changed here.
                </p>
              </div>

              {/* Error */}
              {error && (
                <div className="flex gap-3 items-start p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 mb-5">
                  <AlertCircle
                    size={18}
                    className="shrink-0 mt-0.5"
                  />

                  <p className="text-sm">{error}</p>
                </div>
              )}

              {/* Success */}
              {success && (
                <div className="flex gap-3 items-start p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 mb-5">
                  <CheckCircle
                    size={18}
                    className="shrink-0 mt-0.5"
                  />

                  <p className="text-sm">{success}</p>
                </div>
              )}

              {/* Save */}
              <button
                type="submit"
                disabled={
                  loading ||
                  name.trim() === user?.name ||
                  !name.trim()
                }
                className="w-full sm:w-auto bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed px-5 py-3 rounded-xl flex items-center justify-center gap-2 font-medium text-sm transition"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Account Overview */}
          <div className="mt-5 bg-[#111627] border border-white/5 rounded-2xl p-5 sm:p-6">
            <h3 className="font-semibold mb-4">
              Account Overview
            </h3>

            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-indigo-500/15 text-indigo-300 flex items-center justify-center text-xl font-bold shrink-0">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>

              <div className="min-w-0">
                <p className="font-medium truncate">
                  {user?.name || "User"}
                </p>

                <p className="text-sm text-gray-500 truncate">
                  {user?.email || "No email available"}
                </p>

                <p className="text-xs text-indigo-400 mt-2">
                  AIResume Account
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Settings;
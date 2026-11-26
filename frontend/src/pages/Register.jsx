import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await register(formData);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080b16] flex">
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-indigo-950 via-[#11162a] to-[#080b16] p-12 flex-col justify-between border-r border-white/5">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-500 p-3 rounded-xl">
            <Sparkles size={22} />
          </div>
          <span className="text-xl font-bold">AIResume</span>
        </div>

        <div className="max-w-lg">
          <h1 className="text-5xl font-bold leading-tight mb-6">
            Build your future with <span className="text-indigo-400">confidence.</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Turn your resume into a career strategy. Discover your strengths,
            identify skill gaps, and get ready for your next opportunity.
          </p>
        </div>

        <p className="text-gray-600 text-sm">
          AI-powered career intelligence platform
        </p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="bg-indigo-500 p-2.5 rounded-xl">
              <Sparkles size={20} />
            </div>
            <span className="text-xl font-bold">AIResume</span>
          </div>

          <h2 className="text-3xl font-bold mb-3">Create your account</h2>
          <p className="text-gray-400 mb-8">
            Start improving your resume today.
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-3 mb-5 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Full name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your name"
                required
                className="w-full bg-[#111627] border border-white/10 rounded-xl px-4 py-3.5 outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Email address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className="w-full bg-[#111627] border border-white/10 rounded-xl px-4 py-3.5 outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  minLength={6}
                  required
                  className="w-full bg-[#111627] border border-white/10 rounded-xl px-4 py-3.5 pr-12 outline-none focus:border-indigo-500 transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              disabled={loading}
              className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 py-3.5 rounded-xl font-semibold transition"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="text-center text-gray-500 text-sm mt-7">
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
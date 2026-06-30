import { motion } from "framer-motion";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import api from "../../services/api";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { oauthUrl } from "../../config";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { darkMode, toggleTheme } = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please enter your email and password");
      return;
    }
    setSubmitting(true);
    try {
      const response = await api.post("/auth/login", { email, password });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("firstLogin", response.data.firstLogin);

      login({
        name: response.data.email,
        role: response.data.role,
        firstLogin: response.data.firstLogin,
      });

      toast.success("Login successful");

      if (response.data.role === "ADMIN") {
        navigate("/admin/dashboard");
      } else {
        navigate(
          response.data.firstLogin ? "/employee/profile" : "/employee/dashboard"
        );
      }
    } catch {
      toast.error("Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <button
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className="fixed top-5 right-5 z-50 bg-surface border border-line p-2.5 rounded-xl text-ink hover:bg-brand-soft transition-colors"
      >
        {darkMode ? <Sun size={19} className="text-warning" /> : <Moon size={19} />}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-6xl bg-surface border border-line rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-2"
      >
        {/* LEFT SECTION */}
        <div className="hidden lg:flex flex-col justify-center bg-gradient-to-br from-brand to-brand-hover text-on-brand p-16 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="absolute w-72 h-72 rounded-full bg-on-brand top-[-50px] left-[-50px]"></div>
            <div className="absolute w-96 h-96 rounded-full bg-on-brand bottom-[-100px] right-[-100px]"></div>
          </div>

          <div className="relative z-10">
            <h1 className="font-serif text-5xl xl:text-6xl font-bold leading-tight">
              Employee
              <br />
              Onboarding
              <br />
              System
            </h1>

            <p className="mt-8 text-lg text-on-brand leading-relaxed">
              Streamline onboarding workflows, approvals, and employee lifecycle
              management with a modern enterprise platform.
            </p>
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="p-10 md:p-16 flex flex-col justify-center">
          <div className="mb-10">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-ink">
              Welcome Back
            </h2>
            <p className="text-muted mt-3">
              Sign in to continue to Embark
            </p>
          </div>

          {/* FORM */}
          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label className="text-sm font-medium text-muted">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                autoComplete="email"
                className="w-full mt-2 px-4 py-3 rounded-xl bg-surface border border-line text-ink placeholder:text-muted outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-muted">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full mt-2 px-4 py-3 rounded-xl bg-surface border border-line text-ink placeholder:text-muted outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-brand hover:bg-brand-hover text-on-brand py-4 rounded-xl font-semibold transition-all duration-300 hover:scale-[1.01] disabled:opacity-60 disabled:hover:scale-100"
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>

            {/* DIVIDER */}
            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px bg-line"></div>
              <span className="text-sm text-muted">Or continue with</span>
              <div className="flex-1 h-px bg-line"></div>
            </div>

            {/* SSO BUTTONS */}
            <div className="grid grid-cols-2 gap-4">
              <a
                href={oauthUrl("google")}
                className="flex items-center justify-center gap-3 bg-elevated border border-line hover:bg-brand-soft text-ink py-4 rounded-xl font-medium transition-all"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Google
              </a>
              <a
                href={oauthUrl("github")}
                className="flex items-center justify-center gap-3 bg-ink hover:bg-brand-hover text-surface py-4 rounded-xl font-medium transition-all"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
                GitHub
              </a>
            </div>
          </form>
        </div>
      </motion.div>
    </AuthLayout>
  );
}

export default Login;

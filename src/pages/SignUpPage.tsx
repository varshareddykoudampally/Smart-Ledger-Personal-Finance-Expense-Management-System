import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFinancials } from "../context/FinancialContext";
import { Receipt, User, Mail, Lock, DollarSign, ArrowRight, AlertCircle, Sparkles } from "lucide-react";
import { motion } from "motion/react";

export const SignUpPage: React.FC = () => {
  const { signup, login } = useFinancials();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [budget, setBudget] = useState("20000"); // default to 20,000 INR
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  const handleDemoLogin = async () => {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await login("alex.morgan@finance.io", "password123");
      setSuccess("Bypassing signup and logging into your demo financial workspace...");
      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);
    } catch (err: any) {
      setError(err.message || "Failed to log into demo workspace.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || !email.trim() || !password.trim() || !budget.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    // Password length validation
    if (password.length < 6) {
      setError("Password must be at least 6 characters in length.");
      return;
    }

    const budgetNum = parseFloat(budget);
    if (isNaN(budgetNum) || budgetNum <= 0) {
      setError("Please enter a valid positive monthly budget goal (greater than zero).");
      return;
    }

    setLoading(true);
    try {
      await signup(email.trim(), password, name.trim(), budgetNum);
      setSuccess("Account successfully created! Initiating your workspace...");
      setTimeout(() => {
        navigate("/dashboard");
      }, 1200);
    } catch (err: any) {
      console.error("SignUp error details:", err);
      const isRateLimit = err?.message?.toLowerCase().includes("rate limit") || 
                          err?.message?.toLowerCase().includes("exceeded") || 
                          err?.status === 429;
      if (isRateLimit) {
        setError("Supabase auth signup limit has been exceeded. To bypass this and start using the app immediately, click the Demo Login button below!");
        setShowDemo(true);
      } else {
        setError(err.message || "An error occurred during sign up. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-lg">
            <Receipt className="h-5 w-5" />
          </div>
          <span className="font-sans font-bold text-xl tracking-tight bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
            Smart Ledger
          </span>
        </Link>
        <h2 className="mt-4 text-3xl font-sans font-extrabold text-slate-900 dark:text-white">
          Create your ledger account
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Or{" "}
          <Link to="/login" className="font-semibold text-teal-600 hover:text-teal-500 dark:text-teal-400">
            sign in to an existing ledger
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 py-8 px-4 shadow-xl border border-slate-200/50 dark:border-slate-800 rounded-3xl sm:px-10"
        >
          {error && (
            <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-xl text-xs flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSignUp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Password</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Monthly Budget Goal (₹)</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-bold text-sm">
                  ₹
                </div>
                <input
                  type="number"
                  required
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="20000"
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all font-mono"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Configure your monthly spending boundary limit. You can edit this anytime in Settings.</p>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-lg shadow-teal-500/10 hover:shadow-teal-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Creating Account..." : "Create Account"}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          </form>

          {/* Quick Demo Autofill Box / Fallback */}
          {(showDemo || (error && error.toLowerCase().includes("limit"))) && (
            <div className="mt-5 pt-4 border-t border-dashed border-slate-200 dark:border-slate-800 text-center animate-fade-in">
              <span className="text-xs text-amber-600 dark:text-amber-400 block mb-2 font-semibold">
                ⚠️ Supabase Rate Limit Fallback
              </span>
              <button
                type="button"
                onClick={handleDemoLogin}
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Sparkles className="h-4 w-4 animate-pulse" />
                1-Click Log In with Demo Account
              </button>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 text-center">
            <span className="text-xs text-slate-400 block mb-2.5">Just exploring the app features?</span>
            <button
              onClick={handleDemoLogin}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-50 dark:bg-teal-950/30 hover:bg-teal-100/60 dark:hover:bg-teal-900/40 border border-teal-100 dark:border-teal-900/35 text-teal-700 dark:text-teal-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Instant Demo Account Login
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

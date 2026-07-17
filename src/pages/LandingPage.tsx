import React from "react";
import { Link } from "react-router-dom";
import { Receipt, Sparkles, TrendingUp, Shield, BarChart3, ArrowRight, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* Top Navigation */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between border-b border-slate-100 dark:border-slate-900">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-lg shadow-teal-500/20">
            <Receipt className="h-5 w-5" />
          </div>
          <span className="font-sans font-bold text-lg tracking-tight bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
            Smart Ledger
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/login"
            className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/signup"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 text-sm font-semibold rounded-xl transition-all shadow-md"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 text-xs font-semibold rounded-full border border-teal-100/50 dark:border-teal-900/40">
            <Sparkles className="h-3.5 w-3.5 fill-teal-100/30" />
            Empowered by Gemini AI Intelligence
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-sans font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Take Smart Control of{" "}
            <span className="bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-500 bg-clip-text text-transparent">
              Your Personal Wealth
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
            Log transactions, track budget boundaries, manage recurring incomes, and query our advanced, built-in Financial Assistant for customized saving hacks and spending trends.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
            <Link
              to="/signup"
              className="w-full sm:w-auto px-8 py-4 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-lg shadow-teal-500/20 hover:shadow-xl hover:shadow-teal-500/30 flex items-center justify-center gap-2 transition-all group"
            >
              Get Started Now
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              Examine Demo
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Visual Hero Art (Interactive Mockup card) */}
        <div className="lg:col-span-5 relative">
          <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-teal-500 to-emerald-500 opacity-20 blur-xl dark:opacity-30" />
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-6"
          >
            {/* Header mockup */}
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 bg-teal-500/10 text-teal-600 dark:text-teal-400 rounded-lg flex items-center justify-center font-bold">
                  $
                </div>
                <div>
                  <div className="text-xs text-slate-400">Total Net Worth</div>
                  <div className="text-lg font-bold font-mono">$12,450.00</div>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600">
                +14.2% MoM
              </span>
            </div>

            {/* Simulated Balance graph bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Budget Limit Progress</span>
                <span className="font-bold">72% used</span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-teal-600 to-emerald-500 rounded-full" style={{ width: "72%" }} />
              </div>
            </div>

            {/* Quick stats bento blocks */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-850">
                <div className="text-[10px] uppercase font-mono text-slate-400">Monthly Incomes</div>
                <div className="font-bold font-mono text-teal-600 mt-1">$4,850.00</div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-850">
                <div className="text-[10px] uppercase font-mono text-slate-400">Monthly Outflows</div>
                <div className="font-bold font-mono text-rose-500 mt-1">$1,234.15</div>
              </div>
            </div>

            {/* Simulated Chat Advisor Bubble */}
            <div className="p-3 bg-teal-500/5 dark:bg-teal-400/5 rounded-2xl border border-teal-500/10 dark:border-teal-400/10 flex gap-2.5 items-start">
              <Sparkles className="h-4 w-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-normal">
                💡 <span className="font-semibold text-slate-900 dark:text-white">AI Suggestion:</span> Your Food expenses are 12% lower than last month! You have an extra $45 you can assign to your investments.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Feature Grids */}
      <div className="bg-white dark:bg-slate-900 py-16 border-t border-slate-100 dark:border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <h2 className="text-3xl font-sans font-bold tracking-tight text-slate-900 dark:text-white">
              Engineered with High-Fidelity Features
            </h2>
            <p className="text-sm text-slate-400">
              Simplify financial logs with immediate dashboard analytics and smart tools.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl space-y-4">
              <div className="h-12 w-12 rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="font-sans font-bold text-lg">Detailed Analytics</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Render category pie charts, monthly bar summaries, and long-term trends dynamically to see exactly where every cent goes.
              </p>
            </div>

            <div className="p-6 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl space-y-4">
              <div className="h-12 w-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="font-sans font-bold text-lg">AI Financial Copilot</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Connect directly with the Gemini model to analyze your active budget, extract high spending items, and formulate customized financial tips.
              </p>
            </div>

            <div className="p-6 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl space-y-4">
              <div className="h-12 w-12 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="font-sans font-bold text-lg">Local Cache Security</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Your private logs are stored directly on your own browser device. Zero tracking, complete independence, and total data privacy.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-12 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-900 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Smart Ledger Inc. Engineered for absolute financial clarity.</p>
          <div className="flex justify-center gap-6 mt-4">
            <span className="hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">Contact Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

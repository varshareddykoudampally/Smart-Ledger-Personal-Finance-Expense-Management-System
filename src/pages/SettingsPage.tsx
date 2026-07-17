import React, { useState, useEffect } from "react";
import { useFinancials } from "../context/FinancialContext";
import { useNavigate } from "react-router-dom";
import {
  Settings,
  Sun,
  Moon,
  RotateCcw,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  LogOut,
  Bell
} from "lucide-react";
import { motion } from "motion/react";
import { supabase } from "../supabase";

export const SettingsPage: React.FC = () => {
  const { user, theme, toggleTheme, updateProfile, logout } = useFinancials();
  const navigate = useNavigate();

  const [monthlyBudget, setMonthlyBudget] = useState(user?.monthlyBudget.toString() ?? "20000");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (user) {
      setMonthlyBudget(user.monthlyBudget.toString());
    }
  }, [user]);

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const parsedLimit = parseFloat(monthlyBudget);
    if (isNaN(parsedLimit) || parsedLimit <= 0) {
      setError("Please enter a valid positive numeric limit.");
      return;
    }

    try {
      await updateProfile({ monthlyBudget: parsedLimit });
      setSuccess("Monthly budget limit modified successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to update budget limit.");
    }
  };

  const handleResetData = async () => {
    if (
      confirm(
        "Warning: This will reload the default seeded mock data (restoring original expenses & incomes) and overwrite your additions. Proceed?"
      )
    ) {
      try {
        setError("");
        setSuccess("");
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) throw new Error("User session not found.");

        // Clear existing transactions first
        await supabase.from("expenses").delete().gt("amount", -1);
        await supabase.from("income").delete().gt("amount", -1);

        // Seed base incomes
        await supabase.from("income").insert([
          { user_id: authUser.id, source: "Salary", amount: 95000, description: "Monthly base compensation", income_date: "2026-07-01" },
          { user_id: authUser.id, source: "Freelance", amount: 18500, description: "Consulting advisory hours", income_date: "2026-07-10" }
        ]);

        // Seed base expenses
        await supabase.from("expenses").insert([
          { user_id: authUser.id, title: "Supermarket Purchase", amount: 4500, category: "Food", payment_method: "Credit Card", description: "Supermarket Purchase", expense_date: "2026-07-15" },
          { user_id: authUser.id, title: "High-Speed Internet", amount: 1500, category: "Bills", payment_method: "Net Banking", description: "High-Speed Internet", expense_date: "2026-07-14" },
          { user_id: authUser.id, title: "Uber Cab Ride", amount: 850, category: "Travel", payment_method: "Cash", description: "Uber Cab Ride", expense_date: "2026-07-12" },
          { user_id: authUser.id, title: "Movie Theatre Outing", amount: 1200, category: "Entertainment", payment_method: "Cash", description: "Movie Theatre Outing", expense_date: "2026-07-10" }
        ]);

        setSuccess("Database successfully restored! Reloading workspace...");
        setTimeout(() => {
          window.location.reload();
        }, 1200);
      } catch (err: any) {
        setError(err.message || "Failed to restore mock database.");
      }
    }
  };

  const handleClearData = async () => {
    if (
      confirm(
        "DANGER: This will completely wipe all of your expenses and incomes from storage! This action is irreversible. Proceed?"
      )
    ) {
      try {
        setError("");
        setSuccess("");
        
        await supabase.from("expenses").delete().gt("amount", -1);
        await supabase.from("income").delete().gt("amount", -1);

        setSuccess("All historic records successfully purged! Reloading workspace...");
        setTimeout(() => {
          window.location.reload();
        }, 1200);
      } catch (err: any) {
        setError(err.message || "Failed to clear transactions.");
      }
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-10">
      {/* Header title */}
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-sans font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="h-6 w-6 text-slate-600" />
          App Preferences & Settings
        </h2>
        <p className="text-xs text-slate-400">Manage budget targets, light/dark themes, and storage diagnostics.</p>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-500" />
          <span>{success}</span>
        </div>
      )}

      {/* Grid blocks */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left Side: Budget & Theme controls - md:span-7 */}
        <div className="md:col-span-7 space-y-6">
          {/* Budget Boundary Configuration */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="pb-2 border-b border-slate-100 dark:border-slate-850 flex items-center gap-2">
              <span className="font-bold text-teal-600 text-sm">₹</span>
              <h3 className="font-sans font-bold text-sm uppercase tracking-wider text-slate-900 dark:text-white">
                Outlay Budget boundaries
              </h3>
            </div>

            <form onSubmit={handleSaveBudget} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Monthly spending limit (₹)
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-bold text-sm">
                    ₹
                  </div>
                  <input
                    type="number"
                    required
                    value={monthlyBudget}
                    onChange={(e) => setMonthlyBudget(e.target.value)}
                    placeholder="20000"
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all font-mono"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1.5">
                  The dashboard and sidebar notifications will actively warn you when spending exceeds 85% and 100% of this figure.
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow transition-all cursor-pointer text-xs"
                >
                  Apply New Limit
                </button>
              </div>
            </form>
          </div>

          {/* Visual Theme Selection */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="pb-2 border-b border-slate-100 dark:border-slate-850 flex items-center gap-2">
              {theme === "dark" ? <Moon className="h-4.5 w-4.5 text-indigo-400" /> : <Sun className="h-4.5 w-4.5 text-amber-500" />}
              <h3 className="font-sans font-bold text-sm uppercase tracking-wider text-slate-900 dark:text-white">
                Aesthetic Mode Preferences
              </h3>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="block text-sm font-semibold text-slate-900 dark:text-white">Toggle Light & Dark Mode</span>
                <span className="text-[10px] text-slate-400 mt-1.5 block">
                  Instantly switch between clean eye-friendly day and sleek dark-mode slate styling.
                </span>
              </div>
              <button
                onClick={toggleTheme}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl transition-all"
              >
                Toggle {theme === "light" ? "Dark Mode 🌙" : "Light Mode ☀️"}
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Storage Purges / Resets / diagnostics - md:span-5 */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5">
            <div className="pb-2 border-b border-slate-100 dark:border-slate-850 flex items-center gap-2 text-rose-500">
              <ShieldAlert className="h-4.5 w-4.5" />
              <h3 className="font-sans font-bold text-sm uppercase tracking-wider">Storage Diagnostics</h3>
            </div>

            <div className="space-y-4">
              {/* Reset seed data */}
              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">Seed Default Demo Records</span>
                <p className="text-[10px] text-slate-400 leading-normal">
                  Restore default 2026 transaction logs instantly to inspect full dashboard analytics and interactive charts easily.
                </p>
                <button
                  type="button"
                  onClick={handleResetData}
                  className="w-full py-2 bg-teal-50 dark:bg-teal-950/30 hover:bg-teal-100/50 dark:hover:bg-teal-900/40 border border-teal-100/60 dark:border-teal-900/30 text-teal-700 dark:text-teal-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore Mock Database
                </button>
              </div>

              {/* Wipe all records */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-850">
                <span className="block text-xs font-bold text-rose-500">Purge Transaction Records</span>
                <p className="text-[10px] text-slate-400 leading-normal">
                  Wipe all registered outlays and incomes clean. Perfect for starting your budget from an absolute scratch.
                </p>
                <button
                  type="button"
                  onClick={handleClearData}
                  className="w-full py-2 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100/50 dark:hover:bg-rose-900/40 border border-rose-100/60 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Wipe Database Clean
                </button>
              </div>

              {/* Log Out */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-850">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out of Ledger
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

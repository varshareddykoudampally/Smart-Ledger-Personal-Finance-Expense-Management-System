import React, { useState, useMemo } from "react";
import { useFinancials } from "../context/FinancialContext";
import {
  TrendingUp,
  PlusCircle,
  Trash2,
  Calendar,
  CheckCircle2,
  AlertCircle,
  FileText,
  DollarSign,
  Briefcase
} from "lucide-react";
import { motion } from "motion/react";

export const IncomePage: React.FC = () => {
  const { incomes, addIncome, deleteIncome, user } = useFinancials();

  // Form states
  const [amount, setAmount] = useState("");
  const [source, setSource] = useState("Monthly Salary");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const predefinedSources = [
    "Monthly Salary",
    "Freelance",
    "Investments Dividend",
    "Side Hustle",
    "Gifts & Grants",
    "Rentals",
    "Others"
  ];

  // 1. Calculations
  const totalIncome = useMemo(() => {
    return incomes.reduce((sum, item) => sum + item.amount, 0);
  }, [incomes]);

  const averageIncome = useMemo(() => {
    return incomes.length > 0 ? totalIncome / incomes.length : 0;
  }, [incomes, totalIncome]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError("");
    setSuccess("");

    if (!amount.trim() || !description.trim() || !date.trim()) {
      setError("Please fill in all required inputs.");
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Please enter a valid numeric income amount (greater than zero).");
      return;
    }

    try {
      setIsSubmitting(true);
      await addIncome({
        amount: parsedAmount,
        source,
        date,
        description
      });

      setSuccess("Inflow income logged successfully!");
      setAmount("");
      setDescription("");
      
      // Clear success banner after 3 seconds
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      console.error("Supabase Add Income Error Details:", err);
      setError(err.message || JSON.stringify(err) || "Failed to log income.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Title Header */}
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-sans font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-emerald-500" />
          Income & Inflow Management
        </h2>
        <p className="text-xs text-slate-400">Log recurring earnings, salary slips, or freelance side incomes.</p>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Total Inflow summary */}
        <div className="p-6 bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-3xl shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-white group-hover:scale-105 transition-transform">
            <TrendingUp className="h-20 w-20" />
          </div>
          <div className="text-xs font-bold uppercase tracking-widest text-emerald-100">Total Outflow Funds (Logged)</div>
          <h3 className="text-3xl sm:text-4xl font-sans font-extrabold mt-3 font-mono">
            {user?.currency || "₹"}{totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
          <p className="text-[10px] text-emerald-100 mt-2">Cumulative cash influx tracked by ledger.</p>
        </div>

        {/* Avg Inflow per slip */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-slate-600 group-hover:scale-105 transition-transform">
            <Briefcase className="h-16 w-16" />
          </div>
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Average Inflow / Item</div>
          <h3 className="text-3xl font-sans font-extrabold mt-3 text-slate-900 dark:text-white font-mono">
            {user?.currency || "₹"}{averageIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
          <p className="text-[10px] text-slate-400 mt-2">Total registered logs: {incomes.length} slips</p>
        </div>
      </div>

      {/* Grid: Form and Incomes History Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form panel - lg:span-5 */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col space-y-5">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-sans font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
              Log Income Inflow
            </h3>
            <p className="text-[10px] text-slate-400">Add cash, payouts, or freelance dividends.</p>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="h-4.5 w-4.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-500" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Amount */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Income Amount ({user?.currency || "₹"})</label>
              <div className="mt-1 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-bold text-sm">
                  {user?.currency || "₹"}
                </div>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="3000.00"
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all font-mono font-bold"
                />
              </div>
            </div>

            {/* Income Channel / Source */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Earnings Source</label>
              <div className="mt-1 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Briefcase className="h-4.5 w-4.5" />
                </div>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all cursor-pointer"
                >
                  {predefinedSources.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date Pick */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Date Logged</label>
              <div className="mt-1 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Calendar className="h-4.5 w-4.5" />
                </div>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all cursor-pointer font-mono"
                />
              </div>
            </div>

            {/* Income Description */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Slip Description</label>
              <div className="mt-1 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <FileText className="h-4.5 w-4.5" />
                </div>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., TechCorp Fortnightly payroll"
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <PlusCircle className="h-4 w-4" />
              {isSubmitting ? "Logging Inflow..." : "Log Inflow"}
            </button>
          </form>
        </div>

        {/* History table panel - lg:span-7 */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col space-y-4">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-sans font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
              Income Outlay Log history
            </h3>
            <p className="text-[10px] text-slate-400">Detailed list of earned cash influx records.</p>
          </div>

          <div className="flex-1 overflow-x-auto">
            {incomes.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">
                No incomes logged yet. Fill out the form to log your first cash inflow!
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400">
                    <th className="py-2.5 text-xs font-bold uppercase tracking-wider">Source</th>
                    <th className="py-2.5 text-xs font-bold uppercase tracking-wider">Date</th>
                    <th className="py-2.5 text-xs font-bold uppercase tracking-wider">Amount</th>
                    <th className="py-2.5 text-right text-xs font-bold uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {incomes.map((inc) => (
                    <tr key={inc.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-colors">
                      <td className="py-3.5 pr-2">
                        <div className="min-w-0">
                          <span className="block font-sans font-bold text-xs text-slate-900 dark:text-white truncate">
                            {inc.source}
                          </span>
                          <span className="block text-[10px] text-slate-400 truncate">{inc.description}</span>
                        </div>
                      </td>
                      <td className="py-3.5">
                        <span className="font-mono text-xs text-slate-400">{inc.date}</span>
                      </td>
                      <td className="py-3.5">
                        <span className="font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400">
                          +{user?.currency || "₹"}{inc.amount.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          onClick={async () => {
                            if (confirm("Are you sure you want to delete this income entry?")) {
                              try {
                                await deleteIncome(inc.id);
                              } catch (err: any) {
                                console.error("Error deleting income record:", err);
                                alert("Failed to delete income: " + (err.message || JSON.stringify(err)));
                              }
                            }
                          }}
                          className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

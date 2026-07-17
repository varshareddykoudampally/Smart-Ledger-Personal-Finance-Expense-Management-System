import React, { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFinancials } from "../context/FinancialContext";
import { CategoryType } from "../types";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  PlusCircle,
  History,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  Receipt,
  HelpCircle,
  Calendar,
  Layers,
  Sparkles
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  Legend
} from "recharts";
import { motion } from "motion/react";

const CATEGORY_COLORS: Record<CategoryType, string> = {
  Food: "#0d9488",        // Teal
  Shopping: "#06b6d4",    // Cyan
  Travel: "#3b82f6",      // Blue
  Bills: "#f43f5e",       // Rose
  Entertainment: "#8b5cf6", // Violet
  Health: "#ec4899",      // Pink
  Education: "#f59e0b",   // Amber
  Investments: "#10b981", // Emerald
  Others: "#64748b"       // Slate
};

export const DashboardPage: React.FC = () => {
  const { user, expenses, incomes, deleteExpense } = useFinancials();
  const navigate = useNavigate();

  // 1. Calculate Core Totals
  const totalIncome = useMemo(() => {
    return incomes.reduce((sum, inc) => sum + inc.amount, 0);
  }, [incomes]);

  const totalExpenses = useMemo(() => {
    return expenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [expenses]);

  const remainingBalance = totalIncome - totalExpenses;
  const monthlyBudget = user?.monthlyBudget ?? 1000;
  const budgetRatio = Math.min(totalExpenses / monthlyBudget, 1);
  const percentUsed = (totalExpenses / monthlyBudget) * 100;

  // 2. Prepare Category Data for Pie Chart
  const categoryData = useMemo(() => {
    const dataMap: Record<string, number> = {};
    expenses.forEach((exp) => {
      dataMap[exp.category] = (dataMap[exp.category] || 0) + exp.amount;
    });
    return Object.entries(dataMap).map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2)),
      color: CATEGORY_COLORS[name as CategoryType] || "#94a3b8"
    }));
  }, [expenses]);

  // 3. Prepare Bar Chart Data (Expenses & Incomes by day)
  // Let's take the last 7 days of logs and plot them
  const dailyChartData = useMemo(() => {
    const last7DaysMap: Record<string, { date: string; spent: number; earned: number }> = {};
    
    // Seed past 7 days to ensure a clean chart even if data is thin
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString([], { month: "short", day: "numeric" });
      last7DaysMap[dateStr] = { date: label, spent: 0, earned: 0 };
    }

    expenses.forEach((exp) => {
      if (last7DaysMap[exp.date]) {
        last7DaysMap[exp.date].spent += exp.amount;
      }
    });

    incomes.forEach((inc) => {
      if (last7DaysMap[inc.date]) {
        last7DaysMap[inc.date].earned += inc.amount;
      }
    });

    return Object.values(last7DaysMap);
  }, [expenses, incomes]);

  // 4. Spending Trend (Line Chart over last 5 distinct dates of expenses)
  const lineTrendData = useMemo(() => {
    const sortedExpenses = [...expenses].sort((a, b) => a.date.localeCompare(b.date));
    const trendMap: Record<string, number> = {};
    
    sortedExpenses.forEach((exp) => {
      const formattedDate = new Date(exp.date).toLocaleDateString([], { month: "short", day: "numeric" });
      trendMap[formattedDate] = (trendMap[formattedDate] || 0) + exp.amount;
    });

    return Object.entries(trendMap).map(([date, amount]) => ({
      date,
      "Spent Amount": parseFloat(amount.toFixed(2))
    })).slice(-10); // last 10 distinct dates
  }, [expenses]);

  // 5. Recent Transactions merged list
  const recentTransactions = useMemo(() => {
    const combined = [
      ...expenses.map((e) => ({ ...e, type: "expense" as const })),
      ...incomes.map((i) => ({ id: i.id, amount: i.amount, description: i.source, date: i.date, category: "Income" as const, type: "income" as const }))
    ];
    // Sort descending by date
    return combined.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  }, [expenses, incomes]);

  return (
    <div className="space-y-8 pb-10">
      {/* Welcome & Profile header banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 bg-gradient-to-r from-teal-800 to-emerald-800 dark:from-teal-950 dark:to-slate-900 rounded-3xl text-white shadow-xl">
        <div className="flex items-center gap-4">
          <img
            src={user?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"}
            alt={user?.name}
            className="h-16 w-16 rounded-full object-cover border-2 border-white/20"
            referrerPolicy="no-referrer"
          />
          <div>
            <h2 className="text-xl sm:text-2xl font-sans font-bold tracking-tight flex items-center gap-1.5">
              Welcome back, {user?.name}!
              <Sparkles className="h-5 w-5 text-amber-300 fill-amber-300/10" />
            </h2>
            <p className="text-xs text-teal-100 mt-1">
              Your financial ledger is completely synchronized. Here's your overview for July 2026.
            </p>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <Link
            to="/add-expense"
            className="px-4 py-2 bg-white text-teal-900 text-xs sm:text-sm font-semibold rounded-xl hover:bg-slate-50 transition-colors"
          >
            Log Outlay
          </Link>
          <Link
            to="/income"
            className="px-4 py-2 bg-teal-700 hover:bg-teal-600 text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors border border-teal-500/30"
          >
            Manage Income
          </Link>
        </div>
      </div>

      {/* Grid Row 1: Core Financial Scoreboards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Income */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-emerald-600 group-hover:scale-110 transition-transform">
            <TrendingUp className="h-16 w-16" />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Income</span>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-sans font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400 mt-4 font-mono">
            {user?.currency || "₹"}{totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
          <p className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
            <Calendar className="h-3 w-3" /> Cumulative earnings logged
          </p>
        </div>

        {/* Total Expenses */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-rose-500 group-hover:scale-110 transition-transform">
            <TrendingDown className="h-16 w-16" />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Outlays</span>
            <div className="h-8 w-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center">
              <TrendingDown className="h-4 w-4" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-sans font-extrabold tracking-tight text-rose-500 dark:text-rose-400 mt-4 font-mono">
            {user?.currency || "₹"}{totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
          <p className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
            <Layers className="h-3 w-3" /> Consolidated expenses out
          </p>
        </div>

        {/* Remaining Balance */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-teal-600 group-hover:scale-110 transition-transform">
            <DollarSign className="h-16 w-16" />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Net Balance</span>
            <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${
              remainingBalance >= 0 ? "bg-teal-50 dark:bg-teal-950/40 text-teal-600" : "bg-rose-50 dark:bg-rose-950/40 text-rose-500"
            }`}>
              <span className="font-bold text-sm leading-none">{user?.currency || "₹"}</span>
            </div>
          </div>
          <h3 className={`text-2xl sm:text-3xl font-sans font-extrabold tracking-tight mt-4 font-mono ${
            remainingBalance >= 0 ? "text-teal-600 dark:text-teal-400" : "text-rose-600 dark:text-rose-400"
          }`}>
            {user?.currency || "₹"}{remainingBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
          <p className="text-[10px] text-slate-400 mt-1.5">Your net remaining funds</p>
        </div>

        {/* Monthly Budget Limit Status */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-indigo-500 group-hover:scale-110 transition-transform">
            <HelpCircle className="h-16 w-16" />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Budget limit</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500">
              {percentUsed.toFixed(0)}%
            </span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-sans font-extrabold tracking-tight text-slate-900 dark:text-white mt-4 font-mono">
            {user?.currency || "₹"}{monthlyBudget.toLocaleString()}
          </h3>
          <div className="mt-3.5 space-y-1">
            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  percentUsed > 100 ? "bg-rose-500 animate-pulse" : percentUsed > 85 ? "bg-amber-500" : "bg-teal-600"
                }`}
                style={{ width: `${Math.min(percentUsed, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Grid Row 2: Analytics & Interactive Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category breakdown (Pie Chart) - lg:span-4 */}
        <div className="lg:col-span-4 p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col">
          <div className="pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
            <h3 className="font-sans font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
              Outlay Category Breakdown
            </h3>
            <p className="text-[10px] text-slate-400">Distribution of expenses across groups</p>
          </div>

          <div className="flex-1 min-h-[220px] flex items-center justify-center relative">
            {categoryData.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400">
                No expense entries found. Log an outlay to generate a chart.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${user?.currency || "₹"}${value}`, "Total Spent"]}
                    contentStyle={{ borderRadius: "12px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Legend Details */}
          {categoryData.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mt-4 max-h-[140px] overflow-y-auto pr-1">
              {categoryData.map((item) => (
                <div key={item.name} className="flex items-center gap-2 text-xs">
                  <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-500 truncate">{item.name}</span>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-300 ml-auto">{user?.currency || "₹"}{item.value.toFixed(0)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Daily Spending & Trends - lg:span-8 */}
        <div className="lg:col-span-8 p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div>
              <h3 className="font-sans font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                Financial Outflow & Inflow Timeline
              </h3>
              <p className="text-[10px] text-slate-400">Daily comparative flow metrics over the past 7 days</p>
            </div>
          </div>

          <div className="flex-1 min-h-[220px]">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={dailyChartData}>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: "12px" }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                <Bar name="Outflow (Spent)" dataKey="spent" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                <Bar name="Inflow (Earned)" dataKey="earned" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Line Chart Spark of Spending Trends */}
          {lineTrendData.length > 0 && (
            <div className="border-t border-slate-100 dark:border-slate-800 mt-5 pt-5">
              <h4 className="text-xs font-sans font-bold uppercase tracking-wider text-slate-400 mb-2">Spending Pace Trends</h4>
              <ResponsiveContainer width="100%" height={90}>
                <LineChart data={lineTrendData}>
                  <Tooltip contentStyle={{ borderRadius: "12px" }} />
                  <Line type="monotone" dataKey="Spent Amount" stroke="#0d9488" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Grid Row 3: Quick Tools & Budget Boundary Warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent logs - lg:span-8 */}
        <div className="lg:col-span-8 p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div>
              <h3 className="font-sans font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                Recent Ledger Logs
              </h3>
              <p className="text-[10px] text-slate-400">The latest outlays and inflows logged</p>
            </div>
            <Link
              to="/history"
              className="text-xs font-semibold text-teal-600 hover:text-teal-500 dark:text-teal-400 flex items-center gap-1.5 hover:underline"
            >
              Examine Full Log <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex-1 space-y-3.5">
            {recentTransactions.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400">
                No entries logged. Use the top Quick Action buttons to log your first outflow or income!
              </div>
            ) : (
              recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                      tx.type === "income" 
                        ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600" 
                        : "bg-rose-100 dark:bg-rose-950/40 text-rose-500"
                    }`}>
                      {tx.type === "income" ? <TrendingUp className="h-4.5 w-4.5" /> : <TrendingDown className="h-4.5 w-4.5" />}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-sans font-bold text-xs sm:text-sm truncate text-slate-900 dark:text-white">
                        {tx.description}
                      </h4>
                      <p className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <span className="font-mono bg-slate-200/50 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[9px] font-bold text-slate-500">
                          {tx.category}
                        </span>
                        <span>•</span>
                        <span>{tx.date}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`font-mono font-bold text-xs sm:text-sm ${
                      tx.type === "income" ? "text-emerald-600" : "text-rose-500"
                    }`}>
                      {tx.type === "income" ? "+" : "-"}{user?.currency || "₹"}{tx.amount.toFixed(2)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick actions & Budget Warnings Card - lg:span-4 */}
        <div className="lg:col-span-4 space-y-4">
          {/* Budget Limit warning container */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-sans font-bold text-sm uppercase tracking-wider text-slate-900 dark:text-white">
              Boundary Progress
            </h3>

            <div className="space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Outlays Spent</span>
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  {user?.currency || "₹"}{totalExpenses.toFixed(0)} of {user?.currency || "₹"}{monthlyBudget.toFixed(0)}
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    percentUsed >= 100 ? "bg-rose-500 animate-pulse" : percentUsed >= 85 ? "bg-amber-500" : "bg-teal-600"
                  }`}
                  style={{ width: `${Math.min(percentUsed, 100)}%` }}
                />
              </div>

              {/* Status context advice */}
              {percentUsed >= 100 ? (
                <div className="p-3 bg-rose-500/10 border border-rose-500/10 text-rose-500 rounded-xl flex gap-2 text-xs">
                  <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                  <p className="leading-tight">
                    <strong>Critical limit reached!</strong> You have completely exhausted your set monthly budget boundary. Use our Gemini chat for immediate assistance on reducing outflows.
                  </p>
                </div>
              ) : percentUsed >= 85 ? (
                <div className="p-3 bg-amber-500/10 border border-amber-500/10 text-amber-500 rounded-xl flex gap-2 text-xs">
                  <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                  <p className="leading-tight">
                    <strong>Approaching boundary warning!</strong> You have spent {(percentUsed).toFixed(0)}% of your monthly goal. Consider cutting non-essential shopping or food outlays.
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-teal-500/10 border border-teal-500/10 text-teal-600 rounded-xl flex gap-2 text-xs">
                  <Sparkles className="h-4.5 w-4.5 shrink-0 mt-0.5 text-teal-600 dark:text-teal-400" />
                  <p className="leading-tight text-teal-700 dark:text-teal-400">
                    <strong>Budget is healthy!</strong> You still have {user?.currency || "₹"}{(monthlyBudget - totalExpenses).toFixed(0)} left of your target limit. Great financial discipline!
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Quick actions box */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl shadow-sm">
            <h3 className="font-sans font-bold text-sm uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Quick Ledger Tools
            </h3>
            <div className="grid grid-cols-2 gap-3.5">
              <Link
                to="/add-expense"
                className="p-4 bg-teal-50/50 hover:bg-teal-100/60 dark:bg-slate-950 dark:hover:bg-slate-850 border border-teal-100/40 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center gap-1.5 transition-all text-teal-700 dark:text-teal-400 group"
              >
                <PlusCircle className="h-5 w-5 group-hover:scale-105 transition-transform" />
                <span className="text-xs font-semibold">Log Outflow</span>
              </Link>
              <Link
                to="/income"
                className="p-4 bg-emerald-50/50 hover:bg-emerald-100/60 dark:bg-slate-950 dark:hover:bg-slate-850 border border-emerald-100/40 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center gap-1.5 transition-all text-emerald-700 dark:text-emerald-400 group"
              >
                <Wallet className="h-5 w-5 group-hover:scale-105 transition-transform" />
                <span className="text-xs font-semibold">Log Income</span>
              </Link>
              <Link
                to="/history"
                className="p-4 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 border border-slate-200/30 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center gap-1.5 transition-all text-slate-600 dark:text-slate-300 group"
              >
                <History className="h-5 w-5 group-hover:scale-105 transition-transform" />
                <span className="text-xs font-semibold">Log History</span>
              </Link>
              <Link
                to="/profile"
                className="p-4 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 border border-slate-200/30 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center gap-1.5 transition-all text-slate-600 dark:text-slate-300 group"
              >
                <HelpCircle className="h-5 w-5 group-hover:scale-105 transition-transform" />
                <span className="text-xs font-semibold">My Profile</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

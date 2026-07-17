import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useFinancials } from "../context/FinancialContext";
import { CategoryType } from "../types";
import {
  Search,
  Filter,
  ArrowUpDown,
  Edit2,
  Trash2,
  Tag,
  Calendar,
  CreditCard,
  DollarSign,
  PlusCircle,
  Eye,
  SlidersHorizontal,
  ChevronDown,
  XCircle,
  TrendingDown,
  Download
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const ExpenseHistoryPage: React.FC = () => {
  const { expenses, deleteExpense, user } = useFinancials();

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  
  // Sorting state
  const [sortBy, setSortBy] = useState<"date" | "amount" | "description" | "category">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Advanced toggles
  const [showAdvanced, setShowAdvanced] = useState(false);

  const categories: string[] = [
    "All",
    "Food",
    "Shopping",
    "Travel",
    "Bills",
    "Entertainment",
    "Health",
    "Education",
    "Investments",
    "Others"
  ];

  // 1. Filter Logic
  const filteredExpenses = useMemo(() => {
    return expenses.filter((exp) => {
      // Search matches description or payment method
      const matchesSearch =
        exp.description.toLowerCase().includes(search.toLowerCase()) ||
        exp.paymentMethod.toLowerCase().includes(search.toLowerCase());

      // Category match
      const matchesCategory = selectedCategory === "All" || exp.category === selectedCategory;

      // Date range match
      const matchesStart = !startDate || exp.date >= startDate;
      const matchesEnd = !endDate || exp.date <= endDate;

      return matchesSearch && matchesCategory && matchesStart && matchesEnd;
    });
  }, [expenses, search, selectedCategory, startDate, endDate]);

  // 2. Sort Logic
  const sortedExpenses = useMemo(() => {
    return [...filteredExpenses].sort((a, b) => {
      let comparison = 0;
      if (sortBy === "date") {
        comparison = a.date.localeCompare(b.date);
      } else if (sortBy === "amount") {
        comparison = a.amount - b.amount;
      } else if (sortBy === "description") {
        comparison = a.description.localeCompare(b.description);
      } else if (sortBy === "category") {
        comparison = a.category.localeCompare(b.category);
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });
  }, [filteredExpenses, sortBy, sortOrder]);

  const toggleSort = (type: "date" | "amount" | "description" | "category") => {
    if (sortBy === type) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(type);
      setSortOrder("desc");
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    setStartDate("");
    setEndDate("");
  };

  const handleExportCSV = () => {
    if (sortedExpenses.length === 0) return;
    const headers = ["Date", "Description", "Category", "Amount", "Payment Method"];
    const rows = sortedExpenses.map(exp => [
      exp.date,
      `"${exp.description.replace(/"/g, '""')}"`,
      exp.category,
      exp.amount.toFixed(2),
      exp.paymentMethod
    ]);
    const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `smart_ledger_expenses_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl sm:text-2xl font-sans font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingDown className="h-6 w-6 text-rose-500" />
            Consolidated Outlay Logs
          </h2>
          <p className="text-xs text-slate-400">Search, filter, sort, and manage your historic outlays.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            disabled={sortedExpenses.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <Link
            to="/add-expense"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-md transition-all shrink-0"
          >
            <PlusCircle className="h-4 w-4" />
            Log New Expense
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Main Search input */}
          <div className="flex-1 relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="h-4.5 w-4.5" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search expenses by description or payment method..."
              className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all"
            />
          </div>

          {/* Category Dropdown */}
          <div className="w-full md:w-48 relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Tag className="h-4.5 w-4.5" />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="block w-full pl-10 pr-8 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all cursor-pointer appearance-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All" ? "All Categories" : cat}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
              <ChevronDown className="h-4 w-4" />
            </div>
          </div>

          {/* Advanced toggle button */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`px-4 py-2.5 border rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
              showAdvanced
                ? "bg-teal-50 dark:bg-teal-950/40 border-teal-200/50 text-teal-600 dark:text-teal-400"
                : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter Dates
          </button>
        </div>

        {/* Advanced Filters Drawer (Date ranges) */}
        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-slate-100 dark:border-slate-800 pt-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Start Date */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Start Date</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Calendar className="h-4.5 w-4.5" />
                    </div>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all cursor-pointer font-mono"
                    />
                  </div>
                </div>

                {/* End Date */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">End Date</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Calendar className="h-4.5 w-4.5" />
                    </div>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all cursor-pointer font-mono"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reset Active Filters Pill */}
        {(search || selectedCategory !== "All" || startDate || endDate) && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400">
              Filtered down to <strong className="text-slate-700 dark:text-slate-200">{filteredExpenses.length}</strong> of {expenses.length} logs
            </span>
            <button
              onClick={handleClearFilters}
              className="text-xs font-bold text-rose-500 hover:text-rose-600 flex items-center gap-1.5 hover:underline"
            >
              <XCircle className="h-4 w-4" /> Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Main logs display - desktop table & mobile card stack */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        {sortedExpenses.length === 0 ? (
          <div className="text-center py-20 p-6 space-y-3">
            <Trash2 className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto" />
            <h3 className="font-sans font-bold text-base text-slate-700 dark:text-slate-300">No Logs Matching Search</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Try adjusting your date boundaries, altering search strings, or log a completely new outlay.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/35">
                    <th
                      onClick={() => toggleSort("description")}
                      className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider"
                    >
                      Description
                    </th>
                    <th
                      onClick={() => toggleSort("category")}
                      className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider"
                    >
                      Category
                    </th>
                    <th
                      onClick={() => toggleSort("date")}
                      className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-800 dark:hover:text-white"
                    >
                      <span className="flex items-center gap-1">
                        Date
                        <ArrowUpDown className="h-3 w-3" />
                      </span>
                    </th>
                    <th
                      onClick={() => toggleSort("amount")}
                      className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-800 dark:hover:text-white"
                    >
                      <span className="flex items-center gap-1">
                        Amount
                        <ArrowUpDown className="h-3 w-3" />
                      </span>
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Method</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {sortedExpenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-950/20 transition-colors">
                      <td className="px-6 py-4.5">
                        <span className="font-sans font-semibold text-sm text-slate-900 dark:text-white">
                          {exp.description}
                        </span>
                      </td>
                      <td className="px-6 py-4.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500">
                          {exp.category}
                        </span>
                      </td>
                      <td className="px-6 py-4.5">
                        <span className="font-mono text-xs text-slate-500">{exp.date}</span>
                      </td>
                      <td className="px-6 py-4.5">
                        <span className="font-mono font-bold text-sm text-rose-500">
                          -{user?.currency || "₹"}{exp.amount.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4.5">
                        <span className="text-xs text-slate-500">{exp.paymentMethod}</span>
                      </td>
                      <td className="px-6 py-4.5 text-right space-x-2">
                        <Link
                          to={`/edit-expense/${exp.id}`}
                          className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={async () => {
                            if (confirm("Are you sure you want to delete this outlay transaction?")) {
                              try {
                                await deleteExpense(exp.id);
                              } catch (err: any) {
                                console.error("Error deleting expense:", err);
                                alert("Failed to delete outlay: " + (err.message || JSON.stringify(err)));
                              }
                            }
                          }}
                          className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Layout */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800/80">
              {sortedExpenses.map((exp) => (
                <div key={exp.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-sans font-bold text-sm text-slate-900 dark:text-white">{exp.description}</h4>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500">
                          {exp.category}
                        </span>
                        <span className="text-[10px] text-slate-400">•</span>
                        <span className="font-mono text-[10px] text-slate-400">{exp.date}</span>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-sm text-rose-500 shrink-0">
                      -{user?.currency || "₹"}{exp.amount.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-100/50 dark:border-slate-800/50">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <CreditCard className="h-3 w-3" /> {exp.paymentMethod}
                    </span>
                    <div className="space-x-1">
                      <Link
                        to={`/edit-expense/${exp.id}`}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950/20 rounded"
                      >
                        <Edit2 className="h-3.5 w-3.5" /> Edit
                      </Link>
                      <button
                        onClick={async () => {
                          if (confirm("Are you sure you want to delete this outlay transaction?")) {
                            try {
                              await deleteExpense(exp.id);
                            } catch (err: any) {
                              console.error("Error deleting mobile expense:", err);
                              alert("Failed to delete outlay: " + (err.message || JSON.stringify(err)));
                            }
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-rose-500 hover:bg-rose-50 rounded"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

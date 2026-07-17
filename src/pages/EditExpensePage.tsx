import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFinancials } from "../context/FinancialContext";
import { CategoryType } from "../types";
import { ArrowLeft, Edit2, CheckCircle2, AlertCircle, Calendar, Tag, CreditCard, AlignLeft, DollarSign } from "lucide-react";
import { motion } from "motion/react";

export const EditExpensePage: React.FC = () => {
  const { expenses, editExpense, user } = useFinancials();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<CategoryType>("Food");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories: CategoryType[] = [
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

  const paymentMethods = ["Credit Card", "Debit Card", "UPI", "Cash", "Bank Transfer"];

  // Populate data
  useEffect(() => {
    if (!id) return;
    const item = expenses.find((exp) => exp.id === id);
    if (item) {
      setAmount(item.amount.toString());
      setCategory(item.category);
      setDate(item.date);
      setDescription(item.description);
      setPaymentMethod(item.paymentMethod);
    } else {
      setError("Outlay transaction log not found.");
    }
  }, [id, expenses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError("");
    setSuccess("");

    if (!id) return;

    if (!amount.trim() || !description.trim() || !date.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Please enter a valid numeric outlay amount (greater than zero).");
      return;
    }

    try {
      setIsSubmitting(true);
      await editExpense(id, {
        amount: parsedAmount,
        category,
        date,
        description,
        paymentMethod
      });

      setSuccess("Outlay modified successfully! Navigating to History...");
      setTimeout(() => {
        navigate("/history");
      }, 1200);
    } catch (err: any) {
      console.error("Supabase Edit Expense Error Details:", err);
      setError(err.message || JSON.stringify(err) || "Failed to update outlay log.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-10">
      {/* Back button header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 font-bold">Edit Transactions</span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-xl space-y-6"
      >
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <h2 className="text-xl font-sans font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Edit2 className="h-5 w-5 text-teal-600" />
            Edit Outlay Details
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Modify any existing fields below to recalculate metrics and system predictions.
          </p>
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

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Amount field */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Outlay Amount ({user?.currency || "₹"}) <span className="text-rose-500">*</span></label>
            <div className="mt-1.5 relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-bold text-sm">
                {user?.currency || "₹"}
              </div>
              <input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="250"
                className="block w-full pl-10 pr-3 py-3 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all font-mono font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Category Select */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Category <span className="text-rose-500">*</span></label>
              <div className="mt-1.5 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Tag className="h-4.5 w-4.5" />
                </div>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategoryType)}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all cursor-pointer font-sans"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date Picker */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Transaction Date <span className="text-rose-500">*</span></label>
              <div className="mt-1.5 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Calendar className="h-4.5 w-4.5" />
                </div>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all cursor-pointer font-mono"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Payment Method Select */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Payment Channel</label>
              <div className="mt-1.5 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <CreditCard className="h-4.5 w-4.5" />
                </div>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all cursor-pointer"
                >
                  {paymentMethods.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Outlay Description */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Description <span className="text-rose-500">*</span></label>
              <div className="mt-1.5 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <AlignLeft className="h-4.5 w-4.5" />
                </div>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., Dinner at Olive Garden"
                  className="block w-full pl-10 pr-3 py-3 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => navigate(-1)}
              className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 font-bold rounded-xl transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-lg shadow-teal-500/10 hover:shadow-teal-500/20 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Save Modifications"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

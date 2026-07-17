import React, { useState, useEffect } from "react";
import { useFinancials } from "../context/FinancialContext";
import { User, Mail, Briefcase, DollarSign, CheckCircle2, AlertCircle, Camera, Shield, Award, Calendar } from "lucide-react";
import { motion } from "motion/react";

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, expenses, incomes } = useFinancials();

  // Form states
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [occupation, setOccupation] = useState(user?.occupation ?? "");
  const [currency, setCurrency] = useState(user?.currency ?? "₹");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  // Sync state with async loaded user profile
  useEffect(() => {
    if (user) {
      setName(user.name ?? "");
      setEmail(user.email ?? "");
      setOccupation(user.occupation ?? "");
      setCurrency(user.currency ?? "₹");
    }
  }, [user]);

  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
  const totalEarned = incomes.reduce((sum, item) => sum + item.amount, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || !email.trim()) {
      setError("Name and Email are required properties.");
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        email: email.trim(),
        occupation: occupation.trim(),
        currency
      });
      setSuccess("Profile metrics successfully updated!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to save profile changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setError("Please select an image smaller than 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      try {
        await updateProfile({ avatarUrl: base64String });
        setSuccess("Profile picture uploaded successfully!");
        setTimeout(() => setSuccess(""), 3000);
      } catch (err: any) {
        setError(err.message || "Failed to upload avatar.");
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Welcome Banner */}
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-sans font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <User className="h-6 w-6 text-teal-600" />
          My Profile Card
        </h2>
        <p className="text-xs text-slate-400">View and customize your credentials, avatar, and core occupations.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Avatar Details Card - lg:span-4 */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col items-center text-center space-y-4">
          <div className="relative">
            <img
              src={user?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"}
              alt={user?.name}
              className="h-28 w-28 rounded-full object-cover ring-4 ring-teal-500/10 shadow-lg"
              referrerPolicy="no-referrer"
            />
            <label
              htmlFor="avatarInput"
              className="absolute bottom-0 right-0 p-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-full border-2 border-white dark:border-slate-900 shadow cursor-pointer transition-colors flex items-center justify-center"
            >
              <Camera className="h-4 w-4" />
            </label>
            <input
              type="file"
              id="avatarInput"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>

          <div>
            <h3 className="font-sans font-extrabold text-lg text-slate-900 dark:text-white leading-tight">
              {user?.name}
            </h3>
            <p className="text-xs text-slate-400 mt-1">{user?.occupation || "Senior UX Designer"}</p>
          </div>

          <div className="flex gap-1.5">
            <span className="text-[10px] uppercase font-mono font-bold bg-teal-50 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-900/30 text-teal-700 dark:text-teal-400 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Award className="h-3 w-3" /> Pro Member
            </span>
            <span className="text-[10px] uppercase font-mono font-bold bg-slate-100 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700 text-slate-600 dark:text-slate-400 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Shield className="h-3 w-3" /> Verified Ledger
            </span>
          </div>

          {/* Quick Stats Grid */}
          <div className="w-full grid grid-cols-2 gap-3.5 pt-4 border-t border-slate-100 dark:border-slate-850">
            <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200/30 dark:border-slate-850 rounded-2xl">
              <div className="text-[10px] uppercase font-mono text-slate-400">Total Spent</div>
              <div className="font-bold text-sm font-mono text-rose-500 mt-1">
                {user?.currency || "₹"}{totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200/30 dark:border-slate-850 rounded-2xl">
              <div className="text-[10px] uppercase font-mono text-slate-400">Total Inflow</div>
              <div className="font-bold text-sm font-mono text-emerald-600 mt-1">
                {user?.currency || "₹"}{totalEarned.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form Details - lg:span-8 */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-sans font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">
              Profile Metadata Configuration
            </h3>
            <p className="text-[10px] text-slate-400">Configure public naming, email addresses, and preferred currency formats.</p>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="h-4.5 w-4.5" />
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

              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="h-4.5 w-4.5" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex.morgan@finance.io"
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Occupation */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Occupation</label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Briefcase className="h-4.5 w-4.5" />
                  </div>
                  <input
                    type="text"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    placeholder="e.g., Lead Developer"
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Preferred Currency */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Currency Format Symbol</label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <DollarSign className="h-4.5 w-4.5" />
                  </div>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-teal-500/50 outline-none transition-all cursor-pointer"
                  >
                    <option value="$">USD ($)</option>
                    <option value="€">EUR (€)</option>
                    <option value="£">GBP (£)</option>
                    <option value="¥">JPY (¥)</option>
                    <option value="₹">INR (₹)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-lg shadow-teal-500/10 hover:shadow-teal-500/20 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? "Saving Changes..." : "Save Modifications"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

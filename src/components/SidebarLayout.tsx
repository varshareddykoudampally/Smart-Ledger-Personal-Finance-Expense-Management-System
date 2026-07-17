import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useFinancials } from "../context/FinancialContext";
import {
  LayoutDashboard,
  Receipt,
  PlusCircle,
  History,
  Wallet,
  User,
  Settings,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Bell,
  TrendingUp,
  TrendingDown,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SidebarLayoutProps {
  children: React.ReactNode;
}

export const SidebarLayout: React.FC<SidebarLayoutProps> = ({ children }) => {
  const { user, theme, toggleTheme, logout, expenses, incomes } = useFinancials();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Expense History", href: "/history", icon: History },
    { name: "Income Management", href: "/income", icon: Wallet },
    { name: "Profile", href: "/profile", icon: User },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Quick calculations for budget status notifications
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const monthlyBudget = user?.monthlyBudget ?? 1000;
  const budgetRatio = totalExpenses / monthlyBudget;
  const budgetWarning = budgetRatio >= 0.85;

  const notifications = [];
  if (budgetRatio >= 1) {
    notifications.push({
      id: "notif-budget-exceeded",
      type: "error",
      message: `Critial Alert: You have exceeded your monthly budget of $${monthlyBudget}! Total spent: $${totalExpenses.toFixed(2)}.`,
    });
  } else if (budgetRatio >= 0.85) {
    notifications.push({
      id: "notif-budget-warn",
      type: "warning",
      message: `Budget Warning: You've used ${(budgetRatio * 100).toFixed(0)}% of your monthly budget of $${monthlyBudget}!`,
    });
  }
  if (expenses.length > 0) {
    const latestExp = expenses[0];
    notifications.push({
      id: "notif-recent-exp",
      type: "info",
      message: `Transaction Logged: $${latestExp.amount.toFixed(2)} for '${latestExp.description}' in ${latestExp.category}.`,
    });
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex transition-colors duration-300">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0 sticky top-0 h-screen">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-lg shadow-teal-500/20">
            <Receipt className="h-5 w-5" />
          </div>
          <div>
            <span className="font-sans font-bold text-lg tracking-tight bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
              Smart Ledger
            </span>
            <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              v2.5 Professional
            </div>
          </div>
        </div>

        {/* User Card */}
        {user && (
          <div className="p-4 mx-4 my-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <img
              src={user.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
              alt="User profile"
              className="h-10 w-10 rounded-full object-cover ring-2 ring-teal-500/10"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0 flex-1">
              <h4 className="font-sans font-semibold text-sm truncate">{user.name}</h4>
              <p className="text-xs text-slate-400 truncate">{user.occupation || "Financial Pioneer"}</p>
            </div>
          </div>
        )}

        {/* Desktop Nav Links */}
        <nav className="flex-1 px-4 space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 shadow-sm border-l-4 border-teal-600"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-teal-600 dark:text-teal-400" : "text-slate-400"}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer Controls */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <button
            onClick={toggleTheme}
            className="flex w-full items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <span className="flex items-center gap-3">
              {theme === "dark" ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-indigo-500" />}
              Theme Mode
            </span>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
              {theme}
            </span>
          </button>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen pb-16 lg:pb-0">
        {/* Top Header */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 h-16 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-40">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-sans font-bold text-lg bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
              Smart Ledger
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400 dark:text-slate-500">
              System Time:
            </span>
            <span className="text-xs font-mono px-2 py-1 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-md text-slate-500 dark:text-slate-400">
              2026-07-17 UTC
            </span>
          </div>

          {/* Quick Actions & Profile Area */}
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/add-expense"
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-medium text-xs sm:text-sm rounded-xl shadow-md shadow-teal-500/10 hover:shadow-lg transition-all"
            >
              <PlusCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Add Expense</span>
            </Link>

            {/* Notification Badge */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative ${
                  budgetWarning ? "text-amber-500" : ""
                }`}
              >
                <Bell className="h-5 w-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                )}
              </button>

              {/* Notification Dropdown */}
              <AnimatePresence>
                {showNotifications && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 py-3 p-4"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 mb-2">
                        <span className="font-sans font-bold text-sm text-slate-900 dark:text-white">Live Updates</span>
                        <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full text-slate-500">
                          {notifications.length} alerts
                        </span>
                      </div>
                      <div className="space-y-2.5 max-h-72 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="text-center py-4 text-xs text-slate-400">
                            No immediate warnings. Your budget is healthy!
                          </div>
                        ) : (
                          notifications.map((notif, index) => (
                            <div
                              key={notif.id}
                              className={`p-3 rounded-xl border flex gap-2.5 text-xs ${
                                notif.type === "error"
                                  ? "bg-rose-50/50 dark:bg-rose-950/20 border-rose-200/50 dark:border-rose-900/30 text-rose-700 dark:text-rose-300"
                                  : notif.type === "warning"
                                  ? "bg-amber-50/50 dark:bg-amber-950/20 border-amber-200/50 dark:border-amber-900/30 text-amber-700 dark:text-amber-300"
                                  : "bg-teal-50/50 dark:bg-teal-950/20 border-teal-200/50 dark:border-teal-900/30 text-teal-700 dark:text-teal-300"
                              }`}
                            >
                              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                              <p className="leading-normal">{notif.message}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Micro User Avatar Link */}
            {user && (
              <Link to="/profile" className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-8 w-8 rounded-full object-cover ring-2 ring-teal-500/10 hover:scale-105 transition-transform"
                  referrerPolicy="no-referrer"
                />
              </Link>
            )}
          </div>
        </header>

        {/* Content Panel Area */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto overflow-x-hidden">
          {children}
        </main>
      </div>

      {/* Drawer Overlay for Mobile */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black z-50 lg:hidden"
            />

            {/* Sidebar drawer */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 bottom-0 left-0 w-72 bg-white dark:bg-slate-900 z-50 p-6 flex flex-col border-r border-slate-200 dark:border-slate-800 lg:hidden shadow-2xl"
            >
              <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-teal-600 flex items-center justify-center text-white">
                    <Receipt className="h-4 w-4" />
                  </div>
                  <span className="font-sans font-bold text-base bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                    Smart Ledger
                  </span>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Mobile Profile Card */}
              {user && (
                <div className="py-4 flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 mb-4">
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-9 w-9 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="font-sans font-bold text-sm text-slate-900 dark:text-white leading-tight">{user.name}</h4>
                    <p className="text-[11px] text-slate-400">{user.email}</p>
                  </div>
                </div>
              )}

              {/* Nav */}
              <nav className="flex-1 space-y-1.5 overflow-y-auto">
                {navigation.map((item) => {
                  const isActive = location.pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? "bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400"
                          : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5 shrink-0" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>

              {/* Footer */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <button
                  onClick={() => {
                    toggleTheme();
                    setMobileOpen(false);
                  }}
                  className="flex w-full items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50"
                >
                  <span className="flex items-center gap-3">
                    {theme === "dark" ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-indigo-500" />}
                    Theme Mode
                  </span>
                  <span className="text-xs text-slate-400">{theme}</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Floating navigation on mobile/tablet */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-around px-4 z-40 shadow-lg">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              to={item.href}
              className={`flex flex-col items-center justify-center p-1.5 transition-all rounded-lg ${
                isActive ? "text-teal-600 dark:text-teal-400 scale-105 font-semibold" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] mt-0.5 tracking-tight">{item.name.split(" ")[0]}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

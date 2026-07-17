import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { FinancialProvider, useFinancials } from "./context/FinancialContext";
import { SidebarLayout } from "./components/SidebarLayout";
import { FinanceBot } from "./components/FinanceBot";

// Pages
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { SignUpPage } from "./pages/SignUpPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { DashboardPage } from "./pages/DashboardPage";
import { AddExpensePage } from "./pages/AddExpensePage";
import { EditExpensePage } from "./pages/EditExpensePage";
import { ExpenseHistoryPage } from "./pages/ExpenseHistoryPage";
import { IncomePage } from "./pages/IncomePage";
import { ProfilePage } from "./pages/ProfilePage";
import { SettingsPage } from "./pages/SettingsPage";

// Route wrapper for authenticated users
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoggedIn, loading } = useFinancials();
  const cachedUser = localStorage.getItem("smart_expense_active_user");

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
        <p className="mt-4 text-sm font-sans font-medium text-slate-500 dark:text-slate-400 animate-pulse">
          Synchronizing secure ledger database...
        </p>
      </div>
    );
  }

  // If no cached or state-based active user session, redirect to Login
  if (!isLoggedIn && !cachedUser) {
    return <Navigate to="/login" replace />;
  }

  return (
    <SidebarLayout>
      {children}
      {/* Financial Assistant Chatbot available globally on all ledger views */}
      <FinanceBot />
    </SidebarLayout>
  );
};

export default function App() {
  return (
    <FinancialProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Protected personal ledger routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/add-expense"
            element={
              <ProtectedRoute>
                <AddExpensePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit-expense/:id"
            element={
              <ProtectedRoute>
                <EditExpensePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <ExpenseHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/income"
            element={
              <ProtectedRoute>
                <IncomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback routing */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </FinancialProvider>
  );
}

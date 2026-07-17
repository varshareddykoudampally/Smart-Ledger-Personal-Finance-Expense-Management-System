import { Expense, Income, UserProfile, CategoryType } from "../types";

const KEY_USER = "smart_expense_user";
const KEY_EXPENSES = "smart_expense_expenses";
const KEY_INCOMES = "smart_expense_incomes";
const KEY_THEME = "smart_expense_theme";
const KEY_USERS_DB = "smart_expense_users_db";

const DEFAULT_USER: UserProfile = {
  id: "user-1",
  name: "Alex Morgan",
  email: "alex.morgan@finance.io",
  monthlyBudget: 2500,
  currency: "$",
  avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
  occupation: "Senior UX Designer"
};

const DEFAULT_EXPENSES: Expense[] = [
  {
    id: "exp-1",
    amount: 120.50,
    category: "Food",
    date: "2026-07-15",
    description: "Weekly Grocery Shopping at Whole Foods",
    paymentMethod: "Credit Card"
  },
  {
    id: "exp-2",
    amount: 85.00,
    category: "Bills",
    date: "2026-07-12",
    description: "Electricity & Gas Bill",
    paymentMethod: "Debit Card"
  },
  {
    id: "exp-3",
    amount: 45.00,
    category: "Travel",
    date: "2026-07-14",
    description: "Uber ride to airport",
    paymentMethod: "UPI"
  },
  {
    id: "exp-4",
    amount: 15.99,
    category: "Entertainment",
    date: "2026-07-10",
    description: "Netflix Monthly Subscription",
    paymentMethod: "Credit Card"
  },
  {
    id: "exp-5",
    amount: 210.00,
    category: "Shopping",
    date: "2026-07-08",
    description: "Summer Wardrobe essentials",
    paymentMethod: "Credit Card"
  },
  {
    id: "exp-6",
    amount: 75.00,
    category: "Health",
    date: "2026-07-05",
    description: "Pharmacy prescription & vitamins",
    paymentMethod: "Cash"
  },
  {
    id: "exp-7",
    amount: 500.00,
    category: "Investments",
    date: "2026-07-01",
    description: "Monthly Index Fund Contribution",
    paymentMethod: "Bank Transfer"
  },
  {
    id: "exp-8",
    amount: 95.00,
    category: "Education",
    date: "2026-06-25",
    description: "UX Design course textbook",
    paymentMethod: "Credit Card"
  },
  {
    id: "exp-9",
    amount: 32.40,
    category: "Food",
    date: "2026-06-28",
    description: "Dinner with friends",
    paymentMethod: "UPI"
  },
  {
    id: "exp-10",
    amount: 60.00,
    category: "Travel",
    date: "2026-06-20",
    description: "Gasoline refill",
    paymentMethod: "Debit Card"
  },
  {
    id: "exp-11",
    amount: 150.00,
    category: "Bills",
    date: "2026-06-15",
    description: "High-speed Internet package",
    paymentMethod: "Credit Card"
  }
];

const DEFAULT_INCOMES: Income[] = [
  {
    id: "inc-1",
    amount: 4500.00,
    source: "Monthly Salary",
    date: "2026-07-01",
    description: "TechCorp payroll deposit"
  },
  {
    id: "inc-2",
    amount: 350.00,
    source: "Freelance",
    date: "2026-07-10",
    description: "UI Redesign consultation work"
  },
  {
    id: "inc-3",
    amount: 4500.00,
    source: "Monthly Salary",
    date: "2026-06-01",
    description: "TechCorp payroll deposit"
  },
  {
    id: "inc-4",
    amount: 200.00,
    source: "Investments Dividend",
    date: "2026-06-18",
    description: "Quarterly stock dividend payouts"
  }
];

export const getStoredUser = (): UserProfile => {
  const data = localStorage.getItem(KEY_USER);
  if (!data) {
    localStorage.setItem(KEY_USER, JSON.stringify(DEFAULT_USER));
    return DEFAULT_USER;
  }
  return JSON.parse(data);
};

export const setStoredUser = (user: UserProfile) => {
  localStorage.setItem(KEY_USER, JSON.stringify(user));
};

export const getStoredExpenses = (): Expense[] => {
  const data = localStorage.getItem(KEY_EXPENSES);
  if (!data) {
    localStorage.setItem(KEY_EXPENSES, JSON.stringify(DEFAULT_EXPENSES));
    return DEFAULT_EXPENSES;
  }
  return JSON.parse(data);
};

export const setStoredExpenses = (expenses: Expense[]) => {
  localStorage.setItem(KEY_EXPENSES, JSON.stringify(expenses));
};

export const getStoredIncomes = (): Income[] => {
  const data = localStorage.getItem(KEY_INCOMES);
  if (!data) {
    localStorage.setItem(KEY_INCOMES, JSON.stringify(DEFAULT_INCOMES));
    return DEFAULT_INCOMES;
  }
  return JSON.parse(data);
};

export const setStoredIncomes = (incomes: Income[]) => {
  localStorage.setItem(KEY_INCOMES, JSON.stringify(incomes));
};

export const getStoredTheme = (): "light" | "dark" => {
  const data = localStorage.getItem(KEY_THEME);
  return (data as "light" | "dark") || "light";
};

export const setStoredTheme = (theme: "light" | "dark") => {
  localStorage.setItem(KEY_THEME, theme);
};

// Simple User Credentials Database for Login/Register mockup
export const getUsersDB = () => {
  const data = localStorage.getItem(KEY_USERS_DB);
  if (!data) {
    const initialUsers = [
      { email: "alex.morgan@finance.io", password: "password123", name: "Alex Morgan" }
    ];
    localStorage.setItem(KEY_USERS_DB, JSON.stringify(initialUsers));
    return initialUsers;
  }
  return JSON.parse(data);
};

export const registerUserInDB = (user: { email: string; password?: string; name: string }) => {
  const db = getUsersDB();
  if (db.some((u: any) => u.email.toLowerCase() === user.email.toLowerCase())) {
    return false; // Already exists
  }
  db.push({ email: user.email, password: user.password || "password123", name: user.name });
  localStorage.setItem(KEY_USERS_DB, JSON.stringify(db));
  return true;
};

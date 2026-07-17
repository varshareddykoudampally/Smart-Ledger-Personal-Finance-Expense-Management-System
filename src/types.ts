export type CategoryType = 
  | "Food"
  | "Shopping"
  | "Travel"
  | "Bills"
  | "Entertainment"
  | "Health"
  | "Education"
  | "Investments"
  | "Others";

export interface Expense {
  id: string;
  amount: number;
  category: CategoryType;
  date: string; // YYYY-MM-DD
  description: string;
  paymentMethod: string; // e.g., Cash, Credit Card, Debit Card, UPI
}

export interface Income {
  id: string;
  amount: number;
  source: string;
  date: string; // YYYY-MM-DD
  description: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  monthlyBudget: number;
  currency: string; // e.g., "$"
  avatarUrl?: string;
  occupation?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}

import React, { createContext, useContext, useState, useEffect } from "react";
import { Expense, Income, UserProfile, CategoryType } from "../types";
import { supabase } from "../supabase";
import { getStoredTheme, setStoredTheme } from "../utils/localStorageHelper";

interface FinancialContextType {
  user: UserProfile | null;
  expenses: Expense[];
  incomes: Income[];
  theme: "light" | "dark";
  isLoggedIn: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string, budget: number) => Promise<void>;
  logout: () => Promise<void>;
  toggleTheme: () => void;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  addExpense: (expense: Omit<Expense, "id">) => Promise<void>;
  editExpense: (id: string, expense: Omit<Expense, "id">) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  addIncome: (income: Omit<Income, "id">) => Promise<void>;
  deleteIncome: (id: string) => Promise<void>;
  triggerDataFetch: () => Promise<void>;
}

const FinancialContext = createContext<FinancialContextType | undefined>(undefined);

export const FinancialProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Helper to fetch user data
  const fetchAllData = async (userId: string) => {
    try {
      setLoading(true);
      
      // 1. Fetch Profile
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (profileError && profileError.code !== "PGRST116") {
        console.error("Profile fetch error:", profileError);
      }

      let userProfile: UserProfile | null = null;
      if (profileData) {
        userProfile = {
          id: profileData.id,
          name: profileData.full_name,
          email: profileData.email,
          monthlyBudget: Number(profileData.monthly_budget),
          currency: profileData.preferred_currency || "₹",
          avatarUrl: profileData.avatar_url || `https://images.unsplash.com/photo-1534528741775?auto=format&fit=crop&w=150&q=80`,
          occupation: profileData.occupation || "Financial Analyst"
        };
      } else {
        // If profile row doesn't exist, retrieve from auth metadata or create a default profile row
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser) {
          const { data: newProfile, error: insError } = await supabase
            .from("profiles")
            .insert([
              {
                id: authUser.id,
                full_name: authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "Financial Analyst",
                email: authUser.email || "",
                monthly_budget: 20000, // standard default
                preferred_currency: "₹",
                occupation: "Financial Analyst",
                avatar_url: `https://images.unsplash.com/photo-1534528741775?auto=format&fit=crop&w=150&q=80`
              }
            ])
            .select()
            .single();

          if (!insError && newProfile) {
            userProfile = {
              id: newProfile.id,
              name: newProfile.full_name,
              email: newProfile.email,
              monthlyBudget: Number(newProfile.monthly_budget),
              currency: newProfile.preferred_currency || "₹",
              avatarUrl: newProfile.avatar_url || `https://images.unsplash.com/photo-1534528741775?auto=format&fit=crop&w=150&q=80`,
              occupation: newProfile.occupation || "Financial Analyst"
            };
          }
        }
      }

      // 2. Fetch Expenses
      const { data: expData, error: expError } = await supabase
        .from("expenses")
        .select("*")
        .eq("user_id", userId)
        .order("expense_date", { ascending: false });

      if (expError) {
        console.error("Expenses fetch error:", expError);
      }

      const mappedExpenses: Expense[] = (expData || []).map((exp: any) => ({
        id: exp.id,
        amount: Number(exp.amount),
        category: exp.category,
        date: exp.expense_date,
        description: exp.description || exp.title || "",
        paymentMethod: exp.payment_method || "Cash"
      }));

      // 3. Fetch Income
      const { data: incData, error: incError } = await supabase
        .from("income")
        .select("*")
        .eq("user_id", userId)
        .order("income_date", { ascending: false });

      if (incError) {
        console.error("Income fetch error:", incError);
      }

      const mappedIncomes: Income[] = (incData || []).map((inc: any) => ({
        id: inc.id,
        amount: Number(inc.amount),
        source: inc.source,
        date: inc.income_date,
        description: inc.description || ""
      }));

      if (userProfile) {
        setUser(userProfile);
        localStorage.setItem("smart_expense_active_user", JSON.stringify(userProfile));
      }
      setExpenses(mappedExpenses);
      setIncomes(mappedIncomes);
      setIsLoggedIn(true);
    } catch (err) {
      console.error("Error loading data from Supabase:", err);
    } finally {
      setLoading(false);
    }
  };

  const triggerDataFetch = async () => {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser) {
      await fetchAllData(authUser.id);
    }
  };

  // Initialize state on load and subscribe to auth state changes
  useEffect(() => {
    let active = true;

    const initialize = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        if (active) {
          await fetchAllData(session.user.id);
        }
      } else {
        if (active) {
          setLoading(false);
        }
      }
    };

    initialize();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_IN" && session?.user) {
          if (active) {
            await fetchAllData(session.user.id);
          }
        } else if (event === "SIGNED_OUT") {
          if (active) {
            setUser(null);
            setExpenses([]);
            setIncomes([]);
            setIsLoggedIn(false);
            localStorage.removeItem("smart_expense_active_user");
          }
        }
      }
    );

    // Load theme
    const appTheme = getStoredTheme();
    setTheme(appTheme);

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Update theme class on HTML element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    setStoredTheme(theme);
  }, [theme]);

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signup = async (email: string, password: string, name: string, budget: number) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name
        }
      }
    });

    if (error) throw error;
    if (!data.user) throw new Error("Could not create user account.");

    // Insert public profile row
    const { error: profileError } = await supabase.from("profiles").insert([
      {
        id: data.user.id,
        full_name: name,
        email: email,
        occupation: "Financial Analyst",
        avatar_url: `https://images.unsplash.com/photo-${1534528741775 + Math.floor(Math.random() * 10000)}?auto=format&fit=crop&w=150&q=80`,
        monthly_budget: budget,
        preferred_currency: "₹" // hardcoded/default to INR Symbol as requested
      }
    ]);

    if (profileError) {
      console.error("Profile creation warning:", profileError.message);
    }
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const updateProfile = async (updated: Partial<UserProfile>) => {
    if (!user) return;

    const dbUpdates: any = {};
    if (updated.name !== undefined) dbUpdates.full_name = updated.name;
    if (updated.monthlyBudget !== undefined) dbUpdates.monthly_budget = updated.monthlyBudget;
    if (updated.currency !== undefined) dbUpdates.preferred_currency = updated.currency;
    if (updated.avatarUrl !== undefined) dbUpdates.avatar_url = updated.avatarUrl;
    if (updated.occupation !== undefined) dbUpdates.occupation = updated.occupation;

    const { error } = await supabase
      .from("profiles")
      .update(dbUpdates)
      .eq("id", user.id);

    if (error) throw error;

    // Reactively update local user state
    setUser((prev) => prev ? { ...prev, ...updated } : null);
    
    // Update local storage backup
    const backupUser = localStorage.getItem("smart_expense_active_user");
    if (backupUser) {
      const parsed = JSON.parse(backupUser);
      localStorage.setItem("smart_expense_active_user", JSON.stringify({ ...parsed, ...updated }));
    }
  };

  const addExpense = async (newExp: Omit<Expense, "id">) => {
    let userId: string | undefined;

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      userId = session.user.id;
    } else {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        userId = authUser.id;
      } else if (user) {
        userId = user.id;
      }
    }

    if (!userId) {
      throw new Error("Unauthenticated user context. Please sign in again.");
    }

    const { data, error } = await supabase
      .from("expenses")
      .insert([
        {
          user_id: userId,
          title: newExp.description,
          amount: newExp.amount,
          category: newExp.category,
          payment_method: newExp.paymentMethod,
          description: newExp.description,
          expense_date: newExp.date
        }
      ])
      .select();

    if (error) throw error;
    if (data && data[0]) {
      const fresh: Expense = {
        id: data[0].id,
        amount: Number(data[0].amount),
        category: data[0].category as CategoryType,
        date: data[0].expense_date,
        description: data[0].description || data[0].title || "",
        paymentMethod: data[0].payment_method || "Cash"
      };
      setExpenses((prev) => [fresh, ...prev]);
    }
  };

  const editExpense = async (id: string, updatedExp: Omit<Expense, "id">) => {
    const { error } = await supabase
      .from("expenses")
      .update({
        title: updatedExp.description,
        amount: updatedExp.amount,
        category: updatedExp.category,
        payment_method: updatedExp.paymentMethod,
        description: updatedExp.description,
        expense_date: updatedExp.date
      })
      .eq("id", id);

    if (error) throw error;

    setExpenses((prev) =>
      prev.map((exp) => (exp.id === id ? { ...updatedExp, id } : exp))
    );
  };

  const deleteExpense = async (id: string) => {
    const { error } = await supabase
      .from("expenses")
      .delete()
      .eq("id", id);

    if (error) throw error;

    setExpenses((prev) => prev.filter((exp) => exp.id !== id));
  };

  const addIncome = async (newInc: Omit<Income, "id">) => {
    let userId: string | undefined;

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      userId = session.user.id;
    } else {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        userId = authUser.id;
      } else if (user) {
        userId = user.id;
      }
    }

    if (!userId) {
      throw new Error("Unauthenticated user context. Please sign in again.");
    }

    const { data, error } = await supabase
      .from("income")
      .insert([
        {
          user_id: userId,
          source: newInc.source,
          amount: newInc.amount,
          description: newInc.description,
          income_date: newInc.date
        }
      ])
      .select();

    if (error) throw error;
    if (data && data[0]) {
      const fresh: Income = {
        id: data[0].id,
        amount: Number(data[0].amount),
        source: data[0].source,
        date: data[0].income_date,
        description: data[0].description || ""
      };
      setIncomes((prev) => [fresh, ...prev]);
    }
  };

  const deleteIncome = async (id: string) => {
    const { error } = await supabase
      .from("income")
      .delete()
      .eq("id", id);

    if (error) throw error;

    setIncomes((prev) => prev.filter((inc) => inc.id !== id));
  };

  return (
    <FinancialContext.Provider
      value={{
        user,
        expenses,
        incomes,
        theme,
        isLoggedIn,
        loading,
        login,
        signup,
        logout,
        toggleTheme,
        updateProfile,
        addExpense,
        editExpense,
        deleteExpense,
        addIncome,
        deleteIncome,
        triggerDataFetch
      }}
    >
      {children}
    </FinancialContext.Provider>
  );
};

export const useFinancials = () => {
  const context = useContext(FinancialContext);
  if (context === undefined) {
    throw new Error("useFinancials must be used within a FinancialProvider");
  }
  return context;
};

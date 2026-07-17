-- =========================================================================
-- Smart Ledger - Personal Finance & Expense Management System
-- Production-Ready SQL Schema for Supabase
-- =========================================================================
-- This script contains the database definitions, security rules, indexes, and triggers
-- designed to support the Smart Ledger application.
-- Paste this script directly into the Supabase SQL Editor and click Run!

-- Enable uuid-ossp extension for robust key generations
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================================================
-- 1. Table Definitions
-- =========================================================================

-- 1.1 Profiles Table
-- Stores user-specific settings, budget configurations, and preferences.
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    occupation TEXT,
    avatar_url TEXT,
    monthly_budget NUMERIC DEFAULT 20000.00 NOT NULL CHECK (monthly_budget >= 0),
    preferred_currency TEXT DEFAULT '₹' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 1.2 Expenses Table
-- Tracks granular spending outlays cataloged by category and payment methods.
CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    payment_method TEXT DEFAULT 'Cash' NOT NULL,
    amount NUMERIC NOT NULL CHECK (amount >= 0),
    expense_date DATE DEFAULT CURRENT_DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 1.3 Income Table
-- Tracks cash influx streams, sources, and log dates.
CREATE TABLE IF NOT EXISTS public.income (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    source TEXT NOT NULL,
    description TEXT,
    amount NUMERIC NOT NULL CHECK (amount >= 0),
    income_date DATE DEFAULT CURRENT_DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- =========================================================================
-- 2. Performance Indexes
-- =========================================================================

-- Speed up filters, sorting, and user-scoped data lookups
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

CREATE INDEX IF NOT EXISTS idx_expenses_user_id ON public.expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON public.expenses(expense_date DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON public.expenses(category);

CREATE INDEX IF NOT EXISTS idx_income_user_id ON public.income(user_id);
CREATE INDEX IF NOT EXISTS idx_income_date ON public.income(income_date DESC);

-- =========================================================================
-- 3. Automated Trigger Functions
-- =========================================================================

-- 3.1 Keep updated_at column up to date on edits
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Bind the timestamp updater triggers to all tables
CREATE OR REPLACE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER update_expenses_updated_at
BEFORE UPDATE ON public.expenses
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER update_income_updated_at
BEFORE UPDATE ON public.income
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- 3.2 Seamless New User Onboarding Trigger
-- Automatically populates a profile record in the profiles table when a new 
-- user signs up using Supabase Auth.
CREATE OR REPLACE FUNCTION public.handle_new_user_signup()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (
        id, 
        full_name, 
        email, 
        occupation, 
        avatar_url, 
        monthly_budget, 
        preferred_currency
    )
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email, 'Financial Analyst'),
        NEW.email,
        'Financial Analyst',
        'https://images.unsplash.com/photo-1534528741775?auto=format&fit=crop&w=150&q=80',
        20000.00,
        '₹'
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Bind trigger to auth.users table
CREATE OR REPLACE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user_signup();

-- =========================================================================
-- 4. Row Level Security (RLS) & Policies
-- =========================================================================

-- Enable Row Level Security (RLS) on all user-facing data tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.income ENABLE ROW LEVEL SECURITY;

-- 4.1 Profiles RLS Policies
CREATE POLICY "Users can view their own profile details"
ON public.profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can create their own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile details"
ON public.profiles FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can delete their own profile account"
ON public.profiles FOR DELETE
USING (auth.uid() = id);

-- 4.2 Expenses RLS Policies
CREATE POLICY "Users can view their logged outlays"
ON public.expenses FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can add new outlay records"
ON public.expenses FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can edit existing outlay records"
ON public.expenses FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete outlays from history"
ON public.expenses FOR DELETE
USING (auth.uid() = user_id);

-- 4.3 Income RLS Policies
CREATE POLICY "Users can view their logged earnings"
ON public.income FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can add new earning records"
ON public.income FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can edit existing earning records"
ON public.income FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete earnings from history"
ON public.income FOR DELETE
USING (auth.uid() = user_id);

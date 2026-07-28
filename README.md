Smart Ledger – Personal Finance & Expense Management System
📖 Overview

Smart Ledger is a full-stack personal finance management web application that helps users efficiently manage their income, expenses, and monthly budgets. The application provides secure authentication, interactive financial dashboards, expense categorization, budget tracking, and a rule-based financial assistant to help users make informed financial decisions.

The project is built using React for the frontend and Supabase (PostgreSQL) as the backend, with deployment on Netlify.

🚀 Features
🔐 Secure User Authentication (Sign Up/Login)
💵 Income Management
💸 Expense Management
📊 Interactive Dashboard
📈 Financial Charts & Analytics
📂 Category-wise Expense Tracking
🔍 Search & Filter Transactions
💰 Monthly Budget Management
🤖 Rule-Based Financial Assistant
📄 Export Transactions to CSV
🌙 Light/Dark Theme Support
📱 Responsive Design
🛠️ Tech Stack
Frontend
React
JavaScript
HTML5
CSS3
Backend
Supabase
PostgreSQL
Libraries
React Router
Recharts
Supabase JavaScript SDK
Tools
Git
GitHub
Netlify
VS Code
📂 Project Structure
Smart-Ledger/
│── public/
│── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── hooks/
│   ├── assets/
│   ├── utils/
│   ├── App.js
│   └── main.jsx
│
├── package.json
├── README.md
└── .env
⚙️ Core Functionalities
User Authentication
User Registration
Secure Login
Session Management
Protected Routes
Expense Management
Add Expense
Edit Expense
Delete Expense
View Expense History
Income Management
Add Income
Edit Income
Delete Income
Dashboard
Total Income
Total Expenses
Net Balance
Monthly Budget
Recent Transactions
Expense Analytics
Financial Assistant
Total Income
Total Expenses
Remaining Balance
Budget Status
Spending Summary
Financial Tips
🗄️ Database

The project uses Supabase PostgreSQL with the following tables:
Profiles
Expenses
Income

Each authenticated user can only access their own financial data.
📊 Dashboard Analytics
Category-wise Expense Distribution
Monthly Expense Trends
Income vs Expense Comparison
Budget Utilization
Recent Transactions
🔒 Security
Supabase Authentication
PostgreSQL Database
Row Level Security (RLS)
User-specific Data Access

🌐 Deployment
Frontend: Netlify
Backend: Supabase
Database: PostgreSQL

📈 Future Enhancements
AI-powered Financial Assistant
Expense Prediction
OCR Bill Scanner
Email Reports
Multi-Currency Support
Mobile Application
Spring Boot REST API Backend

⭐ Project Highlights
Full-stack Personal Finance Management System
Secure Authentication using Supabase
PostgreSQL Database Integration
Interactive Financial Dashboard
CRUD Operations
Responsive User Interface
Rule-Based Financial Assistant
Real-Time Data Management
Deployed on Netlify

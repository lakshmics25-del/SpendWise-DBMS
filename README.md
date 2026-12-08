# SpendWise — Personal Finance & Expense Intelligence Platform

<p align="left">
  <img src="https://img.shields.io/badge/React-19-22d3ee?style=for-the-badge&logo=react&logoColor=0f172a" alt="React" />
  <img src="https://img.shields.io/badge/Vite-Bundler-10b981?style=for-the-badge&logo=vite&logoColor=0f172a" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-Utility--First-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=0f172a" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Node.js_%26_Express-REST_API-34d399?style=for-the-badge&logo=node.js&logoColor=0f172a" alt="Node & Express" />
  <img src="https://img.shields.io/badge/PostgreSQL-Neon_Cloud-06b6d4?style=for-the-badge&logo=postgresql&logoColor=0f172a" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Gemini_AI-Penny_Assistant-fbbf24?style=for-the-badge&logo=google&logoColor=0f172a" alt="Gemini AI" />
</p>

---

## Executive Overview

**SpendWise** is a full-stack personal finance management and expense analytics platform engineered to turn daily financial records into actionable insights. Designed with an interactive, consumer-grade interface, SpendWise unifies multi-account cash flow tracking, category-level budgeting, savings goal monitoring, recurring transaction automation, CSV/Excel statement ingestion, and **Penny**—an AI-powered conversational finance assistant backed by a real-time offline rulebook.

---

## System Architecture

```text
┌──────────────────────────────────────────────────────────────────────┐
│                        Frontend (React + Vite)                       │
│  • Tailwind CSS (Adaptive Dark/Light Theme) & Recharts Visualizations │
│  • Interactive Walking SVG Tour Guide ("Penny") & Brand Splash Intro │
│  • Session-Aware Auth, Account Switcher & Local AI Fallback Engine   │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ REST / JSON (JWT Bearer Auth)
┌──────────────────────────────────▼───────────────────────────────────┐
│                     Backend API (Node.js + Express)                  │
│  • Auth & Onboarding Pipelines (/api/auth/*)                         │
│  • Ledger CRUD, Budgets, Goals & Analytics (/api/workspace/*)        │
│  • Multer + SheetJS Statement Parser & Gemini SDK (/api/ai/*)        │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ Parameterized SQL (node-postgres)
┌──────────────────────────────────▼───────────────────────────────────┐
│                   Relational Database (Neon PostgreSQL)              │
│  • Normalized Tables: app_users, financial_accounts, categories,     │
│    transactions, budgets, savings_goals, recurring_transactions,     │
│    notifications, audit_logs                                         │
└──────────────────────────────────────────────────────────────────────┘
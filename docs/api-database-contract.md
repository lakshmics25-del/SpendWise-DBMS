# SpendWise — Database & API Integration Contract (Members 1, 2, 3, 4)

## 1. Authoritative Schema Location & Execution Order
All SQL files live in `/database/` at the repository root (single source of truth):
1. `database/schema.sql` — Tables, primary keys, foreign keys, `CHECK` and `UNIQUE` constraints.
2. `database/indexes.sql` — Performance indexes.
3. `database/views.sql` — Reporting views (`vw_category_expense_summary`, `vw_monthly_financial_summary`, `vw_budget_vs_actual`).
4. `database/seed.sql` — Demo user (`user_id = 1`) and sample INR dataset.

---

## 2. Neon PostgreSQL Setup Instructions (Beginner-Friendly)

1. **Create Neon Project:**
   - Sign in at [console.neon.tech](https://console.neon.tech) and click **New Project**.
   - Name: `spendwise-db` | Postgres version: `16` | Region: `AWS Asia Pacific (Mumbai) ap-south-1` (lowest latency for India).
2. **Copy Connection String:**
   - Open **Project Dashboard $\rightarrow$ Connection Details**.
   - Select **Pooled connection** (recommended for Render/Node.js) and copy the URI.
3. **Run Schema, Indexes, Views & Seed Data:**
   - **Option A (Neon SQL Editor in browser):** Open **SQL Editor** in Neon, paste and run `database/schema.sql`, then `database/indexes.sql`, then `database/views.sql`, then `database/seed.sql` in that exact order.
   - **Option B (`psql` CLI):**
     ```bash
     psql "$DATABASE_URL" -f database/schema.sql
     psql "$DATABASE_URL" -f database/indexes.sql
     psql "$DATABASE_URL" -f database/views.sql
     psql "$DATABASE_URL" -f database/seed.sql
     ```
4. **Verify Setup:**
   ```sql
   SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
   SELECT COUNT(*) AS tx_count FROM transactions; -- Should return 16
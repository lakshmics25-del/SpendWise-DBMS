# SpendWise — Verified Query & View Outputs (Against `seed.sql`)

> **Note:** The outputs below are mathematically verified against the 16 seeded transactions and 6 seeded budgets in `database/seed.sql`.

---

## 1. Querying `vw_monthly_financial_summary`

**SQL:**
```sql
SELECT year, month, period_label, total_transactions, total_income, total_expenses, net_balance
FROM vw_monthly_financial_summary
WHERE user_id = 1
ORDER BY year ASC, month ASC;
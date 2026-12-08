
-- ============================================================
-- SPENDWISE: ANALYTICAL VIEWS
-- File: database/views.sql
-- Run after schema.sql and seed.sql
-- ============================================================

BEGIN;

-- 1. Category-wise expense summary
CREATE OR REPLACE VIEW vw_category_expense_summary AS
SELECT
    c.user_id,
    c.category_id,
    c.name AS category_name,
    c.color,
    c.icon,
    COALESCE(SUM(t.amount), 0)::NUMERIC(14,2) AS total_expense,
    COUNT(t.transaction_id) AS transaction_count
FROM categories c
LEFT JOIN transactions t
    ON t.user_id = c.user_id
   AND t.category_id = c.category_id
   AND t.transaction_type = 'expense'
WHERE c.category_type = 'expense'
GROUP BY
    c.user_id,
    c.category_id,
    c.name,
    c.color,
    c.icon;

-- 2. Monthly income, expense, and net savings
CREATE OR REPLACE VIEW vw_monthly_financial_summary AS
SELECT
    user_id,
    DATE_TRUNC('month', transaction_date)::DATE AS month_start,
    COALESCE(
        SUM(amount) FILTER (WHERE transaction_type = 'income'),
        0
    )::NUMERIC(14,2) AS total_income,
    COALESCE(
        SUM(amount) FILTER (WHERE transaction_type = 'expense'),
        0
    )::NUMERIC(14,2) AS total_expense,
    (
        COALESCE(
            SUM(amount) FILTER (WHERE transaction_type = 'income'),
            0
        )
        -
        COALESCE(
            SUM(amount) FILTER (WHERE transaction_type = 'expense'),
            0
        )
    )::NUMERIC(14,2) AS net_savings,
    COUNT(*) AS transaction_count
FROM transactions
GROUP BY
    user_id,
    DATE_TRUNC('month', transaction_date)::DATE;

-- 3. Budget versus actual spending
CREATE OR REPLACE VIEW vw_budget_vs_actual AS
SELECT
    b.user_id,
    b.budget_id,
    b.category_id,
    c.name AS category_name,
    b.month_start,
    b.amount AS budget_amount,
    COALESCE(SUM(t.amount), 0)::NUMERIC(14,2) AS actual_expense,
    (
        b.amount - COALESCE(SUM(t.amount), 0)
    )::NUMERIC(14,2) AS remaining_budget,
    CASE
        WHEN b.amount = 0
             AND COALESCE(SUM(t.amount), 0) > 0
            THEN 100.00
        WHEN b.amount = 0
            THEN 0.00
        ELSE ROUND(
            COALESCE(SUM(t.amount), 0) * 100.0 / b.amount,
            2
        )
    END AS percentage_used
FROM budgets b
JOIN categories c
    ON c.user_id = b.user_id
   AND c.category_id = b.category_id
LEFT JOIN transactions t
    ON t.user_id = b.user_id
   AND t.category_id = b.category_id
   AND t.transaction_type = 'expense'
   AND t.transaction_date >= b.month_start
   AND t.transaction_date < (b.month_start + INTERVAL '1 month')
WHERE c.category_type = 'expense'
GROUP BY
    b.user_id,
    b.budget_id,
    b.category_id,
    c.name,
    b.month_start,
    b.amount;

COMMIT;

-- ============================================================
-- END OF ANALYTICAL VIEWS
-- ============================================================

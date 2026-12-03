-- SpendWise: Reporting Views (database/views.sql)
CREATE OR REPLACE VIEW vw_category_expense_summary AS
SELECT
    c.user_id, c.category_id, c.name AS category_name, c.description AS category_description,
    COUNT(t.transaction_id) AS transaction_count,
    COALESCE(SUM(t.amount), 0.00) AS total_spent,
    COALESCE(ROUND(AVG(t.amount), 2), 0.00) AS avg_spent,
    COALESCE(MIN(t.amount), 0.00) AS min_spent,
    COALESCE(MAX(t.amount), 0.00) AS max_spent
FROM categories c
LEFT JOIN transactions t ON c.category_id = t.category_id AND t.type = 'expense'
WHERE c.type = 'expense'
GROUP BY c.user_id, c.category_id, c.name, c.description;

CREATE OR REPLACE VIEW vw_monthly_financial_summary AS
SELECT
    user_id,
    EXTRACT(YEAR FROM transaction_date)::INTEGER AS year,
    EXTRACT(MONTH FROM transaction_date)::INTEGER AS month,
    TO_CHAR(DATE_TRUNC('month', transaction_date), 'Mon YYYY') AS period_label,
    COUNT(*) AS total_transactions,
    COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0.00) AS total_income,
    COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0.00) AS total_expenses,
    COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END), 0.00) AS net_balance
FROM transactions
GROUP BY user_id, EXTRACT(YEAR FROM transaction_date), EXTRACT(MONTH FROM transaction_date), DATE_TRUNC('month', transaction_date);

CREATE OR REPLACE VIEW vw_budget_vs_actual AS
SELECT
    b.budget_id, b.user_id, b.category_id, c.name AS category_name, b.month, b.year, b.limit_amount,
    COALESCE(SUM(t.amount), 0.00) AS actual_spent,
    (b.limit_amount - COALESCE(SUM(t.amount), 0.00)) AS variance_amount,
    ROUND((COALESCE(SUM(t.amount), 0.00) / b.limit_amount) * 100, 2) AS utilization_pct,
    (COALESCE(SUM(t.amount), 0.00) > b.limit_amount) AS is_over_budget
FROM budgets b
INNER JOIN categories c ON b.category_id = c.category_id
LEFT JOIN transactions t
    ON t.category_id = b.category_id AND t.user_id = b.user_id AND t.type = 'expense'
   AND EXTRACT(MONTH FROM t.transaction_date) = b.month AND EXTRACT(YEAR FROM t.transaction_date) = b.year
GROUP BY b.budget_id, b.user_id, b.category_id, c.name, b.month, b.year, b.limit_amount;

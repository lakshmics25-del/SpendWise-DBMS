
-- ============================================================
-- SPENDWISE: DBMS DEMONSTRATION QUERIES
-- File: database/queries.sql
-- Run after schema.sql, seed.sql, and views.sql
-- ============================================================


-- ============================================================
-- 1. SELECT: Display all transactions
-- ============================================================

SELECT *
FROM transactions
WHERE user_id = 1
ORDER BY transaction_date DESC;


-- ============================================================
-- 2. WHERE + ORDER BY: Largest expenses
-- ============================================================

SELECT
    description,
    amount,
    transaction_date
FROM transactions
WHERE user_id = 1
  AND transaction_type = 'expense'
ORDER BY amount DESC;


-- ============================================================
-- 3. INSERT: Add a new transaction
-- ============================================================

INSERT INTO transactions (
    user_id,
    category_id,
    transaction_type,
    amount,
    description,
    transaction_date,
    payment_method,
    account_id
)
VALUES (
    1, 3, 'expense', 150.00,
    'Sample test expense',
    CURRENT_DATE, 'UPI', 1
);


-- ============================================================
-- 4. UPDATE: Modify a transaction
-- ============================================================

UPDATE transactions
SET amount = 175.00,
    description = 'Updated sample expense',
    updated_at = CURRENT_TIMESTAMP
WHERE user_id = 1
  AND description = 'Sample test expense';


-- ============================================================
-- 5. DELETE: Remove the sample transaction
-- ============================================================

DELETE FROM transactions
WHERE user_id = 1
  AND description = 'Updated sample expense';


-- ============================================================
-- 6. AGGREGATE FUNCTIONS: Income and expenses
-- ============================================================

SELECT
    user_id,
    COUNT(*) AS total_transactions,
    COUNT(*) FILTER (
        WHERE transaction_type = 'income'
    ) AS income_transactions,
    COUNT(*) FILTER (
        WHERE transaction_type = 'expense'
    ) AS expense_transactions,
    COALESCE(
        SUM(amount) FILTER (
            WHERE transaction_type = 'income'
        ), 0
    ) AS total_income,
    COALESCE(
        SUM(amount) FILTER (
            WHERE transaction_type = 'expense'
        ), 0
    ) AS total_expenses,
    ROUND(AVG(amount), 2) AS average_transaction
FROM transactions
WHERE user_id = 1
GROUP BY user_id;


-- ============================================================
-- 7. INNER JOIN: Transactions with category names
-- ============================================================

SELECT
    t.transaction_id,
    t.description,
    t.transaction_type,
    t.amount,
    t.transaction_date,
    c.name AS category_name
FROM transactions t
INNER JOIN categories c
    ON c.category_id = t.category_id
   AND c.user_id = t.user_id
WHERE t.user_id = 1
ORDER BY t.transaction_date DESC;


-- ============================================================
-- 8. LEFT JOIN: Show all categories, even unused ones
-- ============================================================

SELECT
    c.name AS category_name,
    c.category_type,
    COUNT(t.transaction_id) AS transaction_count,
    COALESCE(SUM(t.amount), 0) AS total_amount
FROM categories c
LEFT JOIN transactions t
    ON t.category_id = c.category_id
   AND t.user_id = c.user_id
WHERE c.user_id = 1
GROUP BY c.category_id, c.name, c.category_type
ORDER BY total_amount DESC;


-- ============================================================
-- 9. SUBQUERY: Expenses above average expense amount
-- ============================================================

SELECT
    transaction_id,
    description,
    amount
FROM transactions
WHERE user_id = 1
  AND transaction_type = 'expense'
  AND amount > (
      SELECT AVG(amount)
      FROM transactions
      WHERE user_id = 1
        AND transaction_type = 'expense'
  )
ORDER BY amount DESC;


-- ============================================================
-- 10. HAVING: Categories with spending above ₹500
-- ============================================================

SELECT
    c.name AS category_name,
    SUM(t.amount) AS total_expense
FROM categories c
JOIN transactions t
    ON t.category_id = c.category_id
   AND t.user_id = c.user_id
WHERE c.user_id = 1
  AND c.category_type = 'expense'
  AND t.transaction_type = 'expense'
GROUP BY c.category_id, c.name
HAVING SUM(t.amount) > 500
ORDER BY total_expense DESC;


-- ============================================================
-- 11. VIEW: Category expense summary
-- ============================================================

SELECT *
FROM vw_category_expense_summary
WHERE user_id = 1
ORDER BY total_expense DESC;


-- ============================================================
-- 12. VIEW: Monthly financial summary
-- ============================================================

SELECT *
FROM vw_monthly_financial_summary
WHERE user_id = 1
ORDER BY month_start DESC;


-- ============================================================
-- 13. VIEW: Budget versus actual
-- ============================================================

SELECT
    category_name,
    month_start,
    budget_amount,
    actual_expense,
    remaining_budget,
    percentage_used
FROM vw_budget_vs_actual
WHERE user_id = 1
ORDER BY percentage_used DESC;


-- ============================================================
-- 14. CTE: Monthly spending by category
-- ============================================================

WITH monthly_category_spending AS (
    SELECT
        c.name AS category_name,
        DATE_TRUNC('month', t.transaction_date)::DATE AS month_start,
        SUM(t.amount) AS total_spending
    FROM transactions t
    JOIN categories c
        ON c.category_id = t.category_id
       AND c.user_id = t.user_id
    WHERE t.user_id = 1
      AND t.transaction_type = 'expense'
    GROUP BY
        c.name,
        DATE_TRUNC('month', t.transaction_date)::DATE
)
SELECT *
FROM monthly_category_spending
ORDER BY month_start DESC, total_spending DESC;


-- ============================================================
-- 15. CASE: Categorize transaction sizes
-- ============================================================

SELECT
    description,
    amount,
    CASE
        WHEN amount < 200 THEN 'Small'
        WHEN amount < 1000 THEN 'Medium'
        ELSE 'Large'
    END AS transaction_size
FROM transactions
WHERE user_id = 1
ORDER BY amount DESC;


-- ============================================================
-- 16. RECURRING TRANSACTIONS: Upcoming payments
-- ============================================================

SELECT
    description,
    transaction_type,
    amount,
    frequency,
    next_due_date
FROM recurring_transactions
WHERE user_id = 1
  AND is_active = TRUE
ORDER BY next_due_date;


-- ============================================================
-- 17. SAVINGS GOALS: Progress report
-- ============================================================

SELECT
    goal_name,
    target_amount,
    current_amount,
    target_amount - current_amount AS amount_remaining,
    ROUND(
        current_amount * 100.0 / target_amount,
        2
    ) AS percentage_completed
FROM savings_goals
WHERE user_id = 1
ORDER BY percentage_completed DESC;


-- ============================================================
-- 18. WINDOW FUNCTION: Rank expenses
-- ============================================================

SELECT
    description,
    amount,
    RANK() OVER (ORDER BY amount DESC) AS expense_rank
FROM transactions
WHERE user_id = 1
  AND transaction_type = 'expense';


-- ============================================================
-- 19. ACCOUNT-WISE TRANSACTION TOTALS
-- ============================================================

SELECT
    a.account_name,
    a.account_type,
    COUNT(t.transaction_id) AS transaction_count,
    COALESCE(
        SUM(t.amount) FILTER (
            WHERE t.transaction_type = 'income'
        ), 0
    ) AS total_income,
    COALESCE(
        SUM(t.amount) FILTER (
            WHERE t.transaction_type = 'expense'
        ), 0
    ) AS total_expenses
FROM financial_accounts a
LEFT JOIN transactions t
    ON t.account_id = a.account_id
   AND t.user_id = a.user_id
WHERE a.user_id = 1
GROUP BY a.account_id, a.account_name, a.account_type
ORDER BY a.account_name;


-- ============================================================
-- 20. NOTIFICATIONS: Unread notifications
-- ============================================================

SELECT
    notification_id,
    title,
    message,
    created_at
FROM notifications
WHERE user_id = 1
  AND is_read = FALSE
ORDER BY created_at DESC;

-- ============================================================
-- END OF QUERIES
-- ============================================================

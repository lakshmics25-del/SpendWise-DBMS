-- ============================================================================
-- SpendWise: Complete SQL Query Suite
-- File: database/queries.sql
-- Covers: CRUD, Filtering/Pagination, Joins, Subqueries, Aggregates, Analytics
-- ============================================================================


-- ============================================================================
-- SECTION A: CRUD OPERATIONS (Parameterized for Node.js pg + Example Values)
-- ============================================================================

-- A1. CREATE: Insert a new category (Parameterized: $1=user_id, $2=name, $3=type, $4=description)
-- Example values: (1, 'Utilities', 'expense', 'Electricity, Wi-Fi, and mobile recharge')
INSERT INTO categories (user_id, name, type, description)
VALUES ($1, $2, $3, $4)
RETURNING category_id, user_id, name, type, description, created_at;

-- A2. CREATE: Insert a new transaction ($1..$7)
-- Example values: (1, 3, 'expense', 320.00, 'Evening snacks and coffee', '2026-11-26', 'UPI')
INSERT INTO transactions (user_id, category_id, type, amount, description, transaction_date, payment_method)
VALUES ($1, $2, $3, $4, $5, $6, $7)
RETURNING transaction_id, user_id, category_id, type, amount, description, transaction_date, payment_method, created_at;

-- A3. CREATE / UPSERT: Set or update a monthly budget ($1..$5)
-- Example values: (1, 3, 12, 2026, 6500.00)
INSERT INTO budgets (user_id, category_id, month, year, limit_amount)
VALUES ($1, $2, $3, $4, $5)
ON CONFLICT (user_id, category_id, month, year)
DO UPDATE SET
    limit_amount = EXCLUDED.limit_amount,
    updated_at   = CURRENT_TIMESTAMP
RETURNING budget_id, user_id, category_id, month, year, limit_amount, updated_at;

-- A4. READ: Retrieve all categories for a user
SELECT category_id, name, type, description, created_at
FROM categories
WHERE user_id = 1
ORDER BY type ASC, name ASC;

-- A5. UPDATE: Modify an existing transaction
UPDATE transactions
SET
    category_id      = 3,
    type             = 'expense',
    amount           = 1400.00,
    description      = 'Dinner Delivery & Fresh Fruits',
    transaction_date = '2026-11-24',
    payment_method   = 'UPI',
    updated_at       = CURRENT_TIMESTAMP
WHERE transaction_id = 10
  AND user_id = 1
RETURNING *;

-- A6. DELETE: Safely delete a single transaction
DELETE FROM transactions
WHERE transaction_id = 16
  AND user_id = 1
RETURNING transaction_id, description, amount;

-- A7. SAFE DELETE CATEGORY: Only succeeds if no transactions or budgets reference it
DELETE FROM categories
WHERE category_id = 8
  AND user_id = 1
RETURNING category_id, name;


-- ============================================================================
-- SECTION B: FILTERING, SORTING, AND PAGINATION
-- ============================================================================

-- B1. Dynamic transaction search with optional filters, sorting, and pagination
-- Backend passes NULL for unused optional filters ($2..$6), $7=LIMIT, $8=OFFSET
SELECT
    t.transaction_id,
    t.transaction_date,
    t.description,
    t.type,
    t.amount,
    t.payment_method,
    c.category_id,
    c.name AS category_name
FROM transactions t
INNER JOIN categories c ON t.category_id = c.category_id
WHERE t.user_id = $1
  AND ($2::VARCHAR IS NULL OR t.type = $2)
  AND ($3::INTEGER IS NULL OR t.category_id = $3)
  AND ($4::DATE    IS NULL OR t.transaction_date >= $4)
  AND ($5::DATE    IS NULL OR t.transaction_date <= $5)
  AND ($6::VARCHAR IS NULL OR t.description ILIKE '%' || $6 || '%')
ORDER BY t.transaction_date DESC, t.transaction_id DESC
LIMIT $7 OFFSET $8;

-- B2. Concrete runnable example: November 2026 Food expenses matching 'groceries' (case-insensitive)
SELECT
    t.transaction_id,
    t.transaction_date,
    t.description,
    t.amount,
    c.name AS category_name
FROM transactions t
INNER JOIN categories c ON t.category_id = c.category_id
WHERE t.user_id = 1
  AND t.type = 'expense'
  AND t.category_id = 3
  AND t.transaction_date BETWEEN '2026-11-01' AND '2026-11-30'
  AND t.description ILIKE '%groceries%'
ORDER BY t.transaction_date DESC
LIMIT 10 OFFSET 0;


-- ============================================================================
-- SECTION C: JOINS (INNER JOIN, LEFT JOIN, Multi-Table Budget Report)
-- ============================================================================

-- C1. INNER JOIN: Transactions joined with Categories and Users
SELECT
    t.transaction_id,
    u.name AS user_name,
    t.transaction_date,
    c.name AS category_name,
    t.type,
    t.amount,
    t.description
FROM transactions t
INNER JOIN categories c ON t.category_id = c.category_id
INNER JOIN users u      ON t.user_id = u.user_id
WHERE t.user_id = 1
ORDER BY t.transaction_date DESC, t.transaction_id DESC;

-- C2. LEFT JOIN: All expense categories and their November 2026 spend (including ₹0 categories like Healthcare)
SELECT
    c.category_id,
    c.name AS category_name,
    COUNT(t.transaction_id) AS transaction_count,
    COALESCE(SUM(t.amount), 0.00) AS total_spent
FROM categories c
LEFT JOIN transactions t
    ON c.category_id = t.category_id
   AND t.user_id = 1
   AND EXTRACT(MONTH FROM t.transaction_date) = 11
   AND EXTRACT(YEAR FROM t.transaction_date) = 2026
WHERE c.user_id = 1
  AND c.type = 'expense'
GROUP BY c.category_id, c.name
ORDER BY total_spent DESC, c.name ASC;

-- C3. Multi-Table Join: Budgets + Categories + Actual Transaction Spending (November 2026)
SELECT
    b.budget_id,
    c.name AS category_name,
    b.month,
    b.year,
    b.limit_amount,
    COALESCE(SUM(t.amount), 0.00) AS actual_spent,
    (b.limit_amount - COALESCE(SUM(t.amount), 0.00)) AS remaining_budget,
    ROUND((COALESCE(SUM(t.amount), 0.00) / b.limit_amount) * 100, 2) AS utilization_pct,
    CASE
        WHEN COALESCE(SUM(t.amount), 0.00) > b.limit_amount THEN 'Over Budget'
        WHEN COALESCE(SUM(t.amount), 0.00) = b.limit_amount THEN 'Limit Reached'
        ELSE 'Within Budget'
    END AS status
FROM budgets b
INNER JOIN categories c
    ON b.category_id = c.category_id
LEFT JOIN transactions t
    ON t.category_id = b.category_id
   AND t.user_id = b.user_id
   AND t.type = 'expense'
   AND EXTRACT(MONTH FROM t.transaction_date) = b.month
   AND EXTRACT(YEAR FROM t.transaction_date) = b.year
WHERE b.user_id = 1
  AND b.month = 11
  AND b.year = 2026
GROUP BY b.budget_id, c.name, b.month, b.year, b.limit_amount
ORDER BY utilization_pct DESC;


-- ============================================================================
-- SECTION D: SUBQUERIES (3 Practical Analytical Examples)
-- ============================================================================

-- D1. Subquery (Scalar): Expense transactions higher than the user's average expense amount
SELECT
    t.transaction_id,
    t.transaction_date,
    c.name AS category_name,
    t.description,
    t.amount,
    (
        SELECT ROUND(AVG(amount), 2)
        FROM transactions
        WHERE user_id = 1 AND type = 'expense'
    ) AS avg_expense_amount
FROM transactions t
INNER JOIN categories c ON t.category_id = c.category_id
WHERE t.user_id = 1
  AND t.type = 'expense'
  AND t.amount > (
      SELECT COALESCE(AVG(amount), 0)
      FROM transactions
      WHERE user_id = 1 AND type = 'expense'
  )
ORDER BY t.amount DESC
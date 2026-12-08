
-- ============================================================
-- SPENDWISE: DEMO DATA
-- File: database/seed.sql
-- Run after schema.sql
-- ============================================================

BEGIN;

-- 1. Demo user
-- 1. Showcase user (password: 'SpendWise@2026')
INSERT INTO app_users (full_name, email, password_hash, currency_code, onboarding_completed)
VALUES (
    'Aarav Sharma',
    'aarav.sharma@spendwise.io',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'INR',
    TRUE
);

-- 2. Categories
INSERT INTO categories
    (user_id, name, category_type, color, icon)
VALUES
    (1, 'Salary',        'income',  '#16a34a', 'wallet'),
    (1, 'Freelance',     'income',  '#0d9488', 'laptop'),
    (1, 'Food',          'expense', '#f97316', 'utensils'),
    (1, 'Transport',     'expense', '#3b82f6', 'bus'),
    (1, 'Shopping',      'expense', '#a855f7', 'shopping-bag'),
    (1, 'Bills',         'expense', '#ef4444', 'receipt'),
    (1, 'Health',        'expense', '#ec4899', 'heart-pulse'),
    (1, 'Education',     'expense', '#6366f1', 'book-open'),
    (1, 'Entertainment', 'expense', '#eab308', 'clapperboard'),
    (1, 'Other',         'expense', '#64748b', 'circle');

-- 3. Financial accounts
INSERT INTO financial_accounts
    (user_id, account_name, account_type, institution,
     opening_balance, account_color)
VALUES
    (1, 'Primary Bank',   'bank',    'Demo Bank', 12000.00, '#14b8a6'),
    (1, 'Cash Wallet',    'cash',    NULL,         1500.00, '#f59e0b'),
    (1, 'Savings Account','savings', 'Demo Bank', 25000.00, '#6366f1');

-- 4. Merchants
INSERT INTO merchants
    (user_id, merchant_name, merchant_type, website, notes)
VALUES
    (1, 'Local Store',      'retail',  NULL, NULL),
    (1, 'Metro / Transit',  'travel',  NULL, NULL),
    (1, 'Online Services',  'digital', NULL, NULL),
    (1, 'Campus Canteen',   'food',    NULL, NULL),
    (1, 'Book Shop',        'retail',  NULL, NULL);

-- 5. Payment methods
INSERT INTO payment_methods
    (user_id, method_name, method_type)
VALUES
    (1, 'UPI',           'digital'),
    (1, 'Cash',          'cash'),
    (1, 'Card',          'card'),
    (1, 'Bank Transfer', 'bank');

-- 6. Recurring transaction
INSERT INTO recurring_transactions
    (user_id, category_id, account_id, merchant_id, description,
     transaction_type, amount, payment_method, frequency, next_due_date)
VALUES
    (1, 1, 1, NULL, 'Monthly salary',
     'income', 42000.00, 'Bank Transfer', 'monthly', '2027-01-01');

-- 7. Transactions
-- IDs are generated automatically; do not hard-code primary keys.
INSERT INTO transactions
    (user_id, category_id, transaction_type, amount, description,
     transaction_date, payment_method, account_id, merchant_id, recurring_id)
VALUES
    (1, 1, 'income',  42000.00, 'Monthly salary',
     '2026-12-01', 'Bank Transfer', 1, NULL, 1),

    (1, 2, 'income',   6500.00, 'Website project',
     '2026-12-03', 'UPI', 1, 3, NULL),

    (1, 3, 'expense',   240.00, 'Lunch',
     '2026-12-02', 'UPI', 2, 4, NULL),

    (1, 4, 'expense',    95.00, 'Metro and bus',
     '2026-12-02', 'UPI', 1, 2, NULL),

    (1, 3, 'expense',   380.00, 'Groceries',
     '2026-12-04', 'Card', 1, 1, NULL),

    (1, 5, 'expense',  1499.00, 'Headphones',
     '2026-12-05', 'Card', 1, 3, NULL),

    (1, 6, 'expense',   799.00, 'Mobile recharge',
     '2026-12-05', 'UPI', 1, 3, NULL),

    (1, 3, 'expense',   180.00, 'Coffee and snacks',
     '2026-12-05', 'Cash', 2, 4, NULL),

    (1, 8, 'expense',   650.00, 'Programming books',
     '2026-12-06', 'UPI', 1, 5, NULL),

    (1, 7, 'expense',   450.00, 'Pharmacy',
     '2026-12-06', 'UPI', 1, NULL, NULL),

    (1, 9, 'expense',   300.00, 'Movie tickets',
     '2026-12-07', 'Card', 1, NULL, NULL),

    (1, 3, 'expense',   220.00, 'Dinner',
     '2026-12-08', 'Cash', 2, 4, NULL);

-- 8. Monthly budgets
INSERT INTO budgets
    (user_id, category_id, month_start, amount)
VALUES
    (1, 3, '2026-12-01', 6000.00),
    (1, 4, '2026-12-01', 2500.00),
    (1, 5, '2026-12-01', 4000.00),
    (1, 6, '2026-12-01', 3000.00),
    (1, 7, '2026-12-01', 1500.00),
    (1, 8, '2026-12-01', 2000.00),
    (1, 9, '2026-12-01', 1200.00);

-- 9. Savings goals
INSERT INTO savings_goals
    (user_id, goal_name, target_amount, current_amount, target_date)
VALUES
    (1, 'Emergency Fund', 50000.00, 12000.00, '2027-06-30'),
    (1, 'New Laptop',    80000.00, 25000.00, '2027-08-31');

-- 10. Goal contributions
INSERT INTO goal_contributions
    (user_id, goal_id, amount, contribution_date, notes)
VALUES
    (1, 1, 5000.00, '2026-12-01', 'Monthly savings'),
    (1, 2, 3000.00, '2026-12-02', 'Laptop savings');

-- 11. Tags
INSERT INTO tags (user_id, tag_name)
VALUES
    (1, 'Essential'),
    (1, 'Education'),
    (1, 'Recurring'),
    (1, 'Personal');

-- 12. Transaction tags
-- Link tags using their generated IDs.
INSERT INTO transaction_tags (user_id, transaction_id, tag_id)
SELECT 1, t.transaction_id, g.tag_id
FROM transactions t
JOIN tags g ON g.user_id = t.user_id
WHERE t.user_id = 1
  AND (
      (t.description = 'Monthly salary' AND g.tag_name = 'Recurring')
      OR
      (t.description = 'Programming books' AND g.tag_name = 'Education')
      OR
      (t.description = 'Groceries' AND g.tag_name = 'Essential')
  );

-- 13. Budget alerts
INSERT INTO budget_alerts (user_id, budget_id, alert_threshold)
SELECT user_id, budget_id, 80
FROM budgets
WHERE user_id = 1;

-- 14. Notifications
INSERT INTO notifications
    (user_id, title, message, notification_type)
VALUES
    (1, 'Welcome to SpendWise',
     'Your personal finance dashboard is ready.',
     'general'),

    (1, 'Budget reminder',
     'Review your monthly category budgets regularly.',
     'budget');

COMMIT;

-- ============================================================
-- END OF DEMO DATA
-- ============================================================

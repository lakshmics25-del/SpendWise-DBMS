-- SpendWise: Seed Data (database/seed.sql)
BEGIN;

INSERT INTO users (user_id, name, email)
VALUES (1, 'Aarav Sharma', 'aarav.sharma@spendwise.in')
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO categories (category_id, user_id, name, type, description) VALUES
    (1, 1, 'Salary',        'income',  'Monthly internship stipend or salary'),
    (2, 1, 'Freelance',     'income',  'Web development and design freelance income'),
    (3, 1, 'Food',          'expense', 'Groceries, canteen meals, and dining out'),
    (4, 1, 'Transport',     'expense', 'Metro card recharge, bus fare, and auto rides'),
    (5, 1, 'Education',     'expense', 'Textbooks, online courses, and stationery'),
    (6, 1, 'Shopping',      'expense', 'Clothing, gadgets, and personal items'),
    (7, 1, 'Entertainment', 'expense', 'Movies, streaming subscriptions, and outings'),
    (8, 1, 'Healthcare',    'expense', 'Pharmacy and medical checkups (unused category for LEFT JOIN demo)')
ON CONFLICT (category_id) DO NOTHING;

INSERT INTO transactions (transaction_id, user_id, category_id, type, amount, description, transaction_date, payment_method) VALUES
    (1,  1, 1, 'income',  35000.00, 'October Monthly Stipend',           '2026-10-01', 'Bank Transfer'),
    (2,  1, 3, 'expense',  4200.00, 'October Groceries & Mess Bill',     '2026-10-05', 'UPI'),
    (3,  1, 4, 'expense',  1650.00, 'October Namma Metro Pass & Auto',   '2026-10-10', 'UPI'),
    (4,  1, 5, 'expense',  2400.00, 'DBMS Reference Books & Printouts',  '2026-10-15', 'Debit Card'),
    (5,  1, 7, 'expense',  1100.00, 'Weekend Movie & Snacks',            '2026-10-22', 'UPI'),
    (6,  1, 1, 'income',  35000.00, 'November Monthly Stipend',          '2026-11-01', 'Bank Transfer'),
    (7,  1, 2, 'income',   8500.00, 'React Portfolio Freelance Project', '2026-11-12', 'Bank Transfer'),
    (8,  1, 3, 'expense',  3100.00, 'Monthly Supermarket Groceries',     '2026-11-03', 'UPI'),
    (9,  1, 3, 'expense',  2450.00, 'Team Lunch & Cafe Visits',          '2026-11-14', 'UPI'),
    (10, 1, 3, 'expense',  1350.00, 'Dinner Delivery & Fruits',          '2026-11-24', 'UPI'),
    (11, 1, 4, 'expense',  1200.00, 'Monthly Metro Card Top-up',         '2026-11-04', 'UPI'),
    (12, 1, 4, 'expense',   650.00, 'Cab & Auto Commute to College',     '2026-11-18', 'Cash'),
    (13, 1, 5, 'expense',  3000.00, 'Cloud Certification Exam Voucher',  '2026-11-08', 'Debit Card'),
    (14, 1, 6, 'expense',  4800.00, 'Winter Jacket & Running Shoes',     '2026-11-16', 'Credit Card'),
    (15, 1, 7, 'expense',   499.00, 'Music & Video Streaming Plan',      '2026-11-06', 'UPI'),
    (16, 1, 7, 'expense',   750.00, 'Gaming Cafe & Concert Ticket',      '2026-11-21', 'UPI')
ON CONFLICT (transaction_id) DO NOTHING;

INSERT INTO budgets (budget_id, user_id, category_id, month, year, limit_amount) VALUES
    (1, 1, 3, 10, 2026, 5500.00),
    (2, 1, 3, 11, 2026, 6000.00),
    (3, 1, 4, 11, 2026, 2500.00),
    (4, 1, 5, 11, 2026, 3000.00),
    (5, 1, 6, 11, 2026, 4000.00),
    (6, 1, 7, 11, 2026, 2000.00)
ON CONFLICT (budget_id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('users', 'user_id'), COALESCE((SELECT MAX(user_id) FROM users), 1));
SELECT setval(pg_get_serial_sequence('categories', 'category_id'), COALESCE((SELECT MAX(category_id) FROM categories), 1));
SELECT setval(pg_get_serial_sequence('transactions', 'transaction_id'), COALESCE((SELECT MAX(transaction_id) FROM transactions), 1));
SELECT setval(pg_get_serial_sequence('budgets', 'budget_id'), COALESCE((SELECT MAX(budget_id) FROM budgets), 1));

COMMIT;

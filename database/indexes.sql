-- SpendWise: Indexes (database/indexes.sql)
CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions (user_id, transaction_date DESC, transaction_id DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_category_id ON transactions (category_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user_type_date ON transactions (user_id, type, transaction_date);
CREATE INDEX IF NOT EXISTS idx_budgets_user_year_month ON budgets (user_id, year, month);
CREATE INDEX IF NOT EXISTS idx_categories_user_type ON categories (user_id, type);

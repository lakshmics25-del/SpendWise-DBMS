-- ============================================================
-- SPENDWISE: PERSONAL EXPENSE TRACKING & ANALYTICS SYSTEM
-- Updated PostgreSQL Schema with Authentication & Onboarding
-- File: database/schema.sql
-- ============================================================

BEGIN;

-- 1. Remove existing views
DROP VIEW IF EXISTS
    vw_budget_vs_actual,
    vw_monthly_financial_summary,
    vw_category_expense_summary
CASCADE;

-- 2. Remove existing tables
DROP TABLE IF EXISTS
    transaction_tags,
    audit_logs,
    budget_alerts,
    notifications,
    goal_contributions,
    recurring_transactions,
    transactions,
    budgets,
    savings_goals,
    tags,
    payment_methods,
    merchants,
    financial_accounts,
    categories,
    app_users,
    users
CASCADE;

-- ============================================================
-- TABLE 1: APP USERS (Updated with Auth & Onboarding State)
-- ============================================================

CREATE TABLE app_users (
    user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    currency_code VARCHAR(10) NOT NULL DEFAULT 'INR',
    onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE 2: CATEGORIES
-- ============================================================

CREATE TABLE categories (
    category_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(80) NOT NULL,
    category_type VARCHAR(10) NOT NULL
        CHECK (category_type IN ('income', 'expense')),
    color VARCHAR(7) NOT NULL DEFAULT '#64748b'
        CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
    icon VARCHAR(50) NOT NULL DEFAULT 'circle',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_categories_user
        FOREIGN KEY (user_id)
        REFERENCES app_users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT uq_category_user_name_type
        UNIQUE (user_id, name, category_type),

    CONSTRAINT uq_categories_user_category
        UNIQUE (user_id, category_id)
);

-- ============================================================
-- TABLE 3: FINANCIAL ACCOUNTS
-- ============================================================

CREATE TABLE financial_accounts (
    account_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    account_name VARCHAR(100) NOT NULL,
    account_type VARCHAR(20) NOT NULL
        CHECK (account_type IN (
            'cash', 'bank', 'savings',
            'credit_card', 'wallet', 'investment'
        )),
    institution VARCHAR(100),
    opening_balance NUMERIC(14,2) NOT NULL DEFAULT 0,
    account_color VARCHAR(7) NOT NULL DEFAULT '#14b8a6'
        CHECK (account_color ~ '^#[0-9A-Fa-f]{6}$'),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_accounts_user
        FOREIGN KEY (user_id)
        REFERENCES app_users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT uq_accounts_user_account
        UNIQUE (user_id, account_id)
);

-- ============================================================
-- TABLE 4: MERCHANTS
-- ============================================================

CREATE TABLE merchants (
    merchant_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    merchant_name VARCHAR(120) NOT NULL,
    merchant_type VARCHAR(40) NOT NULL DEFAULT 'general',
    website VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_merchants_user
        FOREIGN KEY (user_id)
        REFERENCES app_users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT uq_merchants_user_merchant
        UNIQUE (user_id, merchant_id)
);

-- ============================================================
-- TABLE 5: PAYMENT METHODS
-- ============================================================

CREATE TABLE payment_methods (
    payment_method_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    method_name VARCHAR(60) NOT NULL,
    method_type VARCHAR(30) NOT NULL DEFAULT 'digital',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_payment_methods_user
        FOREIGN KEY (user_id)
        REFERENCES app_users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT uq_payment_methods_user_name
        UNIQUE (user_id, method_name),

    CONSTRAINT uq_payment_methods_user_method
        UNIQUE (user_id, payment_method_id)
);

-- ============================================================
-- TABLE 6: RECURRING TRANSACTIONS
-- ============================================================

CREATE TABLE recurring_transactions (
    recurring_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    account_id BIGINT,
    merchant_id BIGINT,
    description VARCHAR(255) NOT NULL,
    transaction_type VARCHAR(10) NOT NULL
        CHECK (transaction_type IN ('income', 'expense')),
    amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    payment_method VARCHAR(40) NOT NULL DEFAULT 'UPI',
    frequency VARCHAR(20) NOT NULL
        CHECK (frequency IN (
            'daily', 'weekly', 'monthly', 'quarterly', 'yearly'
        )),
    next_due_date DATE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_recurring_category_owner
        FOREIGN KEY (user_id, category_id)
        REFERENCES categories(user_id, category_id),

    CONSTRAINT fk_recurring_account_owner
        FOREIGN KEY (user_id, account_id)
        REFERENCES financial_accounts(user_id, account_id),

    CONSTRAINT fk_recurring_merchant_owner
        FOREIGN KEY (user_id, merchant_id)
        REFERENCES merchants(user_id, merchant_id),

    CONSTRAINT uq_recurring_user_id
        UNIQUE (user_id, recurring_id)
);

-- ============================================================
-- TABLE 7: TRANSACTIONS (Includes time_slot for intraday analytics)
-- ============================================================

CREATE TABLE transactions (
    transaction_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    transaction_type VARCHAR(10) NOT NULL
        CHECK (transaction_type IN ('income', 'expense')),
    amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    description VARCHAR(255) NOT NULL,
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    transaction_time TIME NOT NULL DEFAULT CURRENT_TIME,
    payment_method VARCHAR(40) NOT NULL DEFAULT 'UPI',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    account_id BIGINT,
    merchant_id BIGINT,
    recurring_id BIGINT,
    reference_code VARCHAR(100),

    CONSTRAINT fk_transactions_category_owner
        FOREIGN KEY (user_id, category_id)
        REFERENCES categories(user_id, category_id),

    CONSTRAINT fk_transactions_account_owner
        FOREIGN KEY (user_id, account_id)
        REFERENCES financial_accounts(user_id, account_id),

    CONSTRAINT fk_transactions_merchant_owner
        FOREIGN KEY (user_id, merchant_id)
        REFERENCES merchants(user_id, merchant_id),

    CONSTRAINT fk_transactions_recurring_owner
        FOREIGN KEY (user_id, recurring_id)
        REFERENCES recurring_transactions(user_id, recurring_id),

    CONSTRAINT uq_transactions_user_id
        UNIQUE (user_id, transaction_id)
);

-- ============================================================
-- TABLE 8: BUDGETS
-- ============================================================

CREATE TABLE budgets (
    budget_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    month_start DATE NOT NULL,
    amount NUMERIC(14,2) NOT NULL CHECK (amount >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_budgets_category_owner
        FOREIGN KEY (user_id, category_id)
        REFERENCES categories(user_id, category_id),

    CONSTRAINT uq_budget_user_category_month
        UNIQUE (user_id, category_id, month_start),

    CONSTRAINT uq_budgets_user_budget
        UNIQUE (user_id, budget_id),

    CONSTRAINT chk_budget_month_start
        CHECK (EXTRACT(DAY FROM month_start) = 1)
);

-- ============================================================
-- TABLE 9: SAVINGS GOALS
-- ============================================================

CREATE TABLE savings_goals (
    goal_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    goal_name VARCHAR(120) NOT NULL,
    target_amount NUMERIC(14,2) NOT NULL CHECK (target_amount > 0),
    current_amount NUMERIC(14,2) NOT NULL DEFAULT 0
        CHECK (current_amount >= 0),
    target_date DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'completed', 'paused')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_goals_user
        FOREIGN KEY (user_id)
        REFERENCES app_users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT uq_goals_user_goal
        UNIQUE (user_id, goal_id)
);

-- ============================================================
-- TABLE 10: GOAL CONTRIBUTIONS
-- ============================================================

CREATE TABLE goal_contributions (
    contribution_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    goal_id BIGINT NOT NULL,
    amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    contribution_date DATE NOT NULL DEFAULT CURRENT_DATE,
    notes VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_contributions_goal_owner
        FOREIGN KEY (user_id, goal_id)
        REFERENCES savings_goals(user_id, goal_id)
        ON DELETE CASCADE
);

-- ============================================================
-- TABLE 11: TAGS
-- ============================================================

CREATE TABLE tags (
    tag_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    tag_name VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_tags_user
        FOREIGN KEY (user_id)
        REFERENCES app_users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT uq_tags_user_name
        UNIQUE (user_id, tag_name),

    CONSTRAINT uq_tags_user_tag
        UNIQUE (user_id, tag_id)
);

-- ============================================================
-- TABLE 12: TRANSACTION TAGS
-- ============================================================

CREATE TABLE transaction_tags (
    user_id BIGINT NOT NULL,
    transaction_id BIGINT NOT NULL,
    tag_id BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_transaction_tags
        PRIMARY KEY (transaction_id, tag_id),

    CONSTRAINT fk_transaction_tags_transaction_owner
        FOREIGN KEY (user_id, transaction_id)
        REFERENCES transactions(user_id, transaction_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_transaction_tags_tag_owner
        FOREIGN KEY (user_id, tag_id)
        REFERENCES tags(user_id, tag_id)
        ON DELETE CASCADE
);

-- ============================================================
-- TABLE 13: BUDGET ALERTS
-- ============================================================

CREATE TABLE budget_alerts (
    alert_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    budget_id BIGINT NOT NULL,
    alert_threshold NUMERIC(5,2) NOT NULL DEFAULT 80
        CHECK (alert_threshold > 0 AND alert_threshold <= 100),
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_budget_alerts_budget_owner
        FOREIGN KEY (user_id, budget_id)
        REFERENCES budgets(user_id, budget_id)
        ON DELETE CASCADE
);

-- ============================================================
-- TABLE 14: NOTIFICATIONS
-- ============================================================

CREATE TABLE notifications (
    notification_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    notification_type VARCHAR(30) NOT NULL DEFAULT 'general',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_notifications_user
        FOREIGN KEY (user_id)
        REFERENCES app_users(user_id)
        ON DELETE CASCADE
);

-- ============================================================
-- TABLE 15: AUDIT LOGS
-- ============================================================

CREATE TABLE audit_logs (
    audit_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT,
    table_name VARCHAR(100) NOT NULL,
    record_id BIGINT,
    action VARCHAR(20) NOT NULL
        CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
    changed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,

    CONSTRAINT fk_audit_logs_user
        FOREIGN KEY (user_id)
        REFERENCES app_users(user_id)
        ON DELETE SET NULL
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX idx_transactions_user_date
    ON transactions(user_id, transaction_date DESC);

CREATE INDEX idx_transactions_user_category
    ON transactions(user_id, category_id);

CREATE INDEX idx_transactions_user_type_date
    ON transactions(user_id, transaction_type, transaction_date);

CREATE INDEX idx_budgets_user_month
    ON budgets(user_id, month_start);

CREATE INDEX idx_categories_user_type
    ON categories(user_id, category_type);

CREATE INDEX idx_recurring_due_date
    ON recurring_transactions(user_id, next_due_date)
    WHERE is_active = TRUE;

CREATE INDEX idx_notifications_user_unread
    ON notifications(user_id, created_at DESC)
    WHERE is_read = FALSE;

COMMIT;
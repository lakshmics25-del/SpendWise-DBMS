-- SpendWise: PostgreSQL Schema (database/schema.sql)
CREATE TABLE IF NOT EXISTS users (
    user_id     SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL CHECK (LENGTH(TRIM(name)) > 0),
    email       VARCHAR(150) UNIQUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
    category_id SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL,
    name        VARCHAR(60) NOT NULL CHECK (LENGTH(TRIM(name)) > 0),
    type        VARCHAR(10) NOT NULL CHECK (type IN ('income', 'expense')),
    description VARCHAR(255),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_categories_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
    CONSTRAINT uq_categories_user_name_type UNIQUE (user_id, name, type),
    CONSTRAINT uq_categories_id_type UNIQUE (category_id, type)
);

CREATE TABLE IF NOT EXISTS transactions (
    transaction_id   SERIAL PRIMARY KEY,
    user_id          INTEGER NOT NULL,
    category_id      INTEGER NOT NULL,
    type             VARCHAR(10) NOT NULL CHECK (type IN ('income', 'expense')),
    amount           NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    description      VARCHAR(255) NOT NULL CHECK (LENGTH(TRIM(description)) > 0),
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    payment_method   VARCHAR(30) NOT NULL DEFAULT 'UPI'
        CHECK (payment_method IN ('UPI', 'Cash', 'Debit Card', 'Credit Card', 'Net Banking', 'Bank Transfer')),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_transactions_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
    CONSTRAINT fk_transactions_category FOREIGN KEY (category_id) REFERENCES categories (category_id) ON DELETE RESTRICT,
    CONSTRAINT fk_transactions_category_type FOREIGN KEY (category_id, type) REFERENCES categories (category_id, type) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS budgets (
    budget_id    SERIAL PRIMARY KEY,
    user_id      INTEGER NOT NULL,
    category_id  INTEGER NOT NULL,
    month        INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
    year         INTEGER NOT NULL CHECK (year BETWEEN 2000 AND 2100),
    limit_amount NUMERIC(12, 2) NOT NULL CHECK (limit_amount > 0),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_budgets_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
    CONSTRAINT fk_budgets_category FOREIGN KEY (category_id) REFERENCES categories (category_id) ON DELETE RESTRICT,
    CONSTRAINT uq_budgets_user_cat_period UNIQUE (user_id, category_id, month, year)
);

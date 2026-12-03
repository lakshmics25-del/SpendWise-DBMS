# SpendWise — Relational Database Design

## 1. Entity Overview & Relationships

SpendWise uses **four normalized relational tables** in PostgreSQL:

1. **`users`**: Stores the application user profile (seeded with 1 demo user for the single-user micro project).
2. **`categories`**: Stores user-defined income and expense classifications (e.g., Salary, Food, Transport).
3. **`transactions`**: Stores individual financial inflows and outflows linked to a user and category.
4. **`budgets`**: Stores monthly spending caps per expense category for a specific month and year.

### Cardinality & Relationship Rules
- **Users $\rightarrow$ Categories (`1 : N`)**: One user owns many categories. Each category belongs to exactly one user (`NOT NULL`).
- **Users $\rightarrow$ Transactions (`1 : N`)**: One user records many transactions. Each transaction belongs to exactly one user (`NOT NULL`).
- **Users $\rightarrow$ Budgets (`1 : N`)**: One user defines many monthly budgets. Each budget belongs to exactly one user (`NOT NULL`).
- **Categories $\rightarrow$ Transactions (`1 : N`)**: One category classifies zero or many transactions. Deleting a category with existing transactions is blocked (`ON DELETE RESTRICT`).
- **Categories $\rightarrow$ Budgets (`1 : N`)**: One expense category can have zero or many monthly budget rows (at most one per `(user_id, category_id, month, year)`). Deleting a category with existing budgets is blocked (`ON DELETE RESTRICT`).

## 2. Data Dictionary

### Table 1: `users`
| Column | Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `user_id` | `SERIAL` | `PRIMARY KEY` | Auto-increment | Unique user identifier |
| `name` | `VARCHAR(100)` | `NOT NULL`, `CHECK (LENGTH(TRIM(name)) > 0)` | — | User display name |
| `email` | `VARCHAR(150)` | `UNIQUE` | `NULL` | Optional email address |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Row creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Last update timestamp |

### Table 2: `categories`
| Column | Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `category_id` | `SERIAL` | `PRIMARY KEY` | Auto-increment | Unique category identifier |
| `user_id` | `INTEGER` | `NOT NULL`, `FK -> users(user_id) ON DELETE CASCADE` | — | Owner of the category |
| `name` | `VARCHAR(60)` | `NOT NULL`, `CHECK (LENGTH(TRIM(name)) > 0)` | — | Category label (e.g., `Food`) |
| `type` | `VARCHAR(10)` | `NOT NULL`, `CHECK (type IN ('income', 'expense'))` | — | Flow direction |
| `description` | `VARCHAR(255)` | Nullable | `NULL` | Optional helper note |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Row creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Last update timestamp |

- **Unique Constraints:**
  - `uq_categories_user_name_type UNIQUE (user_id, name, type)` — Prevents duplicate category names within the same type for a user (allows `"Bonus"` as income and `"Bonus"` if ever needed, while blocking two `"Food"` expense categories).
  - `uq_categories_id_type UNIQUE (category_id, type)` — Supports composite foreign key validation from `transactions`.

### Table 3: `transactions`
| Column | Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `transaction_id` | `SERIAL` | `PRIMARY KEY` | Auto-increment | Unique transaction identifier |
| `user_id` | `INTEGER` | `NOT NULL`, `FK -> users(user_id) ON DELETE CASCADE` | — | Transaction owner |
| `category_id` | `INTEGER` | `NOT NULL`, `FK -> categories(category_id) ON DELETE RESTRICT` | — | Associated category |
| `type` | `VARCHAR(10)` | `NOT NULL`, `CHECK (type IN ('income', 'expense'))` | — | Must match `categories.type` |
| `amount` | `NUMERIC(12,2)` | `NOT NULL`, `CHECK (amount > 0)` | — | Positive amount in INR (`₹`) |
| `description` | `VARCHAR(255)` | `NOT NULL`, `CHECK (LENGTH(TRIM(description)) > 0)` | — | Note/title of transaction |
| `transaction_date` | `DATE` | `NOT NULL` | `CURRENT_DATE` | Calendar date of transaction |
| `payment_method` | `VARCHAR(30)` | `CHECK (payment_method IN ('UPI', 'Cash', 'Debit Card', 'Credit Card', 'Net Banking', 'Bank Transfer'))` | `'UPI'` | Mode of payment |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Row creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Last update timestamp |

- **Composite Foreign Key:** `fk_transactions_category_type FOREIGN KEY (category_id, type) REFERENCES categories(category_id, type) ON DELETE RESTRICT` guarantees at the database layer that `transactions.type` always matches `categories.type`.

### Table 4: `budgets`
| Column | Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `budget_id` | `SERIAL` | `PRIMARY KEY` | Auto-increment | Unique budget identifier |
| `user_id` | `INTEGER` | `NOT NULL`, `FK -> users(user_id) ON DELETE CASCADE` | — | Budget owner |
| `category_id` | `INTEGER` | `NOT NULL`, `FK -> categories(category_id) ON DELETE RESTRICT` | — | Target expense category |
| `month` | `INTEGER` | `NOT NULL`, `CHECK (month BETWEEN 1 AND 12)` | — | Calendar month (`1`–`12`) |
| `year` | `INTEGER` | `NOT NULL`, `CHECK (year BETWEEN 2000 AND 2100)` | — | Four-digit calendar year |
| `limit_amount` | `NUMERIC(12,2)` | `NOT NULL`, `CHECK (limit_amount > 0)` | — | Monthly spending limit in INR (`₹`) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Row creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Last update timestamp |

- **Unique Constraint:** `uq_budgets_user_cat_period UNIQUE (user_id, category_id, month, year)` — Ensures only one budget limit exists per category for a given month and year.

## 3. Why a Separate `budgets` Table?
Storing budget limits inside `categories` would only support a single static budget across all time, overwriting history whenever a user adjusts next month's limit. Storing limits inside `transactions` would violate 3NF and fail when a category has ₹0 spent in a month. A separate `budgets` table models the `(user, category, month, year)` grain cleanly, allowing historical budget-vs-actual tracking across months without data duplication.
# SpendWise — Database Normalization (1NF, 2NF, 3NF)

## 1. Unnormalized Form (UNF) Starting Point
Imagine storing all SpendWise records in a single flat spreadsheet (`expense_sheet`):

`expense_sheet(user_id, user_name, user_email, category_name, category_type, category_desc, budget_month, budget_year, monthly_limit, transaction_list)`

This design suffers from **insertion anomalies** (cannot create a new category or set a budget before recording a transaction), **update anomalies** (renaming `"Food"` to `"Food & Dining"` requires updating hundreds of rows), and **deletion anomalies** (deleting the sole transaction in a category erases the category and its budget).

---

## 2. First Normal Form (1NF)
**Definition:** A relation is in 1NF if every attribute contains only atomic (indivisible) values, there are no repeating groups or multi-valued columns, and every row is uniquely identifiable.

**How SpendWise satisfies 1NF:**
- Instead of storing a comma-separated `transaction_list` inside a user or category row, each financial event is stored as a separate row in `transactions` with a unique primary key (`transaction_id`).
- Composite dates are split cleanly where needed (`transaction_date` as an atomic `DATE` in `transactions`, and atomic integer `month` and `year` attributes in `budgets`).
- Every column holds a single scalar value (`NUMERIC(12,2)`, `VARCHAR`, `INTEGER`, `DATE`, `TIMESTAMPTZ`).

---

## 3. Second Normal Form (2NF)
**Definition:** A relation is in 2NF if it is in 1NF and every non-prime attribute is **fully functionally dependent** on the entire candidate key (no partial dependencies on a proper subset of a composite key).

**How SpendWise satisfies 2NF:**
- All four tables (`users`, `categories`, `transactions`, `budgets`) use single-column surrogate primary keys (`user_id`, `category_id`, `transaction_id`, `budget_id`), so partial dependency on the primary key is structurally impossible.
- Even when examining **natural composite candidate keys**:
  - In `categories`, the natural candidate key is `(user_id, name, type)`. Its non-prime attributes (`description`, `created_at`, `updated_at`) depend on the full combination of user, category name, and type—not on `user_id` or `name` alone.
  - In `budgets`, the natural candidate key is `(user_id, category_id, month, year)`. The `limit_amount` depends on all four attributes together (the specific user's limit for that specific category in that specific month and year).

---

## 4. Third Normal Form (3NF)
**Definition:** A relation is in 3NF if it is in 2NF and no non-prime attribute is **transitively dependent** on any candidate key (i.e., non-key attributes do not determine other non-key attributes).

**Transitive Dependencies Eliminated in SpendWise:**
1. **User details separated into `users`:**
   - If `user_name` and `user_email` were stored in `transactions`, we would have `transaction_id -> user_id -> user_name, user_email`. Moving user profile attributes to `users` removes this transitive dependency.
2. **Category metadata separated into `categories`:**
   - If `category_name` and `category_description` were stored in `transactions`, we would have `transaction_id -> category_id -> category_name, category_description`. Storing them once in `categories` eliminates duplication and update anomalies.
3. **Monthly limits separated into `budgets`:**
   - Storing `limit_amount` inside `transactions` would create `transaction_id -> (user_id, category_id, month, year) -> limit_amount`. Moving limits to `budgets` isolates budget rules from individual transaction rows.
4. **No derived `total_spent` column in `budgets` or `categories`:**
   - Storing `total_spent` directly in `budgets` would depend transitively on rows in `transactions` and risk stale balances whenever a transaction is inserted, edited, or deleted. Instead, actual spending is computed dynamically via `SUM(transactions.amount)` in SQL queries and views.

---

## 5. Complete Functional Dependencies & Candidate Keys

### `users`
- **Primary Key:** `user_id`
- **Candidate Keys:** `{user_id}`, `{email}` (when non-null)
- **Functional Dependencies:**
  - `user_id -> name, email, created_at, updated_at`

### `categories`
- **Primary Key:** `category_id`
- **Candidate Keys:** `{category_id}`, `{user_id, name, type}`
- **Functional Dependencies:**
  - `category_id -> user_id, name, type, description, created_at, updated_at`
  - `(user_id, name, type) -> category_id, description, created_at, updated_at`

### `transactions`
- **Primary Key:** `transaction_id`
- **Candidate Keys:** `{transaction_id}`
- **Functional Dependencies:**
  - `transaction_id -> user_id, category_id, type, amount, description, transaction_date, payment_method, created_at, updated_at`

### `budgets`
- **Primary Key:** `budget_id`
- **Candidate Keys:** `{budget_id}`, `{user_id, category_id, month, year}`
- **Functional Dependencies:**
  - `budget_id -> user_id, category_id, month, year, limit_amount, created_at, updated_at`
  - `(user_id, category_id, month, year) -> budget_id, limit_amount, created_at, updated_at`
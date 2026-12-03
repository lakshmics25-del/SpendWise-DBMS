# SpendWise — College DBMS Assignment Requirements Mapping

| # | DBMS Syllabus / Assignment Requirement | Where Implemented in SpendWise | Status |
| :--- | :--- | :--- | :--- |
| 1 | **ER Diagram** (entities, attributes, PK/FK, cardinalities) | `database/er-diagram.mmd` (4 entities, 1:N relationships, PK/FK/UK annotations) | Source complete; PNG export instructions provided |
| 2 | **Normalization through 3NF** (1NF, 2NF, 3NF, functional dependencies) | `docs/normalization.md` (step-by-step UNF $\rightarrow$ 3NF proof + FDs & candidate keys) | Complete |
| 3 | **CRUD Operations** (`INSERT`, `SELECT`, `UPDATE`, `DELETE`) | `database/queries.sql` Section A (`A1–A7`) + REST endpoints in `docs/api-database-contract.md` | SQL complete (UI/API wired by Members 2 & 3) |
| 4 | **SQL Constraints & Keys** (`PK`, `FK`, `UNIQUE`, `CHECK`, `NOT NULL`) | `database/schema.sql` (`NUMERIC(12,2)`, composite FK `(category_id, type)`, `ON DELETE RESTRICT`) | Complete |
| 5 | **Joins** (`INNER JOIN`, `LEFT JOIN`, multi-table joins) | `database/queries.sql` Section C (`C1` 3-table inner join, `C2` left join with `COALESCE`, `C3` budget-vs-actual) | Complete |
| 6 | **Subqueries** (scalar, derived table, correlated subqueries) | `database/queries.sql` Section D (`D1` above-average expense, `D2` above-average category, `D3` over-budget categories) | Complete |
| 7 | **Aggregate Functions** (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) | `database/queries.sql` Section E (`E1`, `E2`) & Section F (`F1–F12`) | Complete |
| 8 | **Database Views** (`CREATE VIEW`) | `database/views.sql` (`vw_category_expense_summary`, `vw_monthly_financial_summary`, `vw_budget_vs_actual`) | Complete |
| 9 | **Data Analysis & Reports** | `database/queries.sql` Section F (12 analytics queries) + `database/sql-analytics-examples.md` | Complete |
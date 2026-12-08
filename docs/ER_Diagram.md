erDiagram
    APP_USERS ||--o{ FINANCIAL_ACCOUNTS : owns
    APP_USERS ||--o{ CATEGORIES : defines
    APP_USERS ||--o{ TRANSACTIONS : records
    APP_USERS ||--o{ BUDGETS : sets
    APP_USERS ||--o{ SAVINGS_GOALS : tracks
    APP_USERS ||--o{ RECURRING_TRANSACTIONS : schedules
    APP_USERS ||--o{ NOTIFICATIONS : receives
    APP_USERS ||--o{ AUDIT_LOGS : generates

    CATEGORIES ||--o{ TRANSACTIONS : categorizes
    CATEGORIES ||--o{ BUDGETS : limits
    CATEGORIES ||--o{ RECURRING_TRANSACTIONS : classifies
    FINANCIAL_ACCOUNTS ||--o{ TRANSACTIONS : settles

    APP_USERS {
        int user_id PK
        string full_name
        string email UK
        string password_hash
        string currency_code
        boolean onboarding_completed
    }
    FINANCIAL_ACCOUNTS {
        int account_id PK
        int user_id FK
        string account_name
        string account_type
        string institution
        numeric opening_balance
    }
    CATEGORIES {
        int category_id PK
        int user_id FK
        string name
        string category_type
        string color
    }
    TRANSACTIONS {
        int transaction_id PK
        int user_id FK
        int category_id FK
        int account_id FK
        string transaction_type
        numeric amount
        string description
        date transaction_date
        string payment_method
    }
    BUDGETS {
        int budget_id PK
        int user_id FK
        int category_id FK
        date month_start
        numeric amount
    }
    SAVINGS_GOALS {
        int goal_id PK
        int user_id FK
        string goal_name
        numeric target_amount
        numeric current_amount
        date target_date
    }
    RECURRING_TRANSACTIONS {
        int recurring_id PK
        int user_id FK
        int category_id FK
        int account_id FK
        string description
        numeric amount
        string frequency
        date next_due_date
    }
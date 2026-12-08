import { Router } from 'express';
import { pool, query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// GET /api/workspace/bootstrap (Loads full state from SQL Views & Tables)
router.get('/bootstrap', async (req, res) => {
  const userId = req.user.user_id;
  try {
    const [
      categories,
      accounts,
      merchants,
      paymentMethods,
      budgetsVsActual,
      monthlySummary,
      categorySummary,
      goals,
      recurring,
      notifications,
      auditLogs,
    ] = await Promise.all([
      query('SELECT * FROM categories WHERE user_id = $1 ORDER BY category_id', [userId]),
      query('SELECT * FROM financial_accounts WHERE user_id = $1 ORDER BY account_id', [userId]),
      query('SELECT * FROM merchants WHERE user_id = $1 ORDER BY merchant_name', [userId]),
      query('SELECT * FROM payment_methods WHERE user_id = $1 AND is_active = TRUE', [userId]),
      query('SELECT * FROM vw_budget_vs_actual WHERE user_id = $1 ORDER BY percentage_used DESC', [userId]),
      query('SELECT * FROM vw_monthly_financial_summary WHERE user_id = $1 ORDER BY month_start ASC', [userId]),
      query('SELECT * FROM vw_category_expense_summary WHERE user_id = $1 ORDER BY total_expense DESC', [userId]),
      query('SELECT * FROM savings_goals WHERE user_id = $1 ORDER BY goal_id', [userId]),
      query('SELECT * FROM recurring_transactions WHERE user_id = $1 ORDER BY next_due_date ASC', [userId]),
      query('SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20', [userId]),
      query('SELECT * FROM audit_logs WHERE user_id = $1 ORDER BY changed_at DESC LIMIT 25', [userId]),
    ]);

    res.json({
      categories: categories.rows,
      accounts: accounts.rows,
      merchants: merchants.rows,
      payment_methods: paymentMethods.rows,
      budget_vs_actual: budgetsVsActual.rows,
      monthly_summary: monthlySummary.rows,
      category_summary: categorySummary.rows,
      savings_goals: goals.rows,
      recurring_transactions: recurring.rows,
      notifications: notifications.rows,
      audit_logs: auditLogs.rows,
    });
  } catch (err) {
    console.error('Workspace bootstrap error:', err);
    res.status(500).json({ error: 'Failed to load financial workspace' });
  }
});

// GET /api/workspace/categories/:id/analytics (Weekly & Monthly drill-down)
router.get('/categories/:id/analytics', async (req, res) => {
  const userId = req.user.user_id;
  const categoryId = req.params.id;

  try {
    const [weekly, monthly, byPaymentMethod] = await Promise.all([
      query(
        `SELECT DATE_TRUNC('week', transaction_date)::DATE AS week_start,
                SUM(amount)::NUMERIC(14,2) AS total,
                COUNT(*) AS count
         FROM transactions
         WHERE user_id = $1 AND category_id = $2
         GROUP BY 1 ORDER BY 1 ASC`,
        [userId, categoryId]
      ),
      query(
        `SELECT DATE_TRUNC('month', transaction_date)::DATE AS month_start,
                SUM(amount)::NUMERIC(14,2) AS total,
                COUNT(*) AS count
         FROM transactions
         WHERE user_id = $1 AND category_id = $2
         GROUP BY 1 ORDER BY 1 ASC`,
        [userId, categoryId]
      ),
      query(
        `SELECT payment_method, SUM(amount)::NUMERIC(14,2) AS total, COUNT(*) AS count
         FROM transactions
         WHERE user_id = $1 AND category_id = $2
         GROUP BY payment_method ORDER BY total DESC`,
        [userId, categoryId]
      ),
    ]);

    res.json({
      weekly: weekly.rows,
      monthly: monthly.rows,
      payment_methods: byPaymentMethod.rows,
    });
  } catch (err) {
    console.error('Category analytics error:', err);
    res.status(500).json({ error: 'Failed to load category analytics' });
  }
});

// POST /api/workspace/goals/:id/contribute (Atomic goal contribution)
router.post('/goals/:id/contribute', async (req, res) => {
  const userId = req.user.user_id;
  const goalId = req.params.id;
  const { amount, notes = 'Goal contribution' } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      `INSERT INTO goal_contributions (user_id, goal_id, amount, notes)
       VALUES ($1, $2, $3, $4)`,
      [userId, goalId, Number(amount), notes]
    );

    const updatedGoal = await client.query(
      `UPDATE savings_goals
       SET current_amount = current_amount + $1,
           status = CASE WHEN current_amount + $1 >= target_amount THEN 'completed' ELSE status END,
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $2 AND goal_id = $3
       RETURNING *`,
      [Number(amount), userId, goalId]
    );

    await client.query('COMMIT');
    res.json(updatedGoal.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Goal contribution error:', err);
    res.status(500).json({ error: 'Failed to log goal contribution' });
  } finally {
    client.release();
  }
});

// PUT /api/workspace/budgets (Upsert monthly category budget)
router.put('/budgets', async (req, res) => {
  const userId = req.user.user_id;
  const { category_id, month_start, amount } = req.body;

  try {
    const result = await query(
      `INSERT INTO budgets (user_id, category_id, month_start, amount)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, category_id, month_start)
       DO UPDATE SET amount = EXCLUDED.amount, updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [userId, category_id, month_start, Number(amount)]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Budget upsert error:', err);
    res.status(500).json({ error: 'Failed to update budget' });
  }
});

export default router;
import { Router } from 'express';
import { pool, query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// GET /api/transactions
router.get('/', async (req, res) => {
  const userId = req.user.user_id;
  try {
    const result = await query(
      `SELECT
         t.*,
         c.name AS category_name,
         c.color AS category_color,
         c.icon AS category_icon,
         a.account_name,
         m.merchant_name,
         COALESCE(
           ARRAY_AGG(g.tag_name) FILTER (WHERE g.tag_name IS NOT NULL),
           '{}'
         ) AS tags
       FROM transactions t
       JOIN categories c ON c.category_id = t.category_id AND c.user_id = t.user_id
       LEFT JOIN financial_accounts a ON a.account_id = t.account_id AND a.user_id = t.user_id
       LEFT JOIN merchants m ON m.merchant_id = t.merchant_id AND m.user_id = t.user_id
       LEFT JOIN transaction_tags tt ON tt.transaction_id = t.transaction_id AND tt.user_id = t.user_id
       LEFT JOIN tags g ON g.tag_id = tt.tag_id AND g.user_id = t.user_id
       WHERE t.user_id = \$1
       GROUP BY t.transaction_id, c.name, c.color, c.icon, a.account_name, m.merchant_name
       ORDER BY t.transaction_date DESC, t.transaction_id DESC`,
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Fetch transactions error:', err);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// POST /api/transactions
router.post('/', async (req, res) => {
  const userId = req.user.user_id;
  const {
    category_id,
    transaction_type,
    amount,
    description,
    transaction_date,
    transaction_time = '12:00',
    payment_method = 'UPI',
    account_id,
    merchant_id = null,
    tags = [],
  } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const txRes = await client.query(
      `INSERT INTO transactions
       (user_id, category_id, transaction_type, amount, description, transaction_date, transaction_time, payment_method, account_id, merchant_id)
       VALUES (\$1, \$2, \$3, \$4, \$5, \$6, \$7, \$8, \$9, \$10)
       RETURNING *`,
      [
        userId,
        category_id,
        transaction_type,
        Number(amount),
        description.trim(),
        transaction_date,
        transaction_time,
        payment_method,
        account_id || null,
        merchant_id || null,
      ]
    );
    const created = txRes.rows[0];

    for (const tagName of tags) {
      if (!tagName?.trim()) continue;
      const tagRes = await client.query(
        `INSERT INTO tags (user_id, tag_name)
         VALUES (\$1, \$2)
         ON CONFLICT (user_id, tag_name) DO UPDATE SET tag_name = EXCLUDED.tag_name
         RETURNING tag_id`,
        [userId, tagName.trim()]
      );
      await client.query(
        `INSERT INTO transaction_tags (user_id, transaction_id, tag_id)
         VALUES (\$1, \$2, \$3) ON CONFLICT DO NOTHING`,
        [userId, created.transaction_id, tagRes.rows[0].tag_id]
      );
    }

    await client.query(
      `INSERT INTO audit_logs (user_id, table_name, record_id, action, details)
       VALUES (\$1, 'transactions', \$2, 'INSERT', \$3::jsonb)`,
      [
        userId,
        created.transaction_id,
        JSON.stringify({ description: created.description, amount: created.amount, type: created.transaction_type }),
      ]
    );

    await client.query('COMMIT');
    res.status(201).json(created);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Create transaction error:', err);
    res.status(500).json({ error: 'Failed to create transaction' });
  } finally {
    client.release();
  }
});

// PUT /api/transactions/:id
router.put('/:id', async (req, res) => {
  const userId = req.user.user_id;
  const txId = req.params.id;
  const { category_id, transaction_type, amount, description, transaction_date, payment_method, account_id } = req.body;

  try {
    const result = await query(
      `UPDATE transactions
       SET category_id = \$1,
           transaction_type = \$2,
           amount = \$3,
           description = \$4,
           transaction_date = \$5,
           payment_method = \$6,
           account_id = \$7,
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = \$8 AND transaction_id = \$9
       RETURNING *`,
      [category_id, transaction_type, Number(amount), description, transaction_date, payment_method, account_id || null, userId, txId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    await query(
      `INSERT INTO audit_logs (user_id, table_name, record_id, action, details)
       VALUES (\$1, 'transactions', \$2, 'UPDATE', \$3::jsonb)`,
      [userId, txId, JSON.stringify({ description, amount })]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Update transaction error:', err);
    res.status(500).json({ error: 'Failed to update transaction' });
  }
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res) => {
  const userId = req.user.user_id;
  const txId = req.params.id;

  try {
    const deleted = await query(
      'DELETE FROM transactions WHERE user_id = $1 AND transaction_id = $2 RETURNING *',
      [userId, txId]
    );
    if (deleted.rows.length === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    await query(
      `INSERT INTO audit_logs (user_id, table_name, record_id, action, details)
       VALUES (\$1, 'transactions', \$2, 'DELETE', \$3::jsonb)`,
      [userId, txId, JSON.stringify({ description: deleted.rows[0].description, amount: deleted.rows[0].amount })]
    );

    res.json({ deleted: true, transaction_id: Number(txId) });
  } catch (err) {
    console.error('Delete transaction error:', err);
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
});

export default router;
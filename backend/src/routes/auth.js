import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { pool, query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

dotenv.config();

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'Srinivas@76';

const DEFAULT_CATEGORIES = [
  ['Salary', 'income', '#16a34a', 'wallet'],
  ['Freelance', 'income', '#0d9488', 'laptop'],
  ['Food', 'expense', '#f97316', 'utensils'],
  ['Transport', 'expense', '#3b82f6', 'bus'],
  ['Shopping', 'expense', '#a855f7', 'shopping-bag'],
  ['Bills', 'expense', '#ef4444', 'receipt'],
  ['Health', 'expense', '#ec4899', 'heart-pulse'],
  ['Education', 'expense', '#6366f1', 'book-open'],
  ['Entertainment', 'expense', '#eab308', 'clapperboard'],
  ['Other', 'expense', '#64748b', 'circle'],
];

const DEFAULT_PAYMENT_METHODS = [
  ['UPI', 'digital'],
  ['Cash', 'cash'],
  ['Card', 'card'],
  ['Bank Transfer', 'bank'],
];

function signToken(user) {
  return jwt.sign(
    { user_id: user.user_id, email: user.email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { full_name, email, password, currency_code = 'INR' } = req.body;
  if (!full_name || !email || !password) {
    return res.status(400).json({ error: 'Full name, email, and password are required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const existing = await client.query('SELECT user_id FROM app_users WHERE email = $1', [email.toLowerCase().trim()]);
    if (existing.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userRes = await client.query(
      `INSERT INTO app_users (full_name, email, password_hash, currency_code, onboarding_completed)
       VALUES ($1, $2, $3, $4, FALSE)
       RETURNING user_id, full_name, email, currency_code, onboarding_completed, created_at`,
      [full_name.trim(), email.toLowerCase().trim(), passwordHash, currency_code]
    );
    const newUser = userRes.rows[0];

    for (const [name, type, color, icon] of DEFAULT_CATEGORIES) {
      await client.query(
        `INSERT INTO categories (user_id, name, category_type, color, icon)
         VALUES ($1, $2, $3, $4, $5)`,
        [newUser.user_id, name, type, color, icon]
      );
    }

    for (const [methodName, methodType] of DEFAULT_PAYMENT_METHODS) {
      await client.query(
        `INSERT INTO payment_methods (user_id, method_name, method_type)
         VALUES ($1, $2, $3)`,
        [newUser.user_id, methodName, methodType]
      );
    }

    await client.query(
      `INSERT INTO notifications (user_id, title, message, notification_type)
       VALUES ($1, 'Welcome to SpendWise', 'Complete your quick account setup to start tracking your finances.', 'general')`,
      [newUser.user_id]
    );

    await client.query('COMMIT');
    const token = signToken(newUser);
    res.status(201).json({ user: newUser, token });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Register error:', err);
    res.status(500).json({ error: 'Failed to create account' });
  } finally {
    client.release();
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const isShowcaseEmail =
    normalizedEmail === 'aarav.sharma@spendwise.io' || normalizedEmail === 'demo@spendwise.local';

  try {
    let result = await query(
      `SELECT user_id, full_name, email, password_hash, currency_code, onboarding_completed, created_at
       FROM app_users WHERE email = $1`,
      [normalizedEmail]
    );

    // Fallback to the first seeded showcase user if either demo email is used
    if (result.rows.length === 0 && isShowcaseEmail) {
      result = await query(
        `SELECT user_id, full_name, email, password_hash, currency_code, onboarding_completed, created_at
         FROM app_users WHERE email IN ('aarav.sharma@spendwise.io', 'demo@spendwise.local')
         ORDER BY user_id ASC LIMIT 1`
      );
    }

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = result.rows[0];

    // Allow instant demo sign-in for the showcase profile
    if (!isShowcaseEmail && user.password_hash) {
      const valid = await bcrypt.compare(password || '', user.password_hash);
      if (!valid) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }
    }

    delete user.password_hash;
    const token = signToken(user);
    res.json({ user, token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Failed to sign in' });
  }
});

// POST /api/auth/onboarding (Atomic 3-Step Setup Wizard)
router.post('/onboarding', requireAuth, async (req, res) => {
  const userId = req.user.user_id;
  const { bank, salary, initialExpenses = [] } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const accRes = await client.query(
      `INSERT INTO financial_accounts (user_id, account_name, account_type, institution, opening_balance, account_color)
       VALUES ($1, $2, $3, $4, $5, '#14b8a6')
       RETURNING account_id`,
      [
        userId,
        bank?.account_name || 'Primary Bank',
        bank?.account_type || 'bank',
        bank?.institution || 'My Bank',
        Number(bank?.opening_balance || 0),
      ]
    );
    const primaryAccountId = accRes.rows[0].account_id;

    const catRes = await client.query(
      'SELECT category_id, name, category_type FROM categories WHERE user_id = $1',
      [userId]
    );
    const catMap = Object.fromEntries(catRes.rows.map((c) => [c.name.toLowerCase(), c]));

    if (salary && Number(salary.amount) > 0 && catMap.salary) {
      const salaryDate = salary.credit_date || new Date().toISOString().slice(0, 10);
      const nextMonth = new Date(salaryDate);
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      const recRes = await client.query(
        `INSERT INTO recurring_transactions
         (user_id, category_id, account_id, description, transaction_type, amount, payment_method, frequency, next_due_date)
         VALUES ($1, $2, $3, $4, 'income', $5, 'Bank Transfer', 'monthly', $6)
         RETURNING recurring_id`,
        [
          userId,
          catMap.salary.category_id,
          primaryAccountId,
          salary.source || 'Monthly Salary',
          Number(salary.amount),
          nextMonth.toISOString().slice(0, 10),
        ]
      );

      await client.query(
        `INSERT INTO transactions
         (user_id, category_id, transaction_type, amount, description, transaction_date, transaction_time, payment_method, account_id, recurring_id)
         VALUES ($1, $2, 'income', $3, $4, $5, '09:00', 'Bank Transfer', $6, $7)`,
        [
          userId,
          catMap.salary.category_id,
          Number(salary.amount),
          salary.source || 'Monthly Salary',
          salaryDate,
          primaryAccountId,
          recRes.rows[0].recurring_id,
        ]
      );
    }

    for (const exp of initialExpenses) {
      if (!exp.description || Number(exp.amount) <= 0) continue;
      const cat = catMap[(exp.category || 'other').toLowerCase()] || catMap.other;
      await client.query(
        `INSERT INTO transactions
         (user_id, category_id, transaction_type, amount, description, transaction_date, payment_method, account_id)
         VALUES ($1, $2, 'expense', $3, $4, $5, $6, $7)`,
        [
          userId,
          cat.category_id,
          Number(exp.amount),
          exp.description.trim(),
          exp.date || new Date().toISOString().slice(0, 10),
          exp.payment_method || 'UPI',
          primaryAccountId,
        ]
      );
    }

    const updatedUser = await client.query(
      `UPDATE app_users
       SET onboarding_completed = TRUE, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $1
       RETURNING user_id, full_name, email, currency_code, onboarding_completed, created_at`,
      [userId]
    );

    await client.query('COMMIT');
    res.json({ user: updatedUser.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Onboarding error:', err);
    res.status(500).json({ error: 'Failed to save initial setup' });
  } finally {
    client.release();
  }
});

// PATCH /api/auth/profile
router.patch('/profile', requireAuth, async (req, res) => {
  const { full_name, email, currency_code } = req.body;
  try {
    const result = await query(
      `UPDATE app_users
       SET full_name = COALESCE($1, full_name),
           email = COALESCE($2, email),
           currency_code = COALESCE($3, currency_code),
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $4
       RETURNING user_id, full_name, email, currency_code, onboarding_completed, created_at`,
      [full_name, email?.toLowerCase().trim(), currency_code, req.user.user_id]
    );
    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;
import 'dotenv/config';
import { Router } from 'express';
import multer from 'multer';
import * as XLSX from 'xlsx';
import { GoogleGenAI } from '@google/genai';
import { pool, query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const apiKey = process.env.GEMINI_API_KEY?.trim();
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const SYMBOLS = { INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'AED ', SGD: 'S$' };
const fmt = (amt, code = 'INR') => `${SYMBOLS[code] || '₹'}${Number(amt || 0).toLocaleString('en-IN')}`;

function parseNaturalExpense(message, categories) {
  const amountMatch = message.match(/(?:₹|rs\.?\s*|\$)?\s*(\d+(?:\.\d{1,2})?)/i);
  if (!amountMatch) return null;

  const expenseWords = ['spent', 'paid', 'bought', 'add', 'record', 'expense'];
  if (!expenseWords.some((w) => message.toLowerCase().includes(w))) return null;

  const matchedCat = categories.find(
    (c) => c.category_type === 'expense' && message.toLowerCase().includes(c.name.toLowerCase())
  );
  if (!matchedCat) return null;

  const amount = parseFloat(amountMatch[1]);
  if (!amount || amount <= 0) return null;

  return {
    category: matchedCat,
    description: message.trim(),
    amount,
  };
}

// POST /api/ai/chat
router.post('/chat', async (req, res) => {
  const userId = req.user.user_id;
  const { message } = req.body;

  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Please type a message first.' });
  }

  try {
    const [userRes, catRes] = await Promise.all([
      query('SELECT full_name, currency_code FROM app_users WHERE user_id = $1', [userId]),
      query('SELECT category_id, name, category_type FROM categories WHERE user_id = $1', [userId]),
    ]);
    const user = userRes.rows[0] || { full_name: 'Friend', currency_code: 'INR' };
    const categories = catRes.rows;
    const currency = user.currency_code || 'INR';

    // 1. Natural-language expense logging
    const parsed = parseNaturalExpense(message, categories);
    if (parsed) {
      const accRes = await query(
        'SELECT account_id FROM financial_accounts WHERE user_id = $1 ORDER BY account_id LIMIT 1',
        [userId]
      );
      const accountId = accRes.rows[0]?.account_id || null;

      const inserted = await query(
        `INSERT INTO transactions
         (user_id, category_id, transaction_type, amount, description, transaction_date, payment_method, account_id)
         VALUES ($1, $2, 'expense', $3, $4, CURRENT_DATE, 'UPI', $5)
         RETURNING transaction_id`,
        [userId, parsed.category.category_id, parsed.amount, parsed.description, accountId]
      );

      await query(
        `INSERT INTO audit_logs (user_id, table_name, record_id, action, details)
         VALUES ($1, 'transactions', $2, 'INSERT', $3::jsonb)`,
        [
          userId,
          inserted.rows[0].transaction_id,
          JSON.stringify({ description: parsed.description, amount: parsed.amount, source: 'Penny Assistant' }),
        ]
      );

      return res.json({
        reply: `Got it! Added ${fmt(parsed.amount, currency)} under "${parsed.category.name}" to your expenses.`,
        actionTaken: 'TRANSACTION_ADDED',
      });
    }

    // 2. Fetch live account records
    const [totalsRes, catSummaryRes, recentRes, budgetRes] = await Promise.all([
      query(
        `SELECT
           COALESCE(SUM(CASE WHEN transaction_type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
           COALESCE(SUM(CASE WHEN transaction_type = 'expense' THEN amount ELSE 0 END), 0) AS total_expense,
           COUNT(*) AS total_count
         FROM transactions WHERE user_id = $1`,
        [userId]
      ),
      query(
        `SELECT c.name AS category_name,
                COALESCE(SUM(t.amount), 0) AS total_expense,
                COUNT(t.transaction_id) AS transaction_count
         FROM transactions t
         JOIN categories c ON c.category_id = t.category_id AND c.user_id = t.user_id
         WHERE t.user_id = $1 AND t.transaction_type = 'expense'
         GROUP BY c.name
         ORDER BY total_expense DESC`,
        [userId]
      ),
      query(
        `SELECT t.description, t.amount, t.transaction_type, t.transaction_date, c.name AS category
         FROM transactions t
         JOIN categories c ON c.category_id = t.category_id AND c.user_id = t.user_id
         WHERE t.user_id = $1
         ORDER BY t.transaction_date DESC, t.transaction_id DESC LIMIT 6`,
        [userId]
      ),
      query(
        `SELECT c.name AS category_name, b.*
         FROM budgets b
         JOIN categories c ON c.category_id = b.category_id AND c.user_id = b.user_id
         WHERE b.user_id = $1`,
        [userId]
      ),
    ]);

    const lower = message.trim().toLowerCase();

    // 3. Instant real-time answers for common quick-tap questions
    if (lower.includes('highest category') || lower.includes('top category')) {
      const top = catSummaryRes.rows[0];
      if (!top) {
        return res.json({ reply: "You haven't recorded any expenses yet. Try adding one first!" });
      }
      const list = catSummaryRes.rows
        .slice(0, 4)
        .map((r, i) => `${i + 1}. ${r.category_name}: ${fmt(r.total_expense, currency)} (${r.transaction_count} items)`)
        .join('\n');
      return res.json({
        reply: `Your highest spending category is **${top.category_name}** at **${fmt(top.total_expense, currency)}**.\n\nTop categories:\n${list}`,
      });
    }

    if (lower === 'recent expenses' || lower.includes('recent expense') || lower.includes('recent transaction')) {
      if (!recentRes.rows.length) {
        return res.json({ reply: 'No recent transactions found yet.' });
      }
      const lines = recentRes.rows
        .map(
          (r) =>
            `• ${r.description} (${r.category}) — ${r.transaction_type === 'income' ? '+' : '-'}${fmt(r.amount, currency)}`
        )
        .join('\n');
      return res.json({
        reply: `Here are your latest transactions:\n\n${lines}`,
      });
    }

    if (!ai) {
      return res.status(503).json({
        error: 'Penny AI is currently using offline mode.',
      });
    }

    const liveFinancialContext = JSON.stringify({
      user_name: user.full_name,
      currency,
      totals: totalsRes.rows[0],
      category_breakdown: catSummaryRes.rows,
      recent_transactions: recentRes.rows,
      budgets: budgetRes.rows,
    });

    const prompt = `
You are Penny, a friendly personal money helper in SpendWise.
Use the user's ACTUAL account figures below:

ACCOUNT SNAPSHOT:
${liveFinancialContext}

User's question: ${message}

Rules:
- Use simple, everyday language. Never mention database, SQL, JSON, or technical terms.
- Be concise (3-5 short bullet points or 2 short paragraphs).
- Format all amounts in ${currency} (${SYMBOLS[currency] || '₹'}).
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
    });

    res.json({ reply: response.text || "I couldn't come up with an answer right now. Please try again!" });
  } catch (err) {
    console.error('AI chat error:', err);
    res.status(500).json({
      error: 'Penny is switching to offline helper mode.',
    });
  }
});

// POST /api/ai/upload
router.post('/upload', upload.single('file'), async (req, res) => {
  const userId = req.user.user_id;
  const autoImport = req.body.importToLedger === 'true';

  if (!req.file) {
    return res.status(400).json({ error: 'Please choose a CSV or Excel file first.' });
  }

  try {
    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const rawRows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });

    if (!rawRows.length) {
      return res.status(400).json({ error: 'That file appears to be empty.' });
    }

    const normalized = rawRows
      .map((row) => {
        const clean = {};
        for (const [k, v] of Object.entries(row)) {
          clean[k.trim().toLowerCase()] = v;
        }
        return {
          category: String(clean.category || 'Other').trim(),
          amount: parseFloat(clean.amount),
          description: String(clean.description || clean.category || 'Imported expense').trim(),
          date: clean.date ? String(clean.date).slice(0, 10) : new Date().toISOString().slice(0, 10),
          payment_method: String(clean.payment_method || 'UPI').trim(),
        };
      })
      .filter((r) => r.category && !Number.isNaN(r.amount) && r.amount > 0);

    if (!normalized.length) {
      return res.status(400).json({
        error: 'We could not find any valid expenses in that file. Make sure it has Category and Amount columns.',
      });
    }

    let totalExpenses = 0;
    const categoryTotals = {};

    for (const item of normalized) {
      totalExpenses += item.amount;
      categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount;
    }

    const highestCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Other';

    let importedCount = 0;
    if (autoImport) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const catRes = await client.query(
          'SELECT category_id, name FROM categories WHERE user_id = $1',
          [userId]
        );
        const catMap = Object.fromEntries(catRes.rows.map((c) => [c.name.toLowerCase(), c.category_id]));
        const fallbackCatId = catMap.other || catRes.rows[0]?.category_id;

        const accRes = await client.query(
          'SELECT account_id FROM financial_accounts WHERE user_id = $1 ORDER BY account_id LIMIT 1',
          [userId]
        );
        const defaultAccId = accRes.rows[0]?.account_id || null;

        for (const item of normalized) {
          const catId = catMap[item.category.toLowerCase()] || fallbackCatId;
          await client.query(
            `INSERT INTO transactions
             (user_id, category_id, transaction_type, amount, description, transaction_date, payment_method, account_id)
             VALUES ($1, $2, 'expense', $3, $4, $5, $6, $7)`,
            [userId, catId, item.amount, item.description, item.date, item.payment_method, defaultAccId]
          );
          importedCount++;
        }
        await client.query('COMMIT');
      } catch (dbErr) {
        await client.query('ROLLBACK');
        throw dbErr;
      } finally {
        client.release();
      }
    }

    res.json({
      message: autoImport
        ? `Done! Checked your file and saved ${importedCount} expenses to your account.`
        : 'Done! Checked your file.',
      filename: req.file.originalname,
      total_expenses: totalExpenses,
      total_transactions: normalized.length,
      category_totals: categoryTotals,
      highest_category: highestCategory,
      imported_count: importedCount,
    });
  } catch (err) {
    console.error('File upload analysis error:', err);
    res.status(400).json({ error: 'Could not read that file. Please check the format and try again.' });
  }
});

export default router;
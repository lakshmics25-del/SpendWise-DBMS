import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { query } from './db.js';
import authRoutes from './routes/auth.js';
import transactionRoutes from './routes/transactions.js';
import workspaceRoutes from './routes/workspace.js';
import aiRoutes from './routes/ai.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    const dbCheck = await query('SELECT NOW() AS server_time');
    res.json({ status: 'ok', database: 'Neon PostgreSQL connected', server_time: dbCheck.rows[0].server_time });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/workspace', workspaceRoutes);
app.use('/api/ai', aiRoutes);

app.listen(PORT, () => {
  console.log(`SpendWise API server running on http://localhost:\${PORT}`);
});
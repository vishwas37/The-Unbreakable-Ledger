import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateGameMasterTurn, type TurnRequestBody } from './src/server/gm.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({ ok: true, geminiConfigured: hasKey });
  });

  app.post('/api/turn', async (req, res) => {
    try {
      const body = req.body as TurnRequestBody;
      if (!body || typeof body.action !== 'string' || !body.action.trim()) {
        res.status(400).json({ error: 'Action text is required.' });
        return;
      }
      if (!body.stateSummary) {
        res.status(400).json({ error: 'Missing investigation state summary.' });
        return;
      }

      const turn = await generateGameMasterTurn(body);
      res.json(turn);
    } catch (error: unknown) {
      const err = error as Error & { statusCode?: number; status?: number };
      const status = err.statusCode || err.status || 500;
      const message =
        err?.message || 'Unable to reach the Game Master engine. Please try again.';
      console.error('[api/turn error]', message);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`The Unbreakable Ledger server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

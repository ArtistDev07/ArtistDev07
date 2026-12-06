import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { isAllowedProxyImageUrl } from './src/math.ts';
import { processContactRequest } from './src/contactEmail.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.post('/api/contact', express.json({ limit: '32kb' }), async (req, res) => {
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    if (!contentType.includes('application/json')) {
      res.status(415).setHeader('Cache-Control', 'no-store').json({ ok: false, error: 'Unsupported media type.' });
      return;
    }

    const result = await processContactRequest(
      req.method,
      req.body,
      req.headers as Record<string, string | string[] | undefined>,
      req.socket?.remoteAddress
    );

    res.status(result.status).setHeader('Cache-Control', 'no-store').json(result.body);
  });

  app.all('/api/contact', (_req, res) => {
    res.status(405).setHeader('Allow', 'POST').setHeader('Cache-Control', 'no-store').json({ ok: false, error: 'Method not allowed.' });
  });

  app.use((err: { type?: string; status?: number } | null, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.path === '/api/contact' && err && (err.status === 400 || err.status === 413 || err.type === 'entity.too.large' || err.type === 'entity.parse.failed')) {
      res.status(err.status === 413 || err.type === 'entity.too.large' ? 413 : 400)
        .setHeader('Cache-Control', 'no-store')
        .json({ ok: false, error: 'Invalid or oversized request payload.' });
      return;
    }
    next(err);
  });

  app.get('/api/image-proxy', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const parsed = isAllowedProxyImageUrl(rawUrl);
    if (!parsed) {
      res.status(400).json({ error: 'Invalid or disallowed image URL' });
      return;
    }

    try {
      const upstream = await fetch(parsed.toString(), {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; StudioPortfolioProxy/1.0)',
          Accept: 'image/*,*/*;q=0.8',
        },
        redirect: 'manual',
        signal: AbortSignal.timeout(10000),
      });

      if (!upstream.ok) {
        res.status(502).json({ error: 'Upstream image fetch failed' });
        return;
      }

      const contentType = upstream.headers.get('content-type') || '';
      if (!contentType.toLowerCase().startsWith('image/')) {
        res.status(502).json({ error: 'Upstream response is not an image' });
        return;
      }

      const buffer = Buffer.from(await upstream.arrayBuffer());
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.status(200).send(buffer);
    } catch {
      res.status(502).json({ error: 'Upstream image request timed out or failed' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();

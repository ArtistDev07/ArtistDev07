import type { IncomingMessage, ServerResponse } from 'http';
import { isAllowedProxyImageUrl } from '../src/math';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const reqUrl = req.url || '/';
  const host = req.headers.host || 'localhost';
  let rawUrl = '';
  try {
    const fullUrl = new URL(reqUrl, `https://${host}`);
    rawUrl = fullUrl.searchParams.get('url') || '';
  } catch {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Invalid request URL' }));
    return;
  }

  const parsed = isAllowedProxyImageUrl(rawUrl);
  if (!parsed) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Invalid or disallowed image URL' }));
    return;
  }

  try {
    const upstream = await fetch(parsed.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; StudioPortfolioProxy/1.0)',
        Accept: 'image/*,*/*;q=0.8',
      },
      redirect: 'manual',
      signal: AbortSignal.timeout(5000),
    });

    if (!upstream.ok) {
      res.statusCode = 502;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Upstream image fetch failed' }));
      return;
    }

    const contentType = upstream.headers.get('content-type') || '';
    if (!contentType.toLowerCase().startsWith('image/')) {
      res.statusCode = 502;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Upstream response is not an image' }));
      return;
    }

    const data = new Uint8Array(await upstream.arrayBuffer());
    res.statusCode = 200;
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, s-maxage=86400, max-age=86400');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.end(data);
  } catch {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Upstream image request timed out or failed' }));
  }
}

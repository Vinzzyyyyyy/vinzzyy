import path from 'path';
import { pathToFileURL } from 'url';

export default async function handler(req, res) {
  // 1. Ambil whitelist dari ENV Vercel (contoh: http://localhost:3000,https://domainku.com)
  const rawOrigins = process.env.ALLOWED_ORIGINS || '';
  const allowedOrigins = rawOrigins
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const origin = req.headers.origin;

  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }

  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  // 2. Langsung balas 204 untuk preflight request (OPTIONS)
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  // 3. Teruskan request ke file API asli berdasarkan parameter ?endpoint=...
  const endpoint = req.query.endpoint;
  if (!endpoint) {
    return res.status(400).json({ error: 'Endpoint tidak ditemukan' });
  }

  try {
    // Cegah path traversal (../) demi keamanan
    const safePath = path.normalize(endpoint).replace(/^(\.\.(\/|\\|$))+/, '');
    const targetFile = path.join(process.cwd(), 'api', `${safePath}.js`);

    const module = await import(pathToFileURL(targetFile).href);
    const targetHandler = module.default || module;

    return await targetHandler(req, res);
  } catch (err) {
    if (err.code === 'ERR_MODULE_NOT_FOUND' || err.code === 'MODULE_NOT_FOUND') {
      return res.status(404).json({ error: `API /api/${endpoint} tidak ditemukan` });
    }
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  app.get('/robots.txt', (req, res) => {
    res.type('text/plain');
    res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${req.protocol}://${req.get('host')}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (_req, res) => {
    res.type('application/xml');
    const publicSitemap = path.join(__dirname, 'public', 'sitemap.xml');
    const rootSitemap = path.join(__dirname, 'sitemap.xml');
    const target = fs.existsSync(publicSitemap) ? publicSitemap : rootSitemap;
    if (fs.existsSync(target)) {
      res.sendFile(target);
    } else {
      res.status(404).send('Sitemap not found');
    }
  });

  if (isProd) {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`Dondza Educacional server running at http://${HOST}:${PORT}`);
  });
}

startServer();

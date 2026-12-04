import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  if (isProd) {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir, { extensions: ['html'], redirect: false }));
    const appRoutes = ['/entrar', '/painel', '/professor', '/admin', '/verificar/:code', '/curso/:slug/aula', '/curso/:slug/aula/:lessonId'];
    app.get(appRoutes, (_req, res) => {
      res.sendFile(path.join(distDir, 'app.html'));
    });
    app.use((_req, res) => {
      res.status(404).sendFile(path.join(distDir, '404.html'));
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

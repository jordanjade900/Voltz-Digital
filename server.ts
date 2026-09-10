import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';

const app = express();
const port = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use((_request, response, next) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, {
      extensions: ['html'],
      setHeaders: (response, filePath) => {
        if (
          filePath.includes(`${path.sep}assets${path.sep}`) ||
          filePath.includes(`${path.sep}portfolio${path.sep}`)
        ) {
          response.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
        }
      },
    }));
    app.use((_request, response) => {
      response.status(404).sendFile(path.join(distPath, '404.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Voltz Digital is running on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start Voltz Digital:', error);
  process.exitCode = 1;
});

// ============================================================
// SERVER ENTRY POINT
// ============================================================

import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import catalogRoutes from './routes/catalog.routes.js';

const app = express();
const PORT = process.env.PORT ?? 3001;

// ── Middleware ────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`  ${req.method} ${req.path}`);
  next();
});

// ── Routes ────────────────────────────────────────────────
app.use('/organizations/:organizationId/catalogs', catalogRoutes);

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', ts: new Date().toISOString() });
});

// ── 404 ───────────────────────────────────────────────────
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'NOT_FOUND', message: 'Route not found' });
});

// ── Error handler ─────────────────────────────────────────
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[unhandled]', err);
  res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Something went wrong' });
});

app.listen(PORT, () => {
  console.log(`\n  Catalog API  →  http://localhost:${PORT}`);
  console.log(`  Health check →  http://localhost:${PORT}/health`);
  console.log(`  Products     →  http://localhost:${PORT}/organizations/ORG-001/catalogs\n`);
});

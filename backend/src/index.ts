import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config';
import { initializeDatabase } from './database';

// Import routes
import authRoutes from './routes/auth';
import auditRoutes from './routes/audit';
import usersRoutes from './routes/users';
import complianceRoutes from './routes/compliance';

const app = express();

// Initialize database
initializeDatabase();

// --- Middleware ---
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:4173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// --- Request logging middleware ---
app.use((req, _res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// --- Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/compliance', complianceRoutes);

// --- Health check ---
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// --- 404 handler ---
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// --- Global error handler ---
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    ...(config.NODE_ENV === 'development' && { message: err.message }),
  });
});

// --- Start server ---
app.listen(config.PORT, () => {
  console.log(`\n  🛡️  CyberPass Audit API`);
  console.log(`  ─────────────────────`);
  console.log(`  Port:     ${config.PORT}`);
  console.log(`  Env:      ${config.NODE_ENV}`);
  console.log(`  DB:       ${config.DB_PATH}`);
  console.log(`  CORS:     http://localhost:5173`);
  console.log(`  Health:   http://localhost:${config.PORT}/api/health`);
  console.log(`\n  Seed admin: POST /api/auth/seed-admin\n`);
});

export default app;

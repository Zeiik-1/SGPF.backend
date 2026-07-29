import express from 'express';
import dotenv from 'dotenv';
import { randomUUID } from 'node:crypto';
import { entities } from './modules/entities.js';
import { buildEntityRouter } from './routes/entity.routes.js';
import reportesRoutes from './routes/reportes.routes.js';
import { errorHandler } from './utils/errors.js';
import { pool } from './database/connection.js';
import { log } from './utils/logger.js';

dotenv.config();

const configureCors = (app) => {
  const allowed = (process.env.CORS_ALLOWED_ORIGINS || '').split(',').map((origin) => origin.trim()).filter(Boolean);
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowed.includes(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });
};

export const createApp = () => {
  const app = express();
  app.use((req, res, next) => {
    req.id = req.headers['x-request-id'] || randomUUID();
    res.setHeader('X-Request-Id', req.id);
    const start = Date.now();
    res.on('finish', () => log('info', 'http_request', { requestId: req.id, method: req.method, path: req.path, statusCode: res.statusCode, durationMs: Date.now() - start }));
    next();
  });
  app.use(express.json({ strict: true, limit: '256kb' }));
  configureCors(app);

  app.get('/', (req, res) => {
    res.json({ mensaje: 'API REST SGPF con Express y PostgreSQL funcionando', arquitectura: 'routes, controllers, services, repositories, database' });
  });

  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.get('/ready', async (req, res, next) => {
    try {
      await pool.query('SELECT 1');
      res.json({ status: 'ready' });
    } catch (error) {
      next(error);
    }
  });

  for (const [name, definition] of Object.entries(entities)) {
    const path = name === 'detalle_alineacion' ? 'detalle-alineacion' : name === 'estadisticas_partido' ? 'estadisticas-partido' : name;
    app.use(`/api/${path}`, buildEntityRouter(definition));
  }
  app.use('/api/reportes', reportesRoutes);
  app.use(errorHandler);
  return app;
};

export default createApp();

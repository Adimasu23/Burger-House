import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config';
import authRouter from './routes/auth';
import productsRouter from './routes/products';
import recipesRouter from './routes/recipes';
import suppliersRouter from './routes/suppliers';
import stockRouter from './routes/stock';
import ordersRouter from './routes/orders';
import salesRouter from './routes/sales';
import reportsRouter from './routes/reports';

export const createApp = () => {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: config.clientOrigin, credentials: true }));
  app.use(express.json());

  app.get('/', (_req, res) => res.send('API is running. See /health'));
  app.get('/health', (_req, res) => res.json({ ok: true }));

  app.use('/api/auth', authRouter);
  app.use('/api/products', productsRouter);
  app.use('/api/recipes', recipesRouter);
  app.use('/api/suppliers', suppliersRouter);
  app.use('/api/stock', stockRouter);
  app.use('/api/orders', ordersRouter);
  app.use('/api/sales', salesRouter);
  app.use('/api/reports', reportsRouter);

  // Error handler
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
  });

  return app;
};



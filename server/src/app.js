import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { JsonMovieStore } from './storage/jsonStore.js';
import { createMovieService, HttpError } from './services/movieService.js';
import { createMoviesRouter } from './routes/moviesRoutes.js';
import { createStatisticsRouter } from './routes/statisticsRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_DATA_PATH = path.resolve(__dirname, '../data/movies.json');

export function createApp({ dataFilePath = process.env.MOVIES_DATA_PATH || DEFAULT_DATA_PATH } = {}) {
  const app = express();
  const store = new JsonMovieStore(dataFilePath);
  const movieService = createMovieService(store);

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/movies', createMoviesRouter(movieService));
  app.use('/api/statistics', createStatisticsRouter(store));

  // Handle malformed JSON bodies cleanly
  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON payload' });
    }
    return next(err);
  });

  app.use('/api', (req, res) => {
    res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.originalUrl}` });
  });

  // Central error handler
  app.use((err, req, res, next) => {
    if (err instanceof HttpError) {
      return res.status(err.status).json({
        error: err.message,
        ...(err.details ? { details: err.details } : {}),
      });
    }
    console.error('Unhandled server error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  });

  return { app, store, movieService };
}

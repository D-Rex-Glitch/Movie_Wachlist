import { Router } from 'express';
import { calculateStatistics } from '../services/statsService.js';

export function createStatisticsRouter(store) {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const movies = await store.readAll();
      const stats = calculateStatistics(movies);
      res.json(stats);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

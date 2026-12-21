import { Router } from 'express';
import { validateMoviePayload } from '../validators/movieValidator.js';
import { HttpError } from '../services/movieService.js';

export function createMoviesRouter(movieService) {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const movies = await movieService.listMovies(req.query);
      res.json(movies);
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const movie = await movieService.getMovieById(req.params.id);
      res.json(movie);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const { errors, data } = validateMoviePayload(req.body, { isUpdate: false });
      if (errors.length > 0) {
        throw new HttpError(400, errors[0], errors);
      }
      const created = await movieService.createMovie(data);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      const { errors, data } = validateMoviePayload(req.body, { isUpdate: true });
      if (errors.length > 0) {
        throw new HttpError(400, errors[0], errors);
      }
      const updated = await movieService.updateMovie(req.params.id, data);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const removed = await movieService.deleteMovie(req.params.id);
      res.json({ deleted: true, id: removed.id });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

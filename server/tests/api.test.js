import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';

async function startTestServer(dataFilePath) {
  const { app } = createApp({ dataFilePath });
  const server = await new Promise((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  return {
    baseUrl,
    close: () => new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
  };
}

test('Movie Watchlist REST API, validation, filtering, statistics, and persistence', async (t) => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'movie-watchlist-test-'));
  const dataFilePath = path.join(tempDir, 'movies.json');

  t.after(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  let srv = await startTestServer(dataFilePath);

  await t.test('rejects invalid movie payloads (missing title, invalid status, out-of-range rating)', async () => {
    const missingTitle = await fetch(`${srv.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ genre: 'Drama', status: 'PLANNED' }),
    });
    assert.equal(missingTitle.status, 400);

    const badStatus = await fetch(`${srv.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test Movie', status: 'ARCHIVED' }),
    });
    assert.equal(badStatus.status, 400);

    const badRatingHigh = await fetch(`${srv.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test Movie', rating: 11 }),
    });
    assert.equal(badRatingHigh.status, 400);

    const badRatingLow = await fetch(`${srv.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test Movie', rating: 0 }),
    });
    assert.equal(badRatingLow.status, 400);
  });

  let createdSciFi;
  let createdThriller;

  await t.test('creates, retrieves, updates, and persists movies across server restarts', async () => {
    const createRes1 = await fetch(`${srv.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Space Journey',
        releaseYear: 2024,
        genre: 'Sci-Fi',
        duration: 142,
        director: 'A. Director',
        status: 'PLANNED',
        isFavorite: false,
      }),
    });
    assert.equal(createRes1.status, 201);
    createdSciFi = await createRes1.json();
    assert.ok(createdSciFi.id);
    assert.equal(createdSciFi.watchedDate, null);

    const createRes2 = await fetch(`${srv.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Night City',
        releaseYear: 2022,
        genre: 'Thriller',
        duration: 118,
        status: 'WATCHED',
        rating: 8,
        review: 'Tense neo-noir pacing.',
        isFavorite: true,
        watchedDate: '2026-11-10T20:00:00.000Z',
      }),
    });
    assert.equal(createRes2.status, 201);
    createdThriller = await createRes2.json();
    assert.equal(createdThriller.status, 'WATCHED');
    assert.equal(createdThriller.watchedDate, '2026-11-10T20:00:00.000Z');

    // Update first movie to WATCHED with rating and review
    const updateRes = await fetch(`${srv.baseUrl}/api/movies/${createdSciFi.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'WATCHED',
        rating: 10,
        review: 'Phenomenal visuals.',
        isFavorite: true,
      }),
    });
    assert.equal(updateRes.status, 200);
    const updatedSciFi = await updateRes.json();
    assert.equal(updatedSciFi.status, 'WATCHED');
    assert.equal(updatedSciFi.rating, 10);
    assert.ok(updatedSciFi.watchedDate, 'watchedDate should auto-populate when marked WATCHED');

    // Simulate backend restart
    await srv.close();
    srv = await startTestServer(dataFilePath);

    const fetched = await fetch(`${srv.baseUrl}/api/movies/${createdSciFi.id}`);
    assert.equal(fetched.status, 200);
    const fetchedJson = await fetched.json();
    assert.equal(fetchedJson.title, 'Space Journey');
    assert.equal(fetchedJson.rating, 10);
    assert.equal(fetchedJson.isFavorite, true);
  });

  await t.test('supports search, filters, and statistics calculation', async () => {
    // Add a third movie still in PLANNED
    await fetch(`${srv.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Wild Horizon',
        releaseYear: 2025,
        genre: 'Adventure',
        duration: 120,
        status: 'PLANNED',
      }),
    });

    const searchRes = await fetch(`${srv.baseUrl}/api/movies?search=night`);
    const searchItems = await searchRes.json();
    assert.equal(searchItems.length, 1);
    assert.equal(searchItems[0].title, 'Night City');

    const genreRes = await fetch(`${srv.baseUrl}/api/movies?genre=Sci-Fi`);
    const genreItems = await genreRes.json();
    assert.equal(genreItems.length, 1);

    const yearRes = await fetch(`${srv.baseUrl}/api/movies?year=2025`);
    const yearItems = await yearRes.json();
    assert.equal(yearItems.length, 1);
    assert.equal(yearItems[0].title, 'Wild Horizon');

    const statusRes = await fetch(`${srv.baseUrl}/api/movies?status=PLANNED`);
    const statusItems = await statusRes.json();
    assert.equal(statusItems.length, 1);

    const ratingRes = await fetch(`${srv.baseUrl}/api/movies?minRating=9`);
    const ratingItems = await ratingRes.json();
    assert.equal(ratingItems.length, 1);
    assert.equal(ratingItems[0].title, 'Space Journey');

    const statsRes = await fetch(`${srv.baseUrl}/api/statistics`);
    assert.equal(statsRes.status, 200);
    const stats = await statsRes.json();
    assert.equal(stats.summary.totalMovies, 3);
    assert.equal(stats.summary.watchedCount, 2);
    assert.equal(stats.summary.watchlistCount, 1);
    assert.equal(stats.summary.favoritesCount, 2);
    assert.equal(stats.summary.averageRating, 9);
    assert.equal(stats.summary.totalWatchTimeMinutes, 260);
  });

  await t.test('handles concurrent writes atomically and deletes / 404s cleanly', async () => {
    const concurrentCreates = Array.from({ length: 8 }, (_, idx) =>
      fetch(`${srv.baseUrl}/api/movies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: `Concurrent ${idx}`, status: 'PLANNED' }),
      })
    );
    const responses = await Promise.all(concurrentCreates);
    for (const res of responses) {
      assert.equal(res.status, 201);
    }

    const allRes = await fetch(`${srv.baseUrl}/api/movies`);
    const allMovies = await allRes.json();
    assert.equal(allMovies.length, 11);

    const delRes = await fetch(`${srv.baseUrl}/api/movies/${createdThriller.id}`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);

    const missingGet = await fetch(`${srv.baseUrl}/api/movies/${createdThriller.id}`);
    assert.equal(missingGet.status, 404);

    const missingDel = await fetch(`${srv.baseUrl}/api/movies/non-existent-id`, { method: 'DELETE' });
    assert.equal(missingDel.status, 404);
  });

  await srv.close();
});

import { DEFAULT_DATA_PATH } from './app.js';
import { JsonMovieStore } from './storage/jsonStore.js';
import { createMovieService } from './services/movieService.js';

const SAMPLE_MOVIES = [
  {
    title: 'Inception',
    releaseYear: 2010,
    genre: 'Sci-Fi',
    duration: 148,
    director: 'Christopher Nolan',
    posterUrl: '',
    description: 'A thief who steals corporate secrets through dream-sharing technology is tasked with planting an idea into the mind of a CEO.',
    status: 'WATCHED',
    rating: 9,
    review: 'Mind-bending structure, relentless pacing, and an unforgettable score by Hans Zimmer.',
    isFavorite: true,
    watchedDate: '2026-10-14T20:30:00.000Z',
  },
  {
    title: 'Parasite',
    releaseYear: 2019,
    genre: 'Thriller',
    duration: 132,
    director: 'Bong Joon-ho',
    posterUrl: '',
    description: 'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.',
    status: 'WATCHED',
    rating: 10,
    review: 'Masterful tonal shifts and razor-sharp social commentary from start to finish.',
    isFavorite: true,
    watchedDate: '2026-11-03T21:15:00.000Z',
  },
  {
    title: 'Dune: Part Two',
    releaseYear: 2024,
    genre: 'Sci-Fi',
    duration: 166,
    director: 'Denis Villeneuve',
    posterUrl: '',
    description: 'Paul Atreides unites with the Fremen while on a warpath of revenge against the conspirators who destroyed his family.',
    status: 'WATCHED',
    rating: 9,
    review: 'Immense visual scale and breathtaking sound design.',
    isFavorite: false,
    watchedDate: '2026-11-22T19:00:00.000Z',
  },
  {
    title: 'Past Lives',
    releaseYear: 2023,
    genre: 'Drama',
    duration: 106,
    director: 'Celine Song',
    posterUrl: '',
    description: 'Two deeply connected childhood friends are wrested apart after one family emigrates from South Korea and reunite two decades later.',
    status: 'WATCHING',
    rating: null,
    review: '',
    isFavorite: false,
  },
  {
    title: 'Spider-Man: Across the Spider-Verse',
    releaseYear: 2023,
    genre: 'Animation',
    duration: 140,
    director: 'Joaquim Dos Santos',
    posterUrl: '',
    description: 'Miles Morales catapults across the Multiverse, encountering a team of Spider-People charged with protecting its very existence.',
    status: 'PLANNED',
    rating: null,
    review: '',
    isFavorite: true,
  },
  {
    title: 'Knives Out',
    releaseYear: 2019,
    genre: 'Mystery',
    duration: 130,
    director: 'Rian Johnson',
    posterUrl: '',
    description: 'A detective investigates the death of the patriarch of an eccentric, combative family.',
    status: 'PLANNED',
    rating: null,
    review: '',
    isFavorite: false,
  },
];

async function runSeed() {
  const store = new JsonMovieStore(process.env.MOVIES_DATA_PATH || DEFAULT_DATA_PATH);
  const existing = await store.readAll();
  if (existing.length > 0 && !process.argv.includes('--force')) {
    console.log(`Store already contains ${existing.length} movie(s). Pass --force to replace with sample data.`);
    return;
  }

  await store.mutate(() => ({ movies: [], result: null }));
  const service = createMovieService(store);
  for (const movie of SAMPLE_MOVIES) {
    await service.createMovie(movie);
  }
  console.log(`Seeded ${SAMPLE_MOVIES.length} sample movies into ${store.filePath}`);
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exitCode = 1;
});

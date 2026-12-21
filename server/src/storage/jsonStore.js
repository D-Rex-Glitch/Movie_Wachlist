import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Persistent JSON file store with serialized write queue and atomic temp-file replacement
 * to prevent concurrent write races and partial-write file corruption.
 */
export class JsonMovieStore {
  constructor(filePath) {
    this.filePath = filePath;
    this._queue = Promise.resolve();
  }

  async _ensureFile() {
    const dir = path.dirname(this.filePath);
    await fs.mkdir(dir, { recursive: true });
    try {
      await fs.access(this.filePath);
    } catch {
      await this._writeAtomic([]);
    }
  }

  async _readUnlocked() {
    await this._ensureFile();
    const raw = await fs.readFile(this.filePath, 'utf8');
    if (!raw.trim()) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Corrupted movies JSON store: expected an array');
    }
    return parsed;
  }

  async _writeAtomic(movies) {
    const dir = path.dirname(this.filePath);
    await fs.mkdir(dir, { recursive: true });
    const tempPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
    const serialized = JSON.stringify(movies, null, 2);
    await fs.writeFile(tempPath, serialized, 'utf8');
    await fs.rename(tempPath, this.filePath);
  }

  /**
   * Reads all movie records after any queued writes finish.
   */
  readAll() {
    const operation = this._queue.then(() => this._readUnlocked());
    // Keep queue alive even if a read fails
    this._queue = operation.catch(() => {});
    return operation;
  }

  /**
   * Runs a serialized read-modify-write transaction atomically.
   * @param {(movies: Array<object>) => Promise<{ movies: Array<object>, result: any }> | { movies: Array<object>, result: any }} mutator
   */
  mutate(mutator) {
    const operation = this._queue.then(async () => {
      const current = await this._readUnlocked();
      const { movies, result } = await mutator(current);
      await this._writeAtomic(movies);
      return result;
    });
    this._queue = operation.catch(() => {});
    return operation;
  }
}

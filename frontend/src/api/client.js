import sampleState from './fixtures/sampleState.json';
import emptyState from './fixtures/emptyState.json';
import sampleOperations from './fixtures/sampleOperations.json';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
export const USE_FIXTURES = import.meta.env.VITE_USE_FIXTURES === 'true';

export class BackendOfflineError extends Error {
  constructor(message = 'C++ backend is unreachable') {
    super(message);
    this.name = 'BackendOfflineError';
  }
}

export async function request(path, options = {}) {
  if (USE_FIXTURES) {
    if (path.endsWith('/reset')) {
      return { ok: true, operation: null, state: emptyState };
    }
    if (path.endsWith('/state')) {
      return sampleState;
    }
    if (options.method && options.method !== 'GET') {
      return { ok: true, operation: sampleOperations.create, state: sampleState };
    }
    if (/\/tasks\/\d+$/.test(path)) {
      return { ok: true, operation: sampleOperations.search, task: sampleState.tasks[1], state: sampleState };
    }
    if (path.endsWith('/overdue') || path.endsWith('/by-deadline')) {
      return sampleState.tasks;
    }
    if (path.endsWith('/history')) {
      return [];
    }
    return sampleState;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  } catch (err) {
    if (err.name === 'AbortError' || err instanceof TypeError) {
      throw new BackendOfflineError();
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

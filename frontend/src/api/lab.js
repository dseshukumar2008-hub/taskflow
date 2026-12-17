import { request } from './client';
import { createTasksApi } from './tasks';

export function createLabApi() {
  const base = '/api/lab';
  return {
    ...createTasksApi(base),
    resetLab: () => request(`${base}/reset`, { method: 'POST' }),
    runScenario: (name) => request(`${base}/scenario/${name}`, { method: 'POST' }),
  };
}

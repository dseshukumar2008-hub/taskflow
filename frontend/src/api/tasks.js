import { request } from './client';

export function createTasksApi(base = '/api') {
  return {
    getState: () => request(`${base}/state`),
    createTask: (body) =>
      request(`${base}/tasks`, { method: 'POST', body: JSON.stringify(body) }),
    updateTask: (id, body) =>
      request(`${base}/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    completeTask: (id) =>
      request(`${base}/tasks/${id}/complete`, { method: 'POST' }),
    deleteTask: (id) =>
      request(`${base}/tasks/${id}`, { method: 'DELETE' }),
    executeNext: () =>
      request(`${base}/execute-next`, { method: 'POST' }),
    searchById: (id) => request(`${base}/tasks/${id}`),
    peekNext: () => request(`${base}/next`),
    getOverdue: () => request(`${base}/overdue`),
    getByDeadline: () => request(`${base}/by-deadline`),
    getHistory: () => request(`${base}/history`),
  };
}

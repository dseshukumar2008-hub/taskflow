import { createContext, useCallback, useEffect, useMemo, useReducer } from 'react';
import { BackendOfflineError } from '../api/client';
import { createTasksApi } from '../api/tasks';
import { createLabApi } from '../api/lab';
import { useDataSource } from './DataSourceContext';

export const TaskFlowContext = createContext(null);

const initialState = {
  state: null,
  prevState: null,
  lastOperation: null,
  operationLog: [],
  loading: false,
  error: null,
  isOffline: false,
};

function reducer(curr, action) {
  switch (action.type) {
    case 'RESET_MODE':
      return { ...initialState, loading: true };
    case 'START':
      return { ...curr, loading: true, error: null };
    case 'LOADED':
      return {
        ...curr,
        loading: false,
        isOffline: false,
        error: null,
        prevState: curr.state,
        state: action.state,
      };
    case 'MUTATED':
      return {
        ...curr,
        loading: false,
        isOffline: false,
        error: null,
        prevState: curr.state,
        state: action.state ?? curr.state,
        lastOperation: action.operation ?? null,
        operationLog: action.operation
          ? [action.operation, ...curr.operationLog].slice(0, 20)
          : curr.operationLog,
      };
    case 'OFFLINE':
      return { ...curr, loading: false, isOffline: true, error: action.error };
    case 'ERROR':
      return { ...curr, loading: false, error: action.error };
    default:
      return curr;
  }
}

export function TaskFlowProvider({ children }) {
  const { mode } = useDataSource();
  const [data, dispatch] = useReducer(reducer, initialState);

  const api = useMemo(
    () => (mode === 'lab' ? createLabApi() : createTasksApi('/api')),
    [mode]
  );

  const refresh = useCallback(async () => {
    dispatch({ type: 'START' });
    try {
      const state = await api.getState();
      dispatch({ type: 'LOADED', state });
    } catch (err) {
      if (err instanceof BackendOfflineError) {
        dispatch({ type: 'OFFLINE', error: err.message });
      } else {
        dispatch({ type: 'ERROR', error: err.message });
      }
    }
  }, [api]);

  useEffect(() => {
    dispatch({ type: 'RESET_MODE' });
    refresh();
  }, [mode, refresh]);

  const runMutation = useCallback(
    async (fn) => {
      dispatch({ type: 'START' });
      try {
        const res = await fn();
        dispatch({ type: 'MUTATED', state: res.state, operation: res.operation });
        return res;
      } catch (err) {
        if (err instanceof BackendOfflineError) {
          dispatch({ type: 'OFFLINE', error: err.message });
        } else {
          dispatch({ type: 'ERROR', error: err.message });
        }
        throw err;
      }
    },
    []
  );

  const value = {
    ...data,
    mode,
    refresh,
    createTask: (body) => runMutation(() => api.createTask(body)),
    updateTask: (id, body) => runMutation(() => api.updateTask(id, body)),
    completeTask: (id) => runMutation(() => api.completeTask(id)),
    deleteTask: (id) => runMutation(() => api.deleteTask(id)),
    executeNext: () => runMutation(() => api.executeNext()),
    searchById: (id) => runMutation(() => api.searchById(id)),
    resetLab: () => (mode === 'lab' ? runMutation(() => api.resetLab()) : Promise.resolve()),
    runScenario: (name) => (mode === 'lab' ? runMutation(() => api.runScenario(name)) : Promise.resolve()),
  };

  return <TaskFlowContext.Provider value={value}>{children}</TaskFlowContext.Provider>;
}

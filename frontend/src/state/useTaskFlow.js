import { useContext } from 'react';
import { TaskFlowContext } from './TaskFlowProvider';

export function useTaskFlow() {
  const ctx = useContext(TaskFlowContext);
  if (!ctx) throw new Error('useTaskFlow must be used inside TaskFlowProvider');
  return ctx;
}

import { formatDeadline } from '../utils/date';

const TEMPLATES = {
  'linkedList.traverse': (s) => `Visited node #${s.id} while traversing from HEAD.`,
  'linkedList.append': (s) => s.after ? `Appended task #${s.id} after node #${s.after}.` : `Inserted task #${s.id} as the first node.`,
  'linkedList.setHead': (s) => `Updated HEAD pointer to #${s.id}.`,
  'linkedList.setTail': (s) => `Updated TAIL pointer to #${s.id}.`,
  'linkedList.unlink': (s) => `Unlinked node #${s.id} (prev: ${s.prev ?? 'NULL'}, next: ${s.next ?? 'NULL'}).`,

  'hashTable.hash': (s) => `hash(${s.id}) = ${s.id} % ${s.size} = ${s.index}, mapping to bucket ${s.index}.`,
  'hashTable.insertAtHead': (s) => `Inserted #${s.id} at the head of bucket ${s.index}'s chain.`,
  'hashTable.chainVisit': (s) => `Checked node #${s.id} at position ${s.position} in bucket ${s.index}.`,
  'hashTable.found': (s) => `Found task #${s.id} in bucket ${s.index} at position ${s.position}.`,
  'hashTable.notFound': (s) => `Task #${s.id} was not found in bucket ${s.index}.`,
  'hashTable.remove': (s) => `Removed task #${s.id} from bucket ${s.index}.`,

  'maxHeap.append': (s) => `Appended task #${s.id} at heap array index ${s.index}.`,
  'maxHeap.compare': (s) => `Compared index ${s.aIndex} with index ${s.bIndex} on ${s.reason}: ${s.aWins ? 'child wins' : 'parent stays'}.`,
  'maxHeap.swap': (s) => `Swapped heap index ${s.i} and index ${s.j}.`,
  'maxHeap.placed': (s) => `Task #${s.id} settled at heap index ${s.index}.`,
  'maxHeap.moveLastToRoot': (s) => `Moved last element #${s.id} to root (index 0) for Heapify Down.`,
  'maxHeap.removeRoot': (s) => `Removed root task #${s.id} from Max Heap.`,
  'maxHeap.peek': (s) => `Peeked root task #${s.id} as next to execute.`,

  'bst.compare': (s) => `Compared deadline ${formatDeadline(s.newDeadline)} with node #${s.nodeId} (${formatDeadline(s.nodeDeadline)}): go ${s.direction}.`,
  'bst.attach': (s) => s.parent ? `Attached task #${s.id} as ${s.side} child of #${s.parent}.` : `Attached task #${s.id} as BST root.`,
  'bst.removeCase': (s) => `Removed #${s.id} (${s.case} case${s.successor ? `, successor #${s.successor}` : ''}).`,
  'bst.visit': (s) => `Inorder visit: task #${s.id}.`,

  'manager.validate': (s) => s.message || 'Validated task fields.',
  'manager.database': (s) => `SQLite database: ${s.action} completed.`,
};

export function formatStep(step) {
  const key = `${step.structure}.${step.kind}`;
  const fn = TEMPLATES[key];
  if (fn) return fn(step);
  return `${step.structure}.${step.kind}: ${JSON.stringify(step)}`;
}

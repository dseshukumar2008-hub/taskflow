import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { GitBranch, Hash, Info, Layers, Link2, ListOrdered, Search, Sliders } from 'lucide-react';
import { useTaskFlow } from '../state/useTaskFlow';
import { formatDeadline } from '../utils/date';
import DiagramCanvas from '../components/DiagramCanvas/DiagramCanvas';
import StepPlayer from '../components/StepPlayer/StepPlayer';
import ConfirmDialog from '../components/ConfirmDialog/ConfirmDialog';
import LinkedListDiagram from '../diagrams/LinkedListDiagram';
import HashTableDiagram from '../diagrams/HashTableDiagram';
import MaxHeapDiagram from '../diagrams/MaxHeapDiagram';
import BSTDiagram from '../diagrams/BSTDiagram';

export default function Visualizer() {
  const { structure = 'linked-list' } = useParams();
  const { state, lastOperation, loading, mode, searchById } = useTaskFlow();
  const [stepIdx, setStepIdx] = useState(0);
  const [inputId, setInputId] = useState('');
  const [showInorder, setShowInorder] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [searchFeedback, setSearchFeedback] = useState(null);

  useEffect(() => {
    setSearchFeedback(null);
    setInputId('');
    setStepIdx(0);
  }, [structure]);

  const steps = lastOperation?.steps || [];
  const activeStep = steps[stepIdx] || null;

  const highlightIds = [];
  if (activeStep?.id) highlightIds.push(activeStep.id);
  if (activeStep?.nodeId) highlightIds.push(activeStep.nodeId);
  if (searchFeedback?.foundId) highlightIds.push(searchFeedback.foundId);
  const highlightBucket = searchFeedback?.bucket ?? activeStep?.index ?? null;

  function renderDiagram() {
    const s = state?.structures;
    if (structure === 'linked-list') {
      return <LinkedListDiagram linkedList={s?.linkedList} highlightIds={highlightIds} />;
    }
    if (structure === 'hash-table') {
      return <HashTableDiagram hashTable={s?.hashTable} highlightIds={highlightIds} highlightBucket={highlightBucket} />;
    }
    if (structure === 'max-heap') {
      return <MaxHeapDiagram maxHeap={s?.maxHeap} highlightIds={highlightIds} />;
    }
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, width: '100%' }}>
        <BSTDiagram bst={s?.bst} highlightIds={highlightIds} showInorder={showInorder} />
        {showInorder && (() => {
          const bst = s?.bst;
          const nodes = bst?.nodes || [];
          const byId = new Map(nodes.map((n) => [n.task.id, n]));
          const inorder = [];
          function walk(id) {
            if (id === null || id === undefined) return;
            const n = byId.get(id);
            if (!n) return;
            walk(n.left);
            inorder.push(n.task);
            walk(n.right);
          }
          walk(bst?.root);

          return (
            <div style={{ width: '100%', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#30205F', marginBottom: 2 }}>Inorder Traversal Sequence</div>
              <p style={{ margin: '0 0 10px', fontSize: 11.5, color: '#51436F' }}>
                Inorder traversal visits the left subtree, then the root, and finally the right subtree, producing tasks in ascending deadline order.
              </p>
              {inorder.length === 0 ? (
                <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>No pending tasks in BST.</p>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {inorder.map((t, idx) => (
                    <div
                      key={t.id}
                      style={{
                        padding: '6px 9px',
                        borderRadius: 'var(--radius-sm)',
                        background: '#F5F1FF',
                        border: '1px solid #DDD6FE',
                        minWidth: 125,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                        fontSize: 11.5,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                        <span className="mono" style={{ padding: '1px 5px', borderRadius: 999, background: '#6841D9', color: '#ffffff', fontSize: 10, fontWeight: 700 }}>
                          {idx + 1}
                        </span>
                        <span className="mono" style={{ fontWeight: 700, color: '#6345C7' }}>#{t.id}</span>
                      </div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t.title}</div>
                      <div className="mono" style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{formatDeadline(t.deadline)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </div>
    );
  }

  async function runSearch(id) {
    setStepIdx(0);
    setSearchFeedback(null);
    try {
      if (structure === 'hash-table') {
        const res = await searchById(id);
        if (res?.operation?.result === 'found' && res?.task) {
          setSearchFeedback({
            type: 'success',
            text: `Task #${id} found! (${res.task.completed ? 'Completed' : 'Pending'})`,
            foundId: id,
            bucket: id % 10,
          });
        } else {
          setSearchFeedback({
            type: 'error',
            text: `Task ID #${id} does not exist.`,
            foundId: null,
            bucket: null,
          });
        }
        return;
      }

      const s = state?.structures;
      let existsInStructure = false;
      if (structure === 'linked-list') {
        existsInStructure = Boolean(s?.linkedList?.nodes?.some((n) => n.task.id === id));
      } else if (structure === 'max-heap') {
        existsInStructure = Boolean(s?.maxHeap?.array?.some((t) => t.id === id));
      } else if (structure === 'bst') {
        existsInStructure = Boolean(s?.bst?.nodes?.some((n) => n.task.id === id));
      }

      if (existsInStructure) {
        setSearchFeedback({
          type: 'success',
          text: `Task #${id} found!`,
          foundId: id,
          bucket: null,
        });
      } else {
        setSearchFeedback({
          type: 'error',
          text: `Task ID #${id} does not exist.`,
          foundId: null,
          bucket: null,
        });
      }
    } catch (err) {
      setSearchFeedback({ type: 'error', text: err.message || 'Search failed.', foundId: null, bucket: null });
    }
  }

  async function handleSearch(e) {
    e.preventDefault();
    const id = parseInt(inputId.trim(), 10);
    if (!inputId.trim() || Number.isNaN(id) || id <= 0) {
      setSearchFeedback({ type: 'error', text: 'Please enter a valid positive Task ID.', foundId: null, bucket: null });
      return;
    }
    await runSearch(id);
  }

  const isLinkedList = structure === 'linked-list';
  const pendingTasks = state?.tasks || [];

  const HEADING_META = {
    'linked-list': {
      icon: Link2,
      title: 'Linked List — Pending Task Sequence',
      desc: 'The Linked List stores all pending tasks in their creation order. Each node points to the next task. When a task is completed, its node is automatically removed while preserving the order of the remaining tasks.',
    },
    'hash-table': {
      icon: Hash,
      title: 'Hash Table — Task ID Lookup',
      desc: 'The Hash Table stores all tasks, including pending and completed tasks, and enables fast lookup by Task ID. It uses a hash function to map each task ID to a bucket. Collisions are handled using Separate Chaining with linked lists.',
    },
    'max-heap': {
      icon: Layers,
      title: 'Max Heap — Priority-Based Task Scheduler',
      desc: 'The Max Heap organizes pending tasks by priority. The task with the highest priority stays at the root and is selected first. When priorities are equal, the task with the earlier deadline is given preference.',
    },
    bst: {
      icon: GitBranch,
      title: 'Binary Search Tree — Deadline-Based Task Organization',
      desc: 'The Binary Search Tree organizes pending tasks according to their deadlines. Earlier deadlines are placed in the left subtree, while later deadlines are placed in the right subtree. Inorder traversal displays tasks in ascending deadline order.',
    },
  };
  const heading = HEADING_META[structure];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {heading && (() => {
        const HeadingIcon = heading.icon;
        return (
          <div
            className="card"
            style={{
              width: '100%',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              background: 'linear-gradient(135deg, #F5F1FF 0%, #EDE6FF 100%)',
              borderColor: '#D6C5FF',
              borderBottom: '3px solid #6841D9',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', background: '#6841D9', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
              <HeadingIcon size={15} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#30205F' }}>
                {heading.title}
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: '#51436F', lineHeight: 1.55 }}>
                {heading.desc}
              </p>
            </div>
          </div>
        );
      })()}
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 16, alignItems: (structure === 'max-heap' || structure === 'bst') ? 'stretch' : 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: isLinkedList ? 12 : 0 }}>
            <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 14, fontWeight: 600 }}>
                <Sliders size={15} color="var(--accent)" />
                <span>DSA Operations</span>
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {mode === 'integrated' ? 'Integrated' : 'Lab'}
              </span>
            </div>

            <form onSubmit={handleSearch} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label htmlFor="viz-task-id" style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>
                Lookup / Target Task ID
              </label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  id="viz-task-id"
                  value={inputId}
                  onChange={(e) => setInputId(e.target.value)}
                  placeholder="e.g. 102"
                  style={{ flex: 1, height: 34, padding: '0 10px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 13 }}
                />
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  <Search size={14} />
                  <span>Search</span>
                </button>
              </div>
              {searchFeedback && (
                <div
                  style={{
                    marginTop: 4,
                    padding: '6px 10px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: 12,
                    fontWeight: 500,
                    background: searchFeedback.type === 'success' ? 'var(--priority-low-bg)' : 'var(--priority-high-bg)',
                    color: searchFeedback.type === 'success' ? 'var(--priority-low-text)' : 'var(--priority-high-text)',
                  }}
                >
                  {searchFeedback.text}
                </div>
              )}
            </form>

            {structure === 'bst' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>Traversal</span>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer', padding: '6px 8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg-subtle)' }}>
                  <input type="checkbox" checked={showInorder} onChange={(e) => setShowInorder(e.target.checked)} style={{ accentColor: 'var(--accent)' }} />
                  <ListOrdered size={14} color="var(--accent)" />
                  <span>Show inorder order (1..n)</span>
                </label>
              </div>
            )}
            </div>

            {structure === 'hash-table' && (() => {
              const buckets = state?.structures?.hashTable?.buckets || [];
              const firstNonEmpty = buckets.find((b) => b.chain.length > 0) || null;
              const sampleCollision = buckets.find((b) => b.chain.length > 1) || firstNonEmpty;
              const sampleTask = firstNonEmpty?.chain?.[0] || null;

              return (
                <>
                  <div className="card" style={{ padding: 14, background: '#F5F1FF', borderColor: '#DDD6FE', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#6345C7' }}>
                      <Hash size={14} />
                      <span>Hash Function</span>
                    </div>
                    <div className="mono" style={{ padding: '5px 8px', borderRadius: 6, background: '#ffffff', border: '1px solid #DDD6FE', fontWeight: 700, color: '#30205F', textAlign: 'center' }}>
                      h(id) = id % 10
                    </div>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      The remainder determines the bucket index (0–9).
                      {sampleTask && ` Example: h(${sampleTask.id}) = ${sampleTask.id} % 10 = ${sampleTask.id % 10}.`}
                      {' '}If two IDs map to the same bucket, they cause a collision.
                    </p>
                  </div>

                  <div className="card" style={{ padding: 14, background: '#FFF0CC', borderColor: '#F1D58A', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#94600A' }}>
                      <Link2 size={14} />
                      <span>Collision Handling</span>
                    </div>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      Uses <strong>Separate Chaining</strong> with a singly linked list. New nodes are inserted at the <strong>head</strong> of the chain, ending at <code>NULL</code>.
                    </p>
                    {sampleCollision && (
                      <div className="mono" style={{ padding: '5px 8px', borderRadius: 6, background: '#ffffff', border: '1px solid #F1D58A', fontSize: 11.5, color: 'var(--text-primary)' }}>
                        [{sampleCollision.index}] → {sampleCollision.chain.map((t) => `#${t.id}`).join(' → ')} → NULL
                      </div>
                    )}
                  </div>
                </>
              );
            })()}

            {structure === 'max-heap' && (() => {
              const heapArr = state?.structures?.maxHeap?.array || [];
              const root = heapArr[0] || null;
              const nextTasks = heapArr.slice(1);
              const pName = (p) => (p === 3 ? 'High (P3)' : p === 2 ? 'Medium (P2)' : 'Low (P1)');
              const pBg = (p) => (p === 3 ? 'var(--priority-high-bg)' : p === 2 ? 'var(--priority-medium-bg)' : 'var(--priority-low-bg)');
              const pText = (p) => (p === 3 ? 'var(--priority-high-text)' : p === 2 ? 'var(--priority-medium-text)' : 'var(--priority-low-text)');

              return (
                <div className="card" style={{ padding: 14, background: 'var(--bg-sidebar)', borderColor: '#ddd6fe', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12, fontSize: 12, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--accent-text)' }}>
                    <Info size={14} />
                    <span>Live Priority Explanation</span>
                  </div>
                  {!root ? (
                    <p style={{ margin: 0, color: 'var(--text-muted)' }}>No pending tasks available.</p>
                  ) : (
                    <>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Current Highest Priority</div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                          <span className="mono" style={{ fontWeight: 600 }}>#{root.id} – {root.title}</span>
                          <span style={{ padding: '1px 7px', borderRadius: 999, background: pBg(root.priority), color: pText(root.priority), fontSize: 10.5, fontWeight: 600, flexShrink: 0 }}>
                            {pName(root.priority)}
                          </span>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid #ddd6fe', paddingTop: 10 }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Next Tasks in Queue</div>
                        {nextTasks.length === 0 ? (
                          <div style={{ color: 'var(--text-muted)' }}>No other tasks in queue.</div>
                        ) : (
                          <ol style={{ margin: 0, paddingLeft: 16, color: 'var(--text-secondary)', maxHeight: 150, overflowY: 'auto' }}>
                            {nextTasks.map((t) => (
                              <li key={t.id}>#{t.id} – {t.title} ({t.priority === 3 ? 'High' : t.priority === 2 ? 'Medium' : 'Low'})</li>
                            ))}
                          </ol>
                        )}
                      </div>

                      <div style={{ color: 'var(--text-secondary)', borderTop: '1px solid #ddd6fe', paddingTop: 10, lineHeight: 1.5 }}>
                        <strong>Why This Task Comes First:</strong> Task #{root.id} – {root.title} is currently the highest-priority task because it has {pName(root.priority)}. It will be selected before the other tasks.
                      </div>

                      <div style={{ color: 'var(--text-secondary)', borderTop: '1px solid #ddd6fe', paddingTop: 10, lineHeight: 1.5 }}>
                        <strong>Max Heap Property:</strong> Every parent node has higher (or equal) priority than its left (<code className="mono">2i+1</code>) and right (<code className="mono">2i+2</code>) children, keeping the top task at index <code className="mono">0</code>.
                      </div>

                      <div style={{ color: 'var(--text-secondary)', borderTop: '1px solid #ddd6fe', paddingTop: 10, lineHeight: 1.5 }}>
                        <strong>Priority Rules:</strong> Priority 3 = High, Priority 2 = Medium, Priority 1 = Low. Equal priorities break ties by earlier deadline.
                      </div>

                      <div style={{ color: 'var(--text-secondary)', borderTop: '1px solid #ddd6fe', paddingTop: 10, lineHeight: 1.5 }}>
                        <strong>Next Execution Explanation:</strong> When #{root.id} is completed and removed from the root, the last heap element moves to index <code className="mono">0</code> and <strong>Heapify Down</strong> restores the next highest-priority task{nextTasks[0] ? ` (#${nextTasks[0].id})` : ''}.
                      </div>
                    </>
                  )}
                </div>
              );
            })()}

            {structure === 'bst' && (() => {
              const bst = state?.structures?.bst;
              const nodes = bst?.nodes || [];
              const byId = new Map(nodes.map((n) => [n.task.id, n]));
              const inorder = [];
              function walk(id) {
                if (id === null || id === undefined) return;
                const n = byId.get(id);
                if (!n) return;
                walk(n.left);
                inorder.push(n.task);
                walk(n.right);
              }
              walk(bst?.root);
              const nearest = inorder[0] || null;
              const upcoming = inorder.slice(1);

              return (
                <div className="card" style={{ padding: 14, background: 'var(--bg-sidebar)', borderColor: '#ddd6fe', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12, fontSize: 12, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--accent-text)' }}>
                    <Info size={14} />
                    <span>Live Deadline Explanation</span>
                  </div>
                  {!nearest ? (
                    <p style={{ margin: 0, color: 'var(--text-muted)' }}>No pending tasks available.</p>
                  ) : (
                    <>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Nearest Deadline</div>
                        <div className="mono" style={{ fontWeight: 600 }}>#{nearest.id} – {nearest.title}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>Due: {formatDeadline(nearest.deadline)}</div>
                      </div>

                      <div style={{ borderTop: '1px solid #ddd6fe', paddingTop: 10 }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Upcoming Deadlines</div>
                        {upcoming.length === 0 ? (
                          <div style={{ color: 'var(--text-muted)' }}>No other upcoming deadlines.</div>
                        ) : (
                          <ol style={{ margin: 0, paddingLeft: 16, color: 'var(--text-secondary)', maxHeight: 150, overflowY: 'auto' }}>
                            {upcoming.map((t) => (
                              <li key={t.id}>#{t.id} – {t.title} ({formatDeadline(t.deadline)})</li>
                            ))}
                          </ol>
                        )}
                      </div>

                      <div style={{ color: 'var(--text-secondary)', borderTop: '1px solid #ddd6fe', paddingTop: 10, lineHeight: 1.5 }}>
                        <strong>Why This Task Comes First:</strong> Task #{nearest.id} – {nearest.title} has the earliest due date ({formatDeadline(nearest.deadline)}), so it sits at the leftmost position of the BST.
                      </div>

                      <div style={{ color: 'var(--text-secondary)', borderTop: '1px solid #ddd6fe', paddingTop: 10, lineHeight: 1.5 }}>
                        <strong>BST Property:</strong> Earlier deadlines are placed in the <strong>left subtree</strong>, while later (or equal) deadlines are placed in the <strong>right subtree</strong>.
                      </div>

                      <div style={{ color: 'var(--text-secondary)', borderTop: '1px solid #ddd6fe', paddingTop: 10, lineHeight: 1.5 }}>
                        <strong>Inorder Traversal:</strong> Visiting Left → Root → Right produces all pending tasks in ascending chronological deadline order.
                      </div>

                      <div style={{ color: 'var(--text-secondary)', borderTop: '1px solid #ddd6fe', paddingTop: 10, lineHeight: 1.5 }}>
                        <strong>Next Deadline:</strong> {upcoming[0] ? `After #${nearest.id}, the next task due is #${upcoming[0].id} – ${upcoming[0].title} (${formatDeadline(upcoming[0].deadline)}).` : 'No additional deadlines after this task.'}
                      </div>
                    </>
                  )}
                </div>
              );
            })()}

            {isLinkedList && (
              <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>Pending Tasks</span>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{pendingTasks.length}</span>
                </div>

                {pendingTasks.length === 0 ? (
                  <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>No pending tasks.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 'calc(100vh - 340px)', overflowY: 'auto', paddingRight: 2 }}>
                    {pendingTasks.map((t) => {
                      const pLabel = t.priority === 3 ? 'High' : t.priority === 2 ? 'Medium' : 'Low';
                      const pBg = t.priority === 3 ? 'var(--priority-high-bg)' : t.priority === 2 ? 'var(--priority-medium-bg)' : 'var(--priority-low-bg)';
                      const pText = t.priority === 3 ? 'var(--priority-high-text)' : t.priority === 2 ? 'var(--priority-medium-text)' : 'var(--priority-low-text)';
                      const isSelected = searchFeedback?.foundId === t.id;

                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setInputId(String(t.id));
                            runSearch(t.id);
                          }}
                          style={{
                            textAlign: 'left',
                            padding: '9px 10px',
                            borderRadius: 'var(--radius-sm)',
                            border: isSelected ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                            background: isSelected ? 'var(--accent-soft)' : '#ffffff',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 4,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                            <span className="mono" style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-text)' }}>#{t.id}</span>
                            <span style={{ padding: '1px 7px', borderRadius: 999, background: pBg, color: pText, fontSize: 10.5, fontWeight: 600 }}>
                              {pLabel}
                            </span>
                          </div>
                          <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {t.title}
                          </div>
                          <div className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {formatDeadline(t.deadline)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
            <DiagramCanvas minHeight={440}>{renderDiagram()}</DiagramCanvas>
            <StepPlayer steps={steps} currentIndex={stepIdx} onChangeIndex={setStepIdx} />

            {structure === 'bst' && (() => {
              const parseD = (d) => {
                const s = String(d || '').padStart(8, '0');
                return new Date(Number(s.slice(4, 8)), Number(s.slice(2, 4)) - 1, Number(s.slice(0, 2)));
              };
              const todayDate = parseD(state?.today || '17122026');
              const withDays = pendingTasks
                .map((t) => {
                  const dt = parseD(t.deadline);
                  const diffDays = Math.round((dt - todayDate) / 86400000);
                  return { ...t, diffDays, time: dt.getTime() };
                })
                .sort((a, b) => a.time - b.time);

              const nearestId = withDays[0]?.id ?? null;
              const groups = [
                { id: 'urgent', title: 'Urgent Deadlines (≤ 3d)', items: withDays.filter((t) => t.diffDays <= 3), bg: '#FCE1E1', text: '#A52222', border: '#F3B4B4' },
                { id: 'upcoming', title: 'Upcoming Deadlines (4–7d)', items: withDays.filter((t) => t.diffDays > 3 && t.diffDays <= 7), bg: '#FFF0CC', text: '#94600A', border: '#F1D58A' },
                { id: 'later', title: 'Later Deadlines (> 7d)', items: withDays.filter((t) => t.diffDays > 7), bg: '#DDF4E5', text: '#176B43', border: '#A8DDBB' },
              ];

              return (
                <div className="card" style={{ padding: 16 }}>
                  <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 600 }}>Deadline Breakdown</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                    {groups.map((g) => (
                      <div
                        key={g.id}
                        style={{
                          padding: 12,
                          borderRadius: 'var(--radius-sm)',
                          border: `1.5px solid ${g.border}`,
                          background: g.bg,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: g.text }}>{g.title}</span>
                          <span className="mono" style={{ fontSize: 11, fontWeight: 700, color: g.text }}>{g.items.length}</span>
                        </div>

                        {g.items.length === 0 ? (
                          <p style={{ margin: 0, fontSize: 11.5, color: 'var(--text-muted)' }}>No tasks in this period.</p>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {g.items.map((t) => (
                              <div
                                key={t.id}
                                style={{
                                  padding: '6px 8px',
                                  borderRadius: 6,
                                  background: '#ffffff',
                                  border: t.id === nearestId ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                                  fontSize: 12,
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                                  <span className="mono" style={{ fontWeight: 700, color: 'var(--accent-text)' }}>#{t.id}</span>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    {t.diffDays < 0 && (
                                      <span style={{ padding: '1px 5px', borderRadius: 999, background: 'var(--priority-high-bg)', color: 'var(--priority-high-text)', fontSize: 10, fontWeight: 600 }}>
                                        Overdue
                                      </span>
                                    )}
                                    <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatDeadline(t.deadline)}</span>
                                  </div>
                                </div>
                                <div style={{ fontWeight: 500, color: 'var(--text-primary)', marginTop: 2 }}>{t.title}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
            {structure === 'max-heap' && (() => {
              const rootTask = state?.structures?.maxHeap?.array?.[0] ?? null;
              const rootPriority = rootTask?.priority ?? null;
              const rootId = rootTask?.id ?? null;
              const toSortable = (d) => {
                const s = String(d || '').padStart(8, '0');
                return `${s.slice(4, 8)}${s.slice(2, 4)}${s.slice(0, 2)}`;
              };
              const groups = [
                { p: 3, title: 'Highest Priority — High (P3)', bg: '#FCE1E1', text: '#A52222', border: '#F3B4B4' },
                { p: 2, title: 'Medium Priority — Medium (P2)', bg: '#FFF0CC', text: '#94600A', border: '#F1D58A' },
                { p: 1, title: 'Lowest Priority — Low (P1)', bg: '#DDF4E5', text: '#176B43', border: '#A8DDBB' },
              ];

              return (
                <div className="card" style={{ padding: 16, width: '100%' }}>
                  <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 600 }}>Task Priority Breakdown</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
                    {groups.map((g) => {
                      const items = pendingTasks
                        .filter((t) => t.priority === g.p)
                        .sort((a, b) => toSortable(a.deadline).localeCompare(toSortable(b.deadline)));

                      return (
                        <div
                          key={g.p}
                          style={{
                            padding: 12,
                            borderRadius: 'var(--radius-sm)',
                            border: `1.5px solid ${g.border}`,
                            background: g.bg,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 8,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                            <span style={{ fontSize: 12, fontWeight: 600, color: g.text }}>{g.title}</span>
                            <span className="mono" style={{ fontSize: 11, fontWeight: 700, color: g.text }}>{items.length}</span>
                          </div>

                          {items.length === 0 ? (
                            <p style={{ margin: 0, fontSize: 11.5, color: 'var(--text-muted)' }}>No tasks in this priority level.</p>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                              {items.map((t) => (
                                <div
                                  key={t.id}
                                  style={{
                                    padding: '6px 8px',
                                    borderRadius: 6,
                                    background: '#ffffff',
                                    border: t.id === rootId ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                                    fontSize: 12,
                                  }}
                                >
                                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                                    <span className="mono" style={{ fontWeight: 700, color: 'var(--accent-text)' }}>#{t.id}</span>
                                    <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatDeadline(t.deadline)}</span>
                                  </div>
                                  <div style={{ fontWeight: 500, color: 'var(--text-primary)', marginTop: 2 }}>{t.title}</div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

      {isLinkedList && (() => {
        const ll = state?.structures?.linkedList;
        const selectedTask = searchFeedback?.foundId
          ? pendingTasks.find((t) => t.id === searchFeedback.foundId) || null
          : null;
        const pLabel = (p) => (p === 3 ? 'High (P3)' : p === 2 ? 'Medium (P2)' : 'Low (P1)');

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14 }}>
              <div className="card" style={{ padding: 16, background: '#F0EDFF', borderColor: '#DDD6FE', boxShadow: 'var(--shadow-sm)' }}>
                <h3 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 600, color: '#6345C7' }}>Selected Node Details</h3>
                {!selectedTask ? (
                  <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    Click a node or search by Task ID to inspect its details.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, color: 'var(--text-primary)' }}>
                    <div><strong>ID:</strong> <span className="mono" style={{ color: '#6345C7', fontWeight: 600 }}>#{selectedTask.id}</span></div>
                    <div><strong>Title:</strong> {selectedTask.title}</div>
                    <div><strong>Priority:</strong> {pLabel(selectedTask.priority)}</div>
                    <div><strong>Deadline:</strong> <span className="mono">{formatDeadline(selectedTask.deadline)}</span></div>
                    <div><strong>Status:</strong> {selectedTask.completed ? 'Completed' : 'Pending'}</div>
                  </div>
                )}
              </div>

              <div className="card" style={{ padding: 16, background: '#EAF8F1', borderColor: '#BDEBD2', boxShadow: 'var(--shadow-sm)' }}>
                <h3 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 600, color: '#25845B' }}>Linked List Insights</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5, color: 'var(--text-primary)' }}>
                  <div><strong>Total Nodes:</strong> <span className="mono" style={{ color: '#25845B', fontWeight: 600 }}>{ll?.nodes?.length ?? 0}</span></div>
                  <div><strong>HEAD Task ID:</strong> <span className="mono" style={{ color: '#25845B', fontWeight: 600 }}>{ll?.head !== null && ll?.head !== undefined ? `#${ll.head}` : 'NULL'}</span></div>
                  <div><strong>TAIL Task ID:</strong> <span className="mono" style={{ color: '#25845B', fontWeight: 600 }}>{ll?.tail !== null && ll?.tail !== undefined ? `#${ll.tail}` : 'NULL'}</span></div>
                </div>
              </div>

              <div className="card" style={{ padding: 16, background: '#EEF3FF', borderColor: '#C9D8FA', boxShadow: 'var(--shadow-sm)' }}>
                <h3 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 600, color: '#4266B5' }}>Time Complexity</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5, color: 'var(--text-primary)' }}>
                  <div><strong>Search by ID:</strong> <code className="mono" style={{ color: '#4266B5', fontWeight: 600 }}>O(n)</code> — traverses from HEAD.</div>
                  <div><strong>Insertion at head:</strong> <code className="mono" style={{ color: '#4266B5', fontWeight: 600 }}>O(1)</code> — updates HEAD pointer.</div>
                  <div><strong>Deletion by ID:</strong> <code className="mono" style={{ color: '#4266B5', fontWeight: 600 }}>O(n)</code> — locates node &amp; relinks.</div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 16, background: 'var(--bg-sidebar)', borderColor: '#ddd6fe' }}>
              <h3 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 600, color: 'var(--accent-text)' }}>How a Linked List Works</h3>
              <p style={{ margin: '0 0 12px', fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Each <strong>node</strong> stores task <strong>data</strong> and a <strong>next</strong> pointer to the following node. <strong>HEAD</strong> points to the first node, <strong>TAIL</strong> points to the last node, and the final node&apos;s <code>next</code> pointer is <strong>NULL</strong>.
              </p>
              <div className="mono" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, fontSize: 12, color: 'var(--text-primary)' }}>
                <span style={{ padding: '3px 8px', borderRadius: 6, border: '1px dashed var(--border-strong)', background: '#fff' }}>HEAD</span>
                <span>→</span>
                <span style={{ padding: '4px 10px', borderRadius: 6, background: 'var(--node-bg)', color: '#fff' }}>[ Data | next ]</span>
                <span>→</span>
                <span style={{ padding: '4px 10px', borderRadius: 6, background: 'var(--node-bg)', color: '#fff' }}>[ Data | next ]</span>
                <span style={{ color: 'var(--accent-text)', fontWeight: 700 }}>(TAIL)</span>
                <span>→</span>
                <span style={{ padding: '3px 8px', borderRadius: 6, border: '1px solid var(--border)', background: '#fff' }}>NULL</span>
              </div>
            </div>
          </div>
        );
      })()}

      {structure === 'hash-table' && (() => {
        const ht = state?.structures?.hashTable;
        const buckets = ht?.buckets || [];
        const totalRecords = buckets.reduce((sum, b) => sum + b.chain.length, 0);
        const occupiedBuckets = buckets.filter((b) => b.chain.length > 0).length;
        const collisionBuckets = buckets.filter((b) => b.chain.length > 1);
        const maxChain = buckets.reduce((m, b) => Math.max(m, b.chain.length), 0);
        const sampleCollision = collisionBuckets[0] || null;

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14 }}>
              <div className="card" style={{ padding: 16, background: '#EAF8F1', borderColor: '#BDEBD2', boxShadow: 'var(--shadow-sm)' }}>
                <h3 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 600, color: '#25845B' }}>Hash Table Insights</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, color: 'var(--text-primary)' }}>
                  <div><strong>Total Task Records:</strong> <span className="mono" style={{ color: '#25845B', fontWeight: 600 }}>{totalRecords}</span></div>
                  <div><strong>Total Buckets:</strong> <span className="mono" style={{ color: '#25845B', fontWeight: 600 }}>{ht?.size ?? 10}</span></div>
                  <div><strong>Occupied Buckets:</strong> <span className="mono" style={{ color: '#25845B', fontWeight: 600 }}>{occupiedBuckets}</span></div>
                  <div><strong>Collision Buckets:</strong> <span className="mono" style={{ color: '#25845B', fontWeight: 600 }}>{collisionBuckets.length}</span></div>
                  <div><strong>Max Chain Length:</strong> <span className="mono" style={{ color: '#25845B', fontWeight: 600 }}>{maxChain}</span></div>
                </div>
              </div>

              <div className="card" style={{ padding: 16, background: '#F0EDFF', borderColor: '#DDD6FE', boxShadow: 'var(--shadow-sm)' }}>
                <h3 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 600, color: '#6345C7' }}>Collision Analysis</h3>
                <p style={{ margin: '0 0 8px', fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  <strong>Separate Chaining</strong> stores colliding keys in a linked list at the same bucket.
                </p>
                {!sampleCollision ? (
                  <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>No collisions currently in the Hash Table.</p>
                ) : (
                  <div style={{ fontSize: 12, color: 'var(--text-primary)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div className="mono" style={{ padding: '5px 8px', borderRadius: 6, background: '#ffffff', border: '1px solid #DDD6FE' }}>
                      [{sampleCollision.index}] → {sampleCollision.chain.map((t) => `#${t.id}`).join(' → ')} → NULL
                    </div>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      {sampleCollision.chain.map((t) => `${t.id} % 10`).join(' = ')} = <strong>{sampleCollision.index}</strong>
                    </div>
                  </div>
                )}
              </div>

              <div className="card" style={{ padding: 16, background: '#EEF3FF', borderColor: '#C9D8FA', boxShadow: 'var(--shadow-sm)' }}>
                <h3 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 600, color: '#4266B5' }}>Time Complexity</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5, color: 'var(--text-primary)' }}>
                  <div><strong>Average Insertion:</strong> <code className="mono" style={{ color: '#4266B5', fontWeight: 600 }}>O(1)</code> (insert at head)</div>
                  <div><strong>Average Search:</strong> <code className="mono" style={{ color: '#4266B5', fontWeight: 600 }}>O(1)</code></div>
                  <div><strong>Worst-Case:</strong> <code className="mono" style={{ color: '#4266B5', fontWeight: 600 }}>O(n)</code> (all keys in one bucket)</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Performance depends on chain length and key distribution.</div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 16, background: 'var(--bg-sidebar)', borderColor: '#ddd6fe' }}>
              <h3 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 600, color: 'var(--accent-text)' }}>How Hashing Works</h3>
              <ol style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                <li>Take the <strong>Task ID</strong>.</li>
                <li>Calculate bucket index using <code className="mono">id % 10</code>.</li>
                <li>Locate the target bucket (<code className="mono">0..9</code>).</li>
                <li>Handle collisions using <strong>Separate Chaining</strong>.</li>
                <li>Insert the new node at the <strong>head</strong> of the bucket&apos;s chain.</li>
              </ol>
            </div>
          </div>
        );
      })()}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.title}
        message={confirmAction?.message}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          const fn = confirmAction?.run;
          setConfirmAction(null);
          if (fn) fn();
        }}
      />
    </div>
  );
}

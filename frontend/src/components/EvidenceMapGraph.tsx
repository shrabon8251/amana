// AMANA — Evidence Map graph (F2, the signature feature).
//
// Desktop/tablet (≥768px): React Flow, four columns —
// Category (x=0, 190px) → Record (x=300, 250px) → Evidence (x=640, 220px,
// dashed) → People (x=960, 200px pill with avatar). Smoothstep edges:
// category amber animated, evidence dim, people blue with action label.
// MiniMap bottom-right (desktop), Controls bottom-left, dotted background.
// Nodes are not draggable. Tap a record opens it; a locked node triggers
// the server denial. Gap = non-locked record with no evidence or status
// other than Complete; gaps pulse amber.
// Phone (<768px): vertical tree — category node, then indented record
// nodes with evidence titles, "No evidence yet — gap", and people/access.
//
// The screen passes ALL records (visible full + locked masked) and the
// filters; this component builds the layout. It never fetches data.

import { useEffect, useMemo, useState } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MiniMap,
  Position,
} from 'reactflow';
import type { Edge, Node, NodeProps } from 'reactflow';
import 'reactflow/dist/style.css';
import type {
  EvidenceDocument,
  FamilyMember,
  Permission,
  Record as AmanaRecord,
} from '../lib/types';
import { categoryLabel, statusLabel } from '../lib/i18n';
import { useApp } from '../lib/store';
import { Avatar } from './bits';

export interface MapData {
  records: AmanaRecord[];
  documents: EvidenceDocument[];
  permissions: Permission[];
  members: FamilyMember[];
}

function useIsMobile(): boolean {
  const [mobile, setMobile] = useState(
    () => window.matchMedia('(max-width: 767px)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = () => setMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return mobile;
}

type NodeData = {
  label: string;
  sub?: string;
  gap?: boolean;
  locked?: boolean;
  tone: 'category' | 'record' | 'evidence' | 'person';
  recordId?: string;
  avatarName?: string;
};

function CategoryNode({ data }: NodeProps<NodeData>) {
  return (
    <div className="w-[190px] rounded-xl border-2 border-[#f59e0b]/60 bg-[#fef3c7] px-3 py-2.5 text-sm font-semibold text-[#92400e] dark:bg-amber-900/40 dark:text-amber-200">
      <Handle type="source" position={Position.Right} style={{ opacity: 0, width: 1, height: 1, border: 'none', background: 'transparent' }} />
      {data.label}
    </div>
  );
}

function RecordNode({ data }: NodeProps<NodeData>) {
  const { lang } = useApp();
  return (
    <div
      className={`w-[250px] cursor-pointer rounded-xl border-2 bg-white px-3 py-2.5 shadow-sm dark:bg-[#121c31] ${
        data.gap
          ? 'animate-pulse border-[#f59e0b] ring-2 ring-[#f59e0b]/40'
          : 'border-[#d7deea] dark:border-slate-600'
      } ${data.locked ? 'border-red-400 dark:border-red-500/70' : ''}`}
    >
      <Handle type="target" position={Position.Left} style={{ opacity: 0, width: 1, height: 1, border: 'none', background: 'transparent' }} />
      <Handle type="source" position={Position.Right} style={{ opacity: 0, width: 1, height: 1, border: 'none', background: 'transparent' }} />
      <p className="text-sm font-semibold leading-snug">
        {data.locked ? `🔒 ${lang === 'bn' ? 'লক করা রেকর্ড' : 'Locked record'}` : data.label}
      </p>
      {data.sub && <p className="mt-0.5 text-xs text-[#52627a] dark:text-[#a8b3c7]">{data.sub}</p>}
      {data.gap && (
        <p className="mt-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
          {lang === 'bn' ? '⚠ ফাঁক — প্রমাণ নেই' : '⚠ Gap — no evidence'}
        </p>
      )}
    </div>
  );
}

function EvidenceNode({ data }: NodeProps<NodeData>) {
  return (
    <div className="w-[220px] rounded-xl border-2 border-dashed border-slate-400 bg-slate-50 px-3 py-2.5 dark:border-slate-500 dark:bg-[#16233f]">
      <Handle type="target" position={Position.Left} style={{ opacity: 0, width: 1, height: 1, border: 'none', background: 'transparent' }} />
      <p className="truncate text-sm font-medium">{data.label}</p>
      {data.sub && <p className="text-xs text-[#52627a] dark:text-[#a8b3c7]">{data.sub}</p>}
    </div>
  );
}

function PersonNode({ data }: NodeProps<NodeData>) {
  return (
    <div className="flex w-[200px] items-center gap-2 rounded-full border border-[#93c5fd] bg-[#dbeafe] px-2 py-1.5 dark:bg-[#1b3268] dark:text-[#dbeafe]">
      <Handle type="target" position={Position.Left} style={{ opacity: 0, width: 1, height: 1, border: 'none', background: 'transparent' }} />
      <Avatar name={data.avatarName ?? data.label} size={28} />
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold leading-tight">{data.label}</span>
        {data.sub && <span className="block truncate text-[11px] leading-tight opacity-80">{data.sub}</span>}
      </span>
    </div>
  );
}

const NODE_TYPES = {
  category: CategoryNode,
  record: RecordNode,
  evidence: EvidenceNode,
  person: PersonNode,
};

const CATEGORY_ORDER = ['LAND', 'FINANCIAL', 'DEBT', 'INSURANCE', 'IDENTITY', 'CONTACTS', 'INSTRUCTIONS'];

export default function EvidenceMapGraph({
  data,
  category,
  gapsOnly,
  onSelect,
  onLocked,
  height = 560,
  compact = false,
}: {
  data: MapData;
  category?: string;
  gapsOnly: boolean;
  onSelect: (record: AmanaRecord) => void;
  onLocked: (record: AmanaRecord) => void;
  /** Preview height in px (full screen uses 560). */
  height?: number;
  /** Embedded preview: hides the pan/zoom controls and MiniMap. */
  compact?: boolean;
}) {
  const { lang } = useApp();
  const isMobile = useIsMobile();
  const { records, documents, permissions, members } = data;

  const { nodes, edges, gapCount } = useMemo(() => {
    const isGap = (rec: AmanaRecord) =>
      !rec.locked && (documents.filter((d) => d.recordId === rec.id).length === 0 || rec.status !== 'COMPLETE');
    let filtered = category ? records.filter((r) => r.category === category) : [...records];
    if (gapsOnly) filtered = filtered.filter((r) => isGap(r));
    filtered = [...filtered].sort((a, b) => {
      const ca = CATEGORY_ORDER.indexOf(a.category);
      const cb = CATEGORY_ORDER.indexOf(b.category);
      if (ca !== cb) return ca - cb;
      return (a.locked ? 'zzzz' : a.title).localeCompare(b.locked ? 'zzzz' : b.title);
    });

    const nodes: Node<NodeData>[] = [];
    const edges: Edge[] = [];
    const rowY = new Map<string, number>();
    filtered.forEach((rec, i) => {
      const y = 20 + i * 110;
      rowY.set(rec.id, y);
      nodes.push({
        id: `rec-${rec.id}`,
        type: 'record',
        position: { x: 300, y },
        data: {
          label: rec.title,
          sub: statusLabel(lang, rec.status),
          gap: isGap(rec),
          locked: rec.locked,
          tone: 'record',
          recordId: rec.id,
        },
      });
    });

    const cats = Array.from(new Set(filtered.map((r) => r.category)));
    cats.forEach((cat) => {
      const rows = filtered.filter((r) => r.category === cat);
      const first = rowY.get(rows[0].id) ?? 20;
      const last = rowY.get(rows[rows.length - 1].id) ?? 20;
      nodes.push({
        id: `cat-${cat}`,
        type: 'category',
        position: { x: 0, y: first + (last - first) / 2 - 10 },
        data: { label: categoryLabel(lang, cat), tone: 'category' },
      });
      rows.forEach((rec) => {
        edges.push({
          id: `e-cat-${rec.id}`,
          source: `cat-${cat}`,
          target: `rec-${rec.id}`,
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#f59e0b', strokeWidth: 1.5 },
        });
      });
    });

    filtered.forEach((rec) => {
      const docs = documents.filter((d) => d.recordId === rec.id);
      docs.forEach((doc, i) => {
        const y = (rowY.get(rec.id) ?? 20) + i * 56;
        nodes.push({
          id: `doc-${doc.id}`,
          type: 'evidence',
          position: { x: 640, y },
          data: { label: doc.title ?? doc.filename, sub: doc.reviewStatus, tone: 'evidence' },
        });
        edges.push({
          id: `e-doc-${doc.id}`,
          source: `rec-${rec.id}`,
          target: `doc-${doc.id}`,
          type: 'smoothstep',
          style: { stroke: '#94a3b8', strokeWidth: 1.5 },
        });
      });
    });

    const memberById = new Map(members.map((m) => [m.id, m]));
    const personOrder: string[] = [];
    filtered.forEach((rec) => {
      permissions
        .filter((p) => p.recordId === rec.id && !p.revokedAt)
        .forEach((p) => {
          if (!personOrder.includes(p.memberId)) personOrder.push(p.memberId);
        });
    });
    personOrder.forEach((memberId, i) => {
      const member = memberById.get(memberId);
      if (!member) return;
      nodes.push({
        id: `per-${memberId}`,
        type: 'person',
        position: { x: 960, y: 20 + i * 90 },
        data: { label: member.name, sub: member.relationship, tone: 'person', avatarName: member.name },
      });
    });
    filtered.forEach((rec) => {
      permissions
        .filter((p) => p.recordId === rec.id && !p.revokedAt)
        .forEach((p) => {
          edges.push({
            id: `e-per-${rec.id}-${p.memberId}`,
            source: `rec-${rec.id}`,
            target: `per-${p.memberId}`,
            type: 'smoothstep',
            label: p.actions.join(' · '),
            style: { stroke: '#60a5fa', strokeWidth: 1.5 },
          });
        });
    });

    return { nodes, edges, gapCount: filtered.filter((r) => isGap(r)).length };
  }, [records, documents, permissions, members, category, gapsOnly, lang]);

  const visibleCount = records.filter((r) => !r.locked).length;

  const handleNodeClick = (_e: unknown, node: Node<NodeData>) => {
    if (node.type !== 'record' || !node.data.recordId) return;
    const rec = records.find((r) => r.id === node.data.recordId);
    if (!rec) return;
    if (rec.locked) onLocked(rec);
    else onSelect(rec);
  };

  if (isMobile) {
    const cats = Array.from(new Set(records.map((r) => r.category)));
    const shownCats = category ? cats.filter((c) => c === category) : cats;
    return (
      <div className="space-y-4">
        {shownCats.map((cat) => {
          let catRecords = records.filter((r) => r.category === cat);
          if (gapsOnly) {
            catRecords = catRecords.filter(
              (r) => !r.locked && (documents.filter((d) => d.recordId === r.id).length === 0 || r.status !== 'COMPLETE'),
            );
          }
          if (catRecords.length === 0) return null;
          return (
            <div key={cat} className="card p-3">
              <p className="text-xs font-bold uppercase tracking-wide text-[#52627a] dark:text-[#a8b3c7]">
                {categoryLabel(lang, cat)}
              </p>
              <div className="mt-2 space-y-2">
                {catRecords.map((rec) => {
                  const docs = documents.filter((d) => d.recordId === rec.id);
                  const people = permissions
                    .filter((p) => p.recordId === rec.id && !p.revokedAt)
                    .map((p) => `${p.memberName} (${p.actions.join('+')})`);
                  const gap = !rec.locked && (docs.length === 0 || rec.status !== 'COMPLETE');
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => (rec.locked ? onLocked(rec) : onSelect(rec))}
                      className={`block w-full rounded-xl border p-3 text-left ${
                        gap
                          ? 'animate-pulse border-[#f59e0b] ring-1 ring-[#f59e0b]/40'
                          : 'border-[#d7deea] dark:border-slate-600'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">
                          {rec.locked ? `🔒 ${lang === 'bn' ? 'লক করা রেকর্ড' : 'Locked record'}` : rec.title}
                        </span>
                        <span className="chip bg-slate-100 text-slate-600 dark:bg-slate-700/60 dark:text-slate-200">
                          {statusLabel(lang, rec.status)}
                        </span>
                      </span>
                      {!rec.locked && (
                        <span className="mt-1 block text-xs text-[#52627a] dark:text-[#a8b3c7]">
                          {docs.length === 0
                            ? lang === 'bn'
                              ? '⚠ এখনো কোনো প্রমাণ নেই — ফাঁক'
                              : '⚠ No evidence yet — gap'
                            : docs.map((d) => d.title ?? d.filename).join(', ')}
                          {people.length > 0 && ` · ${people.join(', ')}`}
                        </span>
                      )}
                      {rec.locked && (
                        <span className="mt-1 block text-xs text-red-600 dark:text-red-400">
                          {lang === 'bn' ? 'খোলার চেষ্টা করুন →' : 'Try to open →'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className="relative overflow-hidden rounded-[20px] border border-[#d7deea] bg-white dark:border-slate-700/60 dark:bg-[#121c31]"
      style={{ height }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        onNodeClick={handleNodeClick}
        fitView
        fitViewOptions={{ maxZoom: 0.95 }}
        minZoom={0.15}
        maxZoom={1.8}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
        {!compact && <Controls position="bottom-left" />}
        <div className="absolute right-3 top-3 z-10 hidden rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold shadow dark:bg-[#16233f]/90 lg:block">
          {lang === 'bn'
            ? `${visibleCount}টি রেকর্ড · ${gapCount}টি ফাঁক`
            : `${visibleCount} records · ${gapCount} gaps`}
        </div>
        {!compact && (
          <div className="hidden lg:block">
            <MiniMap
              position="bottom-right"
              nodeColor={(n) => {
                if (n.type === 'record') return (n.data as NodeData).gap ? '#f59e0b' : '#60a5fa';
                if (n.type === 'category') return '#f59e0b';
                if (n.type === 'person') return '#60a5fa';
                return '#94a3b8';
              }}
            />
          </div>
        )}
      </ReactFlow>
    </div>
  );
}

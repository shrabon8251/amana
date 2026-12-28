// AMANA — Evidence Map graph (F2, the signature feature).
//
// Desktop: four SVG columns — Category → Record → Evidence → People —
// with curved edges. Records with no evidence get a dashed amber outline.
// `gapsOnly` dims everything except records missing evidence.
// Phone: the same data as a vertical tree (no tiny unreadable SVG).
//
// This component only renders data it is given. The backend (or the Demo
// service) already filtered out records the user may not see — a denied
// record never reaches this component.

import { useMemo } from 'react';
import {
  EvidenceDocument,
  FamilyMember,
  Permission,
  Record as AmanaRecord,
} from '../lib/types';
import { categoryLabel, statusLabel } from '../lib/i18n';
import { Lang } from '../lib/types';

interface NodePos {
  id: string;
  kind: 'category' | 'record' | 'evidence' | 'person';
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub?: string;
  tone: 'slate' | 'green' | 'amber' | 'red' | 'blue';
  recordId?: string;
  gap?: boolean;
}

const TONE: Record<NodePos['tone'], { fill: string; stroke: string; text: string }> = {
  slate: { fill: '#f1f5f9', stroke: '#cbd5e1', text: '#0f172a' },
  green: { fill: '#dcfce7', stroke: '#86efac', text: '#14532d' },
  amber: { fill: '#fef3c7', stroke: '#fbbf24', text: '#78350f' },
  red: { fill: '#fee2e2', stroke: '#fca5a5', text: '#7f1d1d' },
  blue: { fill: '#dbeafe', stroke: '#93c5fd', text: '#1e3a8a' },
};

const COL_X = [8, 268, 528, 758];
const COL_W = [220, 220, 200, 174];
const NODE_H = 46;
const NODE_GAP = 12;

export interface MapData {
  records: AmanaRecord[];
  documents: EvidenceDocument[];
  permissions: Permission[];
  members: FamilyMember[];
}

export default function EvidenceMapGraph({
  data,
  gapsOnly,
  lang,
  selectedId,
  onSelect,
}: {
  data: MapData;
  gapsOnly: boolean;
  lang: Lang;
  selectedId?: string;
  onSelect?: (recordId: string) => void;
}) {
  const { nodes, edges, height } = useMemo(() => {
    const { records, documents, permissions, members } = data;
    const nodes: NodePos[] = [];
    const edges: { x1: number; y1: number; x2: number; y2: number; dim: boolean }[] = [];

    const categories = Array.from(new Set(records.map((r) => r.category)));
    const catY = new Map<string, number>();
    categories.forEach((cat, i) => {
      const y = 16 + i * (NODE_H + NODE_GAP);
      catY.set(cat, y);
      nodes.push({
        id: `cat-${cat}`,
        kind: 'category',
        x: COL_X[0],
        y,
        w: COL_W[0],
        h: NODE_H,
        label: categoryLabel(lang, cat),
        tone: 'slate',
      });
    });

    const recY = new Map<string, number>();
    let recRow = 0;
    const sortedRecords = [...records].sort((a, b) =>
      a.category === b.category
        ? a.title.localeCompare(b.title)
        : a.category.localeCompare(b.category),
    );
    for (const rec of sortedRecords) {
      const y = 16 + recRow * (NODE_H + NODE_GAP);
      recRow += 1;
      recY.set(rec.id, y);
      const hasEvidence = documents.some((d) => d.recordId === rec.id);
      const tone =
        rec.status === 'COMPLETE' ? 'green' : rec.status === 'NEEDS_EVIDENCE' ? 'amber' : 'red';
      nodes.push({
        id: `rec-${rec.id}`,
        kind: 'record',
        x: COL_X[1],
        y,
        w: COL_W[1],
        h: NODE_H,
        label: rec.title,
        sub: statusLabel(lang, rec.status),
        tone,
        recordId: rec.id,
        gap: !hasEvidence,
      });
      const cy = (catY.get(rec.category) ?? 16) + NODE_H / 2;
      edges.push({
        x1: COL_X[0] + COL_W[0],
        y1: cy,
        x2: COL_X[1],
        y2: y + NODE_H / 2,
        dim: gapsOnly && hasEvidence,
      });
    }

    const docY = new Map<string, number>();
    documents.forEach((doc, i) => {
      const y = 16 + i * (NODE_H + NODE_GAP);
      docY.set(doc.id, y);
      nodes.push({
        id: `doc-${doc.id}`,
        kind: 'evidence',
        x: COL_X[2],
        y,
        w: COL_W[2],
        h: NODE_H,
        label: doc.filename,
        sub: doc.reviewStatus,
        tone: 'blue',
      });
      const ry = (recY.get(doc.recordId) ?? 16) + NODE_H / 2;
      edges.push({
        x1: COL_X[1] + COL_W[1],
        y1: ry,
        x2: COL_X[2],
        y2: y + NODE_H / 2,
        dim: gapsOnly,
      });
    });

    const memberById = new Map(members.map((m) => [m.id, m]));
    const people = Array.from(
      new Set(permissions.filter((p) => !p.revokedAt).map((p) => p.memberId)),
    );
    people.forEach((memberId, i) => {
      const member = memberById.get(memberId);
      if (!member) return;
      const y = 16 + i * (NODE_H + NODE_GAP);
      nodes.push({
        id: `per-${memberId}`,
        kind: 'person',
        x: COL_X[3],
        y,
        w: COL_W[3],
        h: NODE_H,
        label: member.name,
        sub: member.relationship,
        tone: 'slate',
      });
      for (const p of permissions.filter(
        (x) => x.memberId === memberId && !x.revokedAt,
      )) {
        const ry = (recY.get(p.recordId) ?? 16) + NODE_H / 2;
        edges.push({
          x1: COL_X[1] + COL_W[1],
          y1: ry,
          x2: COL_X[3],
          y2: y + NODE_H / 2,
          dim: gapsOnly,
        });
      }
    });

    const rows = Math.max(categories.length, recRow, documents.length, people.length, 1);
    return { nodes, edges, height: 16 + rows * (NODE_H + NODE_GAP) + 16 };
  }, [data, gapsOnly, lang]);

  const curve = (e: { x1: number; y1: number; x2: number; y2: number }) => {
    const mx = (e.x1 + e.x2) / 2;
    return `M ${e.x1} ${e.y1} C ${mx} ${e.y1}, ${mx} ${e.y2}, ${e.x2} ${e.y2}`;
  };

  const dimNode = (n: NodePos) =>
    gapsOnly && n.kind === 'record' && !n.gap ? 0.25 : 1;

  return (
    <div>
      {/* Desktop graph */}
      <div className="hidden overflow-x-auto md:block">
        <svg
          width={960}
          height={height}
          viewBox={`0 0 960 ${height}`}
          className="min-w-[960px]"
          role="img"
          aria-label="Evidence Map"
        >
          {edges.map((e, i) => (
            <path
              key={i}
              d={curve(e)}
              fill="none"
              stroke="#94a3b8"
              strokeWidth={1.5}
              opacity={e.dim ? 0.15 : 0.6}
            />
          ))}
          {nodes.map((n) => {
            const tone = TONE[n.tone];
            const selected = n.recordId === selectedId;
            return (
              <g
                key={n.id}
                opacity={dimNode(n)}
                onClick={n.recordId && onSelect ? () => onSelect(n.recordId as string) : undefined}
                style={n.recordId && onSelect ? { cursor: 'pointer' } : undefined}
              >
                <rect
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height={n.h}
                  rx={10}
                  fill={tone.fill}
                  stroke={selected ? '#2563eb' : tone.stroke}
                  strokeWidth={selected ? 2.5 : 1.5}
                  strokeDasharray={n.gap ? '5 3' : undefined}
                />
                <text
                  x={n.x + 12}
                  y={n.y + (n.sub ? 20 : 28)}
                  fontSize={13}
                  fontWeight={600}
                  fill={tone.text}
                >
                  {n.label.length > 26 ? `${n.label.slice(0, 25)}…` : n.label}
                </text>
                {n.sub && (
                  <text x={n.x + 12} y={n.y + 36} fontSize={11} fill={tone.text} opacity={0.75}>
                    {n.sub.length > 28 ? `${n.sub.slice(0, 27)}…` : n.sub}
                  </text>
                )}
                {n.gap && (
                  <text x={n.x + n.w - 12} y={n.y + 18} fontSize={11} textAnchor="end" fill="#b45309" fontWeight={700}>
                    ⚠ gap
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Phone vertical tree */}
      <div className="space-y-4 md:hidden">
        {Array.from(new Set(data.records.map((r) => r.category))).map((cat) => (
          <div key={cat} className="card p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              {categoryLabel(lang, cat)}
            </p>
            <div className="mt-2 space-y-2">
              {data.records
                .filter((r) => r.category === cat)
                .map((rec) => {
                  const docs = data.documents.filter((d) => d.recordId === rec.id);
                  const people = data.permissions
                    .filter((p) => p.recordId === rec.id && !p.revokedAt)
                    .map((p) => p.memberName);
                  const gap = docs.length === 0;
                  if (gapsOnly && !gap) return null;
                  return (
                    <button
                      key={rec.id}
                      onClick={() => onSelect?.(rec.id)}
                      className="block w-full rounded-xl border border-slate-200 p-3 text-left dark:border-slate-700"
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{rec.title}</span>
                        <span className="chip bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {statusLabel(lang, rec.status)}
                        </span>
                      </span>
                      <span className="mt-1 block text-xs text-slate-500">
                        {gap
                          ? lang === 'bn'
                            ? '⚠ কোনো প্রমাণ সংযুক্ত নেই'
                            : '⚠ No evidence attached'
                          : `📄 ${docs.length} evidence · 👥 ${people.join(', ') || 'owner only'}`}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

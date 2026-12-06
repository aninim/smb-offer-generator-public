import Dexie, { type Table } from 'dexie';

/**
 * The unsorted inbox. Conceptually this is `parentId: null`, but IndexedDB
 * cannot index null, and a null parent would drop every root node out of the
 * `[parentId+sort]` index. A sentinel keeps the whole outline indexable while
 * meaning exactly what the plan says: no parent, no decision at capture time.
 */
export const ROOT = '__root__';

export type Status = 'open' | 'doing' | 'done' | null;

export interface Node {
  id: string;
  parentId: string; // ROOT === unsorted inbox
  /** Fractional index string ("a0", "a0V") — never an integer. */
  sort: string;
  text: string;
  collapsed: boolean;
  /**
   * null is the default and stays the default. A raw dumped line has no dot.
   * Agent-working is NOT a value here — it is derived from agentJobs at render
   * time, so it can never become a fourth tappable state.
   */
  status: Status;
  createdAt: number;
  updatedAt: number;
  /** Soft delete. Enables undo now and sync tombstones in Phase 4. */
  deletedAt: number | null;
}

/**
 * Raw output of a domain agent. Never written by hand, never touches `nodes` —
 * a signal only becomes a line in your outline if you promote it.
 */
export interface Signal {
  /** Stable across scans, so a dismissal sticks to the thing it dismissed. */
  externalId: string;
  domain: 'system' | 'calendar' | 'family' | 'gmail' | 'market';
  source: string;
  path: string;
  kind: string;
  title: string;
  body: string;
  /** GitHub source when the planning repo has a remote; absent for local-only work. */
  link?: string | null;
  score: number;
  firstSeenAt: number;
  lastSeenAt: number;
  dismissedAt: number | null;
  /** Stopped appearing in a scan — you fixed it, so it leaves quietly. */
  resolvedAt: number | null;
}

export interface Meta {
  key: string;
  value: unknown;
}

export type ProposalValue = 'task' | 'reminder' | 'reference';
export type ProposalState = 'suggested' | 'accepted' | 'dismissed';

/**
 * Lives beside a node, never on it — a wrong guess must never mutate the line
 * you wrote. Matches the PDD §5 `proposals` shape; `kind` is fixed at 'route'
 * here because this is the only proposal kind Phase 3 implements.
 */
export interface Proposal {
  id: string;
  nodeId: string;
  kind: 'route';
  value: ProposalValue;
  confidence: number;
  state: ProposalState;
  source: 'rule' | 'llm';
  createdAt: number;
  updatedAt: number;
}

/**
 * Local-only for Phase 3 — sync/upload is Phase 4 (R2). The blob is the
 * source of truth; `thumbnail` is a small dataURL so rows render one without
 * decoding the full blob first.
 */
export interface Attachment {
  id: string;
  nodeId: string;
  kind: 'photo' | 'file';
  blob: Blob;
  thumbnail: string | null;
  mime: string;
  name: string;
  createdAt: number;
}

class BrainDumpDB extends Dexie {
  nodes!: Table<Node, string>;
  signals!: Table<Signal, string>;
  meta!: Table<Meta, string>;
  proposals!: Table<Proposal, string>;
  attachments!: Table<Attachment, string>;

  constructor() {
    super('brain-dump');
    this.version(1).stores({
      nodes: 'id, [parentId+sort], parentId, status, updatedAt',
    });
    this.version(2).stores({
      signals: 'externalId, domain, score, dismissedAt, resolvedAt',
      meta: 'key',
    });
    this.version(3).stores({
      proposals: 'id, nodeId, state',
      attachments: 'id, nodeId',
    });
  }
}

export const db = new BrainDumpDB();

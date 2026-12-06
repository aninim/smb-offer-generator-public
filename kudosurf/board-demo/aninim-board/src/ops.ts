import { generateKeyBetween } from 'fractional-indexing';
import { db, ROOT, type Node, type Status } from './db';
import { uuidv7 } from './ids';
import {
  childrenOf,
  descendantsOf,
  siblingOffset,
  siblingsOf,
  type OutlineIndex,
} from './outline';

const STATUS_CYCLE: Status[] = [null, 'open', 'doing', 'done'];

/**
 * Writes are fire-and-forget on purpose. The UI must never await a write —
 * `liveQuery` reconciles the screen when the transaction lands.
 */
function write(fn: () => Promise<unknown>): void {
  void fn().catch((err) => console.error('[brain-dump] write failed', err));
}

function stamp(): number {
  return Date.now();
}

function sortBetween(prev: Node | undefined, next: Node | undefined): string {
  return generateKeyBetween(prev?.sort ?? null, next?.sort ?? null);
}

function newNode(parentId: string, sort: string, text = ''): Node {
  const now = stamp();
  return {
    id: uuidv7(),
    parentId,
    sort,
    text,
    collapsed: false,
    status: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
}

function patch(id: string, changes: Partial<Node>): void {
  write(() => db.nodes.update(id, { ...changes, updatedAt: stamp() }));
}

/**
 * Capture from the top bar. Lands in the inbox with no status and no parent —
 * zero decisions. Consecutive captures chain after each other so a rapid-fire
 * burst reads in the order it was thought, not reversed.
 */
export function capture(index: OutlineIndex, text: string, afterId: string | null): Node {
  const roots = childrenOf(index, ROOT);
  const anchor = afterId ? index.byId.get(afterId) : undefined;
  const useAnchor = anchor && anchor.parentId === ROOT ? anchor : undefined;

  const sort = useAnchor
    ? sortBetween(useAnchor, siblingOffset(index, useAnchor, 1))
    : sortBetween(undefined, roots[0]);

  const node = newNode(ROOT, sort, text);
  write(() => db.nodes.add(node));
  return node;
}

/** Enter on a row: a sibling directly below it. */
export function insertSiblingAfter(index: OutlineIndex, node: Node, text = ''): Node {
  const created = newNode(node.parentId, sortBetween(node, siblingOffset(index, node, 1)), text);
  write(() => db.nodes.add(created));
  return created;
}

export function setText(id: string, text: string): void {
  patch(id, { text });
}

export function cycleStatus(node: Node): void {
  const i = STATUS_CYCLE.indexOf(node.status);
  patch(node.id, { status: STATUS_CYCLE[(i + 1) % STATUS_CYCLE.length]! });
}

export function setStatus(id: string, status: Status): void {
  patch(id, { status });
}

/** Triage: reparent a line under a topic, appended at the end of its children. */
export function reparent(index: OutlineIndex, node: Node, parentId: string): void {
  const kids = childrenOf(index, parentId);
  patch(node.id, { parentId, sort: sortBetween(kids[kids.length - 1], undefined) });
  const parent = index.byId.get(parentId);
  // Moving something into a collapsed topic would look like losing it.
  if (parent?.collapsed) patch(parent.id, { collapsed: false });
}

export function toggleCollapse(node: Node): void {
  patch(node.id, { collapsed: !node.collapsed });
}

/** Tab: become a child of the sibling above. No-op if there is none. */
export function indent(index: OutlineIndex, node: Node): boolean {
  const prev = siblingOffset(index, node, -1);
  if (!prev) return false;
  const kids = childrenOf(index, prev.id);
  patch(node.id, { parentId: prev.id, sort: sortBetween(kids[kids.length - 1], undefined) });
  if (prev.collapsed) patch(prev.id, { collapsed: false });
  return true;
}

/** Shift+Tab: become the next sibling of the parent. No-op at root. */
export function outdent(index: OutlineIndex, node: Node): boolean {
  const parent = index.byId.get(node.parentId);
  if (!parent) return false; // already at root
  patch(node.id, {
    parentId: parent.parentId,
    sort: sortBetween(parent, siblingOffset(index, parent, 1)),
  });
  return true;
}

/** Cmd+Up / Cmd+Down: reorder within the sibling list, subtree in tow. */
export function move(index: OutlineIndex, node: Node, direction: -1 | 1): boolean {
  const sibs = siblingsOf(index, node);
  const i = sibs.findIndex((s) => s.id === node.id);
  const target = i + direction;
  if (i === -1 || target < 0 || target >= sibs.length) return false;

  const [prev, next] =
    direction === -1 ? [sibs[target - 1], sibs[target]] : [sibs[target], sibs[target + 1]];
  patch(node.id, { sort: sortBetween(prev, next) });
  return true;
}

/** Soft delete, cascading to descendants so nothing is orphaned mid-tree. */
export function remove(index: OutlineIndex, node: Node): void {
  const now = stamp();
  const ids = [node.id, ...descendantsOf(index, node.id).map((n) => n.id)];
  write(() => db.nodes.where('id').anyOf(ids).modify({ deletedAt: now, updatedAt: now }));
}

export function restore(nodes: Node[]): void {
  const now = stamp();
  write(() =>
    db.nodes
      .where('id')
      .anyOf(nodes.map((n) => n.id))
      .modify({ deletedAt: null, updatedAt: now }),
  );
}

/** Backspace at the start of a line: merge its text up into the row above. */
export function mergeUp(index: OutlineIndex, node: Node, above: Node): number {
  const caret = above.text.length;
  if (node.text) patch(above.id, { text: above.text + node.text });
  remove(index, node);
  return caret;
}

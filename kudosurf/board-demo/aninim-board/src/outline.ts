import { ROOT, type Node } from './db';

export interface OutlineIndex {
  byId: Map<string, Node>;
  /** parentId -> children, sorted by fractional index. */
  children: Map<string, Node[]>;
}

export interface Row {
  node: Node;
  depth: number;
  hasChildren: boolean;
}

export function buildIndex(nodes: Node[]): OutlineIndex {
  const byId = new Map<string, Node>();
  const children = new Map<string, Node[]>();

  for (const n of nodes) {
    if (n.deletedAt) continue;
    byId.set(n.id, n);
    let bucket = children.get(n.parentId);
    if (!bucket) children.set(n.parentId, (bucket = []));
    bucket.push(n);
  }
  for (const bucket of children.values()) {
    bucket.sort((a, b) => (a.sort < b.sort ? -1 : a.sort > b.sort ? 1 : 0));
  }
  return { byId, children };
}

export function childrenOf(index: OutlineIndex, parentId: string): Node[] {
  return index.children.get(parentId) ?? [];
}

/** Visible rows, in screen order, honouring collapse. */
export function flatten(index: OutlineIndex): Row[] {
  const rows: Row[] = [];
  const walk = (parentId: string, depth: number) => {
    for (const node of childrenOf(index, parentId)) {
      const kids = childrenOf(index, node.id);
      rows.push({ node, depth, hasChildren: kids.length > 0 });
      if (!node.collapsed && kids.length) walk(node.id, depth + 1);
    }
  };
  walk(ROOT, 0);
  return rows;
}

export function siblingsOf(index: OutlineIndex, node: Node): Node[] {
  return childrenOf(index, node.parentId);
}

export function siblingOffset(index: OutlineIndex, node: Node, offset: number): Node | undefined {
  const sibs = siblingsOf(index, node);
  const i = sibs.findIndex((s) => s.id === node.id);
  return i === -1 ? undefined : sibs[i + offset];
}

/** Every descendant of a node, for cascading soft deletes. */
export function descendantsOf(index: OutlineIndex, id: string): Node[] {
  const out: Node[] = [];
  const stack = [...childrenOf(index, id)];
  while (stack.length) {
    const n = stack.pop()!;
    out.push(n);
    stack.push(...childrenOf(index, n.id));
  }
  return out;
}

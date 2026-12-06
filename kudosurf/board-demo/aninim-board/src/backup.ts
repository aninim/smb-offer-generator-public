import { db, type Node } from './db';

interface Backup {
  format: 'brain-dump';
  version: 1;
  exportedAt: string;
  nodes: Node[];
}

/**
 * There is no sync until Phase 4, so the JSON file is the only copy that
 * survives a cleared browser profile. Import exists because an export you
 * cannot restore is not a backup.
 */
export async function exportJson(): Promise<void> {
  const nodes = await db.nodes.toArray(); // tombstones included — they are data
  const payload: Backup = {
    format: 'brain-dump',
    version: 1,
    exportedAt: new Date().toISOString(),
    nodes,
  };
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = `brain-dump-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importJson(file: File): Promise<string> {
  const parsed: unknown = JSON.parse(await file.text());

  // A scanner report is also a valid thing to hand this button. On a phone
  // there is no local scanner to fetch from, so importing the file is the
  // only way to exercise the Next surface until sync lands.
  const report = parsed as { signals?: unknown[]; generatedAt?: number };
  if (Array.isArray(report?.signals) && typeof report.generatedAt === 'number') {
    const { ingest } = await import('./signals');
    await ingest(parsed as Parameters<typeof ingest>[0]);
    return `ingested ${report.signals.length} signals`;
  }

  const nodes = (parsed as Partial<Backup>)?.nodes;
  if ((parsed as Partial<Backup>)?.format !== 'brain-dump' || !Array.isArray(nodes)) {
    throw new Error('Not a brain-dump export or scan report.');
  }
  // Merge rather than replace: last write wins per node, same rule Phase 4 sync
  // will use, so restoring onto a live device cannot silently drop newer edits.
  await db.transaction('rw', db.nodes, async () => {
    const existing = new Map((await db.nodes.toArray()).map((n) => [n.id, n]));
    const incoming = nodes.filter((n) => {
      const cur = existing.get(n.id);
      return !cur || n.updatedAt > cur.updatedAt;
    });
    await db.nodes.bulkPut(incoming);
  });
  return `imported ${nodes.length} lines`;
}

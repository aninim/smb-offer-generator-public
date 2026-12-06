import { db, type Signal } from './db';

/**
 * The suppression budget. These two numbers are the product, not a setting.
 * Raising them is how this becomes a feed, which is the thing it exists not
 * to be. See docs/PDD.md §3.2.
 */
export const SURFACE_LIMIT = 7;
/** No single repo may take the whole surface, however loud its backlog is. */
export const PER_SOURCE_LIMIT = 2;

interface ScanReport {
  generatedAt: number;
  root: string;
  scanned: { repo: string; ageDays: number; found: number }[];
  signals: {
    externalId: string;
    domain: Signal['domain'];
    repo: string;
    path: string;
    kind: string;
    title: string;
    body: string;
    link?: string | null;
    score: number;
  }[];
}

export interface Ranked {
  surfaced: Signal[];
  /** Shown as a count, never as a list — enough to trust the filter, not browse it. */
  suppressed: number;
  lastScanAt: number | null;
}

/**
 * Merge a scan into the store. Dismissals survive re-scans, and anything the
 * scan no longer reports is marked resolved rather than deleted, so "I fixed
 * it" and "I ignored it" stay distinguishable.
 */
export async function ingest(report: ScanReport): Promise<void> {
  const now = Date.now();
  const domains = new Set(report.signals.map((s) => s.domain));
  const incoming = new Map(report.signals.map((s) => [s.externalId, s]));

  await db.transaction('rw', db.signals, db.meta, async () => {
    const existing = await db.signals.toArray();
    const byId = new Map(existing.map((s) => [s.externalId, s]));

    const rows: Signal[] = report.signals.map((s) => {
      const prev = byId.get(s.externalId);
      return {
        externalId: s.externalId,
        domain: s.domain,
        source: s.repo,
        path: s.path,
        kind: s.kind,
        title: s.title,
        body: s.body,
        link: s.link ?? null,
        score: s.score,
        firstSeenAt: prev?.firstSeenAt ?? now,
        lastSeenAt: now,
        dismissedAt: prev?.dismissedAt ?? null,
        resolvedAt: null,
      };
    });
    await db.signals.bulkPut(rows);

    // Gone from a domain the scan covered → done. Domains this scan did not
    // cover are left completely alone.
    const vanished = existing.filter(
      (s) => domains.has(s.domain) && !incoming.has(s.externalId) && !s.resolvedAt,
    );
    if (vanished.length) {
      await db.signals.bulkPut(vanished.map((s) => ({ ...s, resolvedAt: now })));
    }

    await db.meta.put({ key: 'lastScanAt', value: report.generatedAt });
  });
}

/**
 * Pulls the local scanner's output. Fails silently by design: a missing or
 * unreachable signals file must leave capture and the outline untouched.
 */
export async function refreshFromScanner(): Promise<boolean> {
  try {
    const res = await fetch('/signals.json', { cache: 'no-store' });
    if (!res.ok) return false;
    // A deployed build has no scanner, and its catch-all SPA rewrite answers
    // this path with the app shell at HTTP 200. Reject it on content type
    // rather than letting json() throw on every window focus.
    if (!res.headers.get('content-type')?.includes('json')) return false;
    const report = (await res.json()) as ScanReport;
    if (!Array.isArray(report?.signals)) return false;
    await ingest(report);
    return true;
  } catch {
    return false;
  }
}

/** Apply the budget. Everything below the line is counted, never listed. */
export function rank(signals: Signal[], lastScanAt: number | null): Ranked {
  const live = signals
    .filter((s) => !s.dismissedAt && !s.resolvedAt)
    .sort((a, b) => b.score - a.score || a.firstSeenAt - b.firstSeenAt);

  const perSource = new Map<string, number>();
  const surfaced: Signal[] = [];

  for (const s of live) {
    if (surfaced.length >= SURFACE_LIMIT) break;
    const used = perSource.get(s.source) ?? 0;
    if (used >= PER_SOURCE_LIMIT) continue;
    perSource.set(s.source, used + 1);
    surfaced.push(s);
  }

  return { surfaced, suppressed: live.length - surfaced.length, lastScanAt };
}

export function dismiss(externalId: string): void {
  void db.signals.update(externalId, { dismissedAt: Date.now() });
}

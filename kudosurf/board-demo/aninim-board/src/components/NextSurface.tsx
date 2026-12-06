import type { Signal } from '../db';
import type { Ranked } from '../signals';

interface Props {
  ranked: Ranked;
  onDismiss: (externalId: string) => void;
  /** Promote a signal into the outline — the only path from a signal to a node. */
  onCapture: (signal: Signal) => void;
  onRefresh: () => void;
  refreshing: boolean;
}

const KIND_LABEL: Record<string, string> = {
  'awaiting-you': 'waiting on you',
  blocked: 'blocked',
  unpushed: 'unpushed',
  uncommitted: 'uncommitted',
  'stale-branch': 'stale branch',
  auth: 'auth',
};

function ago(ts: number | null): string {
  if (!ts) return 'never';
  const mins = Math.round((Date.now() - ts) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

export default function NextSurface({
  ranked,
  onDismiss,
  onCapture,
  onRefresh,
  refreshing,
}: Props) {
  const { surfaced, suppressed, lastScanAt } = ranked;

  return (
    <main className="next">
      {surfaced.map((s) => (
        <article key={s.externalId} className={s.kind === 'auth' ? 'card card-auth' : 'card'}>
          <div className="card-head">
            <span className="chip">{s.source}</span>
            <span className="chip chip-kind">{KIND_LABEL[s.kind] ?? s.kind}</span>
            <span className="spacer" />
            {s.link && (
              <a className="ghost" href={s.link} target="_blank" rel="noreferrer">
                source
              </a>
            )}
            <button
              className="ghost"
              title="capture into the outline"
              onClick={() => onCapture(s)}
            >
              capture
            </button>
            <button className="ghost" title="dismiss" onClick={() => onDismiss(s.externalId)}>
              ✕
            </button>
          </div>
          <p className="card-title">{s.title}</p>
          {s.body && <p className="card-body">{s.body}</p>}
        </article>
      ))}

      {!surfaced.length && (
        <p className="hint calm">
          Nothing needs you.
          <br />
          <span className="dim">That is the good state, not an empty one.</span>
        </p>
      )}

      <footer className="next-foot">
        {/* A count, never a list. Enough to trust the filter without inviting
            you to browse past it. */}
        {suppressed > 0 && <span>{suppressed} suppressed</span>}
        {suppressed > 0 && <span className="dot-sep">·</span>}
        <span>scanned {ago(lastScanAt)}</span>
        <span className="spacer" />
        <button className="ghost" onClick={onRefresh} disabled={refreshing}>
          {refreshing ? 'scanning…' : 'refresh'}
        </button>
      </footer>
    </main>
  );
}

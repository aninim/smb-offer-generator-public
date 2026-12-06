import { db, type Node, type Proposal, type ProposalValue } from './db';
import { uuidv7 } from './ids';

function stamp(): number {
  return Date.now();
}

function write(fn: () => Promise<unknown>): void {
  void fn().catch((err) => console.error('[brain-dump] write failed', err));
}

const URL_RE = /\bhttps?:\/\/\S+|\bwww\.\S+/i;

const IMPERATIVE_VERBS =
  /^(buy|call|email|text|send|fix|finish|submit|pay|book|schedule|review|clean|order|pick up|drop off|cancel|renew|return|file|sign|print|mail|update|install|reset|confirm|check|ask|write|plan|pack)\b/i;

/**
 * Distinguishes "remind me to X" (a thing to be reminded about) from a
 * statement describing reminder *timing/settings* — e.g. "remind X months in
 * advance" names no target, it just configures when some other reminder
 * fires. Real trial data hit exactly this false positive; regressing it means
 * chipping half the sentences that merely mention the word "remind".
 */
function englishRemindIsActionable(text: string): boolean {
  if (!/\bremind\b/i.test(text)) return false;
  if (/\bremind\s+(me|us)\s+(to|about)\b/i.test(text)) return true;
  if (/\bremind\b[^.]{0,40}\b(in advance|ahead|prior|before\s+it|beforehand)\b/i.test(text)) {
    return false;
  }
  // "remind" with no target named and no imperative subject — too ambiguous
  // to chip confidently.
  return false;
}

/**
 * Instant, synchronous, no network. Returns null when nothing warrants a
 * chip — status stays untouched, capture is never blocked or delayed.
 */
export function classify(text: string): { value: ProposalValue; confidence: number } | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  if (/^buy\b/i.test(trimmed)) return { value: 'task', confidence: 0.9 };
  if (IMPERATIVE_VERBS.test(trimmed)) return { value: 'task', confidence: 0.75 };

  if (/^זכור\s+ל/.test(trimmed)) return { value: 'reminder', confidence: 0.9 };
  if (englishRemindIsActionable(trimmed)) return { value: 'reminder', confidence: 0.8 };

  if (URL_RE.test(trimmed)) return { value: 'reference', confidence: 0.8 };

  return null;
}

/**
 * Runs on every fresh capture. One proposal per node — re-proposing an
 * already-decided node would resurrect a chip the user already dismissed.
 */
export function proposeForNode(node: Node): void {
  const guess = classify(node.text);
  if (!guess) return;

  write(async () => {
    const existing = await db.proposals.where('nodeId').equals(node.id).first();
    if (existing) return;
    const now = stamp();
    const proposal: Proposal = {
      id: uuidv7(),
      nodeId: node.id,
      kind: 'route',
      value: guess.value,
      confidence: guess.confidence,
      state: 'suggested',
      source: 'rule',
      createdAt: now,
      updatedAt: now,
    };
    await db.proposals.add(proposal);
  });
}

export function acceptProposal(id: string): void {
  write(() => db.proposals.update(id, { state: 'accepted', updatedAt: stamp() }));
}

export function dismissProposal(id: string): void {
  write(() => db.proposals.update(id, { state: 'dismissed', updatedAt: stamp() }));
}

/**
 * Background re-check of still-`suggested` proposals against an LLM. Never on
 * the capture path. Mirrors `refreshFromScanner`'s contract exactly: pulls
 * from a local endpoint that does not exist yet (no Worker is deployed for
 * Phase 3), so today this always 404s and leaves the rule-based guess
 * untouched — the wiring is ready for the Worker landing in a later phase.
 */
export async function reviewProposals(): Promise<void> {
  const pending = await db.proposals.where('state').equals('suggested').toArray();
  if (!pending.length) return;

  try {
    const res = await fetch('/api/proposal-review', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        items: pending.map((p) => ({ id: p.id, nodeId: p.nodeId, value: p.value })),
      }),
    });
    if (!res.ok) return;
    if (!res.headers.get('content-type')?.includes('json')) return;
    const reviewed = (await res.json()) as { id: string; value: ProposalValue }[];
    if (!Array.isArray(reviewed)) return;

    const now = stamp();
    await db.transaction('rw', db.proposals, async () => {
      for (const r of reviewed) {
        await db.proposals.update(r.id, { value: r.value, source: 'llm', updatedAt: now });
      }
    });
  } catch {
    // No Worker reachable, or it's slow/erroring — the rule-based guess
    // already rendered, so there is nothing to roll back.
  }
}

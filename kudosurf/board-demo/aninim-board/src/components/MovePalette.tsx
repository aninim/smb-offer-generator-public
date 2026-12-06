import { useMemo, useState } from 'react';
import { ROOT, type Node } from '../db';
import { childrenOf, type OutlineIndex } from '../outline';

interface Target {
  id: string;
  label: string;
}

interface Props {
  index: OutlineIndex;
  /** The node being triaged — it and its subtree cannot be their own parent. */
  moving: Node;
  onPick: (parentId: string) => void;
  onClose: () => void;
}

/**
 * The triage gesture. Frictionless capture guarantees a large inbox, so moving
 * a line under a topic has to cost one keystroke and no aiming. Designed in
 * Phase 1 deliberately — bolting it on later is how the inbox becomes a landfill.
 */
export default function MovePalette({ index, moving, onPick, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const targets = useMemo<Target[]>(() => {
    const banned = new Set<string>([moving.id]);
    const stack = [moving.id];
    while (stack.length) {
      for (const kid of childrenOf(index, stack.pop()!)) {
        banned.add(kid.id);
        stack.push(kid.id);
      }
    }

    const out: Target[] = [{ id: ROOT, label: 'inbox (top level)' }];
    const walk = (parentId: string, trail: string[]) => {
      for (const n of childrenOf(index, parentId)) {
        const path = [...trail, n.text.trim() || '—'];
        if (!banned.has(n.id)) out.push({ id: n.id, label: path.join('  ›  ') });
        walk(n.id, path);
      }
    };
    walk(ROOT, []);
    return out;
  }, [index, moving]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? targets.filter((t) => t.label.toLowerCase().includes(q)) : targets;
    return list.slice(0, 50);
  }, [targets, query]);

  const commit = (i: number) => {
    const target = matches[i];
    if (target) onPick(target.id);
  };

  return (
    <div className="palette-backdrop" onMouseDown={onClose}>
      <div className="palette" onMouseDown={(e) => e.stopPropagation()}>
        <input
          className="palette-input"
          autoFocus
          spellCheck={false}
          placeholder={`move “${moving.text.trim() || 'this line'}” under…`}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') return onClose();
            if (e.key === 'Enter') {
              e.preventDefault();
              return commit(active);
            }
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, matches.length - 1));
            }
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            }
          }}
        />
        <ul className="palette-list">
          {matches.map((t, i) => (
            <li
              key={t.id}
              className={i === active ? 'active' : ''}
              onMouseEnter={() => setActive(i)}
              onMouseDown={() => commit(i)}
            >
              {t.label}
            </li>
          ))}
          {!matches.length && <li className="palette-empty">no topic matches</li>}
        </ul>
      </div>
    </div>
  );
}

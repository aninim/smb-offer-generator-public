import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Attachment, type Node, type Proposal, type Signal, type Status } from './db';
import { buildIndex, flatten, type Row } from './outline';
import * as ops from './ops';
import { drainBootPending } from './boot';
import { exportJson, importJson } from './backup';
import { dismiss, rank, refreshFromScanner } from './signals';
import { acceptProposal, dismissProposal, proposeForNode, reviewProposals } from './proposals';
import { addAttachment, removeAttachment } from './attachments';
import CaptureBar from './components/CaptureBar';
import NextSurface from './components/NextSurface';
import NodeRow, { type Caret } from './components/NodeRow';
import MovePalette from './components/MovePalette';

interface Focus {
  id: string;
  caret: Caret | null;
}

const isMod = (e: KeyboardEvent) => e.metaKey || e.ctrlKey;
const EMPTY_ATTACHMENTS: Attachment[] = [];

export default function App() {
  const nodes = useLiveQuery(() => db.nodes.toArray(), [], undefined);
  const loaded = nodes !== undefined;

  const index = useMemo(() => buildIndex(nodes ?? []), [nodes]);
  const rows = useMemo(() => flatten(index), [index]);
  const rowAt = useCallback((id: string) => rows.findIndex((r) => r.node.id === id), [rows]);

  const proposals = useLiveQuery(() => db.proposals.toArray(), [], undefined);
  const proposalByNode = useMemo(() => {
    const map = new Map<string, Proposal>();
    for (const p of proposals ?? []) map.set(p.nodeId, p);
    return map;
  }, [proposals]);

  const attachments = useLiveQuery(() => db.attachments.toArray(), [], undefined);
  const attachmentsByNode = useMemo(() => {
    const map = new Map<string, Attachment[]>();
    for (const a of attachments ?? []) {
      const bucket = map.get(a.nodeId);
      if (bucket) bucket.push(a);
      else map.set(a.nodeId, [a]);
    }
    return map;
  }, [attachments]);

  const signals = useLiveQuery(() => db.signals.toArray(), [], undefined);
  const lastScanAt = useLiveQuery(
    async () => ((await db.meta.get('lastScanAt'))?.value as number | undefined) ?? null,
    [],
    null,
  );
  const ranked = useMemo(() => rank(signals ?? [], lastScanAt), [signals, lastScanAt]);

  const [view, setView] = useState<'next' | 'outline'>('next');
  const [refreshing, setRefreshing] = useState(false);
  const [focus, setFocus] = useState<Focus | null>(null);
  const [movingId, setMovingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const lastCaptureId = useRef<string | null>(null);
  const drained = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Lines committed against the boot shell before this bundle parsed.
  useEffect(() => {
    if (!loaded || drained.current) return;
    drained.current = true;
    for (const text of drainBootPending()) {
      const node = ops.capture(index, text, lastCaptureId.current);
      lastCaptureId.current = node.id;
      proposeForNode(node);
    }
  }, [loaded, index]);

  // The watch layer is pulled, never pushed at you, and a failed pull is
  // silent — a missing scanner must leave capture completely untouched.
  const refresh = useCallback(async () => {
    setRefreshing(true);
    const ok = await refreshFromScanner();
    setRefreshing(false);
    if (!ok) setNotice('no scanner output — run `npm run scan` on this machine');
  }, []);

  useEffect(() => {
    void refreshFromScanner();
    // Background review, not on the capture path — a slow or unreachable
    // reviewer must never delay or affect what's already rendered.
    void reviewProposals();
    const onFocusWindow = () => {
      void refreshFromScanner();
      void reviewProposals();
    };
    window.addEventListener('focus', onFocusWindow);
    return () => window.removeEventListener('focus', onFocusWindow);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  const focusCapture = useCallback(() => {
    setFocus(null);
    document.querySelector<HTMLInputElement>('.capture-input')?.focus();
  }, []);

  const commitCapture = useCallback(
    (text: string) => {
      const node = ops.capture(index, text, lastCaptureId.current);
      lastCaptureId.current = node.id;
      proposeForNode(node);
    },
    [index],
  );

  const attachFile = useCallback(
    (text: string, file: File) => {
      const node = ops.capture(index, text, lastCaptureId.current);
      lastCaptureId.current = node.id;
      proposeForNode(node);
      addAttachment(node.id, file);
    },
    [index],
  );

  const edit = useCallback((id: string, text: string) => ops.setText(id, text), []);
  const startEdit = useCallback((id: string, caret: Caret) => setFocus({ id, caret }), []);
  const caretPlaced = useCallback(() => setFocus((f) => (f ? { ...f, caret: null } : null)), []);
  const focusRow = useCallback((row: Row | undefined, caret: Caret) => {
    if (row) setFocus({ id: row.node.id, caret });
  }, []);

  const onRowKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>, node: Node, el: HTMLTextAreaElement) => {
      const i = rowAt(node.id);
      const caret = el.selectionStart;
      const atStart = caret === 0 && el.selectionEnd === 0;
      const atEnd = caret === el.value.length && el.selectionEnd === el.value.length;

      if (isMod(e)) {
        const direct: Record<string, Status> = { '1': 'open', '2': 'doing', '3': 'done' };
        const status = direct[e.key];
        if (status) {
          e.preventDefault();
          ops.setStatus(node.id, status);
          return;
        }
        if (e.key === 'k') {
          e.preventDefault();
          setMovingId(node.id);
          return;
        }
        if (e.key === '.') {
          e.preventDefault();
          ops.toggleCollapse(node);
          return;
        }
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          ops.move(index, node, e.key === 'ArrowUp' ? -1 : 1);
          setFocus({ id: node.id, caret });
          return;
        }
        return;
      }

      switch (e.key) {
        case 'Enter': {
          if (e.shiftKey || e.nativeEvent.isComposing) return;
          e.preventDefault();
          // Split at the caret, the way every outliner does.
          const head = el.value.slice(0, caret);
          const tail = el.value.slice(caret);
          if (tail) ops.setText(node.id, head);
          const created = ops.insertSiblingAfter(index, node, tail);
          setFocus({ id: created.id, caret: 0 });
          return;
        }
        case 'Tab': {
          e.preventDefault();
          if (e.shiftKey) ops.outdent(index, node);
          else ops.indent(index, node);
          setFocus({ id: node.id, caret });
          return;
        }
        case 'Backspace': {
          if (!atStart) return;
          const above = rows[i - 1];
          // Merging a line that has children would orphan them mid-tree.
          if (!above || index.children.get(node.id)?.length) return;
          e.preventDefault();
          setFocus({ id: above.node.id, caret: ops.mergeUp(index, node, above.node) });
          return;
        }
        case 'ArrowUp': {
          if (!atStart) return;
          e.preventDefault();
          if (i === 0) focusCapture();
          else focusRow(rows[i - 1], 'end');
          return;
        }
        case 'ArrowDown': {
          if (!atEnd) return;
          e.preventDefault();
          focusRow(rows[i + 1], 'end');
          return;
        }
        case 'Escape': {
          e.preventDefault();
          focusCapture();
          return;
        }
      }
    },
    [index, rows, rowAt, focusRow, focusCapture],
  );

  const onSwipe = useCallback(
    (node: Node, direction: -1 | 1) => {
      if (direction === 1) ops.indent(index, node);
      else ops.outdent(index, node);
    },
    [index],
  );

  const captureSignal = useCallback(
    (signal: Signal) => {
      lastCaptureId.current = ops.capture(
        index,
        `${signal.source}: ${signal.title}`,
        lastCaptureId.current,
      ).id;
      dismiss(signal.externalId);
      setNotice('captured into the outline');
    },
    [index],
  );

  const moving = movingId ? index.byId.get(movingId) : undefined;

  const counts = useMemo(() => {
    let open = 0;
    let doing = 0;
    for (const n of index.byId.values()) {
      if (n.status === 'open') open++;
      else if (n.status === 'doing') doing++;
    }
    return { total: index.byId.size, open, doing };
  }, [index]);

  return (
    <>
      <CaptureBar
        onCommit={commitCapture}
        onAttachFile={attachFile}
        onEnterOutline={() => focusRow(rows[0], 'end')}
        disabled={!loaded}
      />

      <div className="toolbar">
        <div className="views" role="tablist">
          <button
            role="tab"
            aria-selected={view === 'next'}
            className={view === 'next' ? 'view on' : 'view'}
            onClick={() => setView('next')}
          >
            next{ranked.surfaced.length > 0 && <sup>{ranked.surfaced.length}</sup>}
          </button>
          <button
            role="tab"
            aria-selected={view === 'outline'}
            className={view === 'outline' ? 'view on' : 'view'}
            onClick={() => setView('outline')}
          >
            outline
          </button>
        </div>
        <span className="spacer" />
        <span className="meta" title={`build ${__BUILD__}`}>
          {counts.total} lines
          {counts.doing > 0 && <> · {counts.doing} doing</>}
          {counts.open > 0 && <> · {counts.open} open</>}
        </span>
        <button className="ghost" onClick={() => void exportJson()}>
          export
        </button>
        <button className="ghost" onClick={() => fileRef.current?.click()}>
          import
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          hidden
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            try {
              setNotice(await importJson(file));
            } catch (err) {
              setNotice(err instanceof Error ? err.message : 'import failed');
            }
          }}
        />
      </div>

      {notice && <div className="notice">{notice}</div>}

      {view === 'next' && (
        <NextSurface
          ranked={ranked}
          onDismiss={dismiss}
          onCapture={captureSignal}
          onRefresh={() => void refresh()}
          refreshing={refreshing}
        />
      )}

      <main className="outline" hidden={view !== 'outline'}>
        {rows.map((row) => (
          <NodeRow
            key={row.node.id}
            row={row}
            editing={focus?.id === row.node.id}
            caret={focus?.id === row.node.id ? focus.caret : null}
            proposal={proposalByNode.get(row.node.id)}
            attachments={attachmentsByNode.get(row.node.id) ?? EMPTY_ATTACHMENTS}
            onEdit={edit}
            onKeyDown={onRowKeyDown}
            onStartEdit={startEdit}
            onCaretPlaced={caretPlaced}
            onCycleStatus={ops.cycleStatus}
            onToggleCollapse={ops.toggleCollapse}
            onSwipe={onSwipe}
            onAcceptProposal={acceptProposal}
            onDismissProposal={dismissProposal}
            onRemoveAttachment={removeAttachment}
          />
        ))}
        {loaded && !rows.length && (
          <p className="hint">
            Nothing here yet. Type above and hit Enter — the field stays focused for the next line.
          </p>
        )}
      </main>

      {moving && (
        <MovePalette
          index={index}
          moving={moving}
          onClose={() => setMovingId(null)}
          onPick={(parentId) => {
            ops.reparent(index, moving, parentId);
            setMovingId(null);
            setFocus({ id: moving.id, caret: 'end' });
          }}
        />
      )}
    </>
  );
}

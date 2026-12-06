import { memo, useEffect, useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import type { Attachment, Node, Proposal } from '../db';
import type { Row } from '../outline';
import ProposalChip from './ProposalChip';
import AttachmentStrip from './AttachmentStrip';

export type Caret = number | 'end';

interface Props {
  row: Row;
  editing: boolean;
  caret: Caret | null;
  proposal: Proposal | undefined;
  attachments: Attachment[];
  onEdit: (id: string, text: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>, node: Node, el: HTMLTextAreaElement) => void;
  onStartEdit: (id: string, caret: Caret) => void;
  onCaretPlaced: () => void;
  onCycleStatus: (node: Node) => void;
  onToggleCollapse: (node: Node) => void;
  onSwipe: (node: Node, direction: -1 | 1) => void;
  onAcceptProposal: (id: string) => void;
  onDismissProposal: (id: string) => void;
  onRemoveAttachment: (id: string) => void;
}

function autosize(el: HTMLTextAreaElement): void {
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight}px`;
}

/** Caret index under a click, so tapping mid-line lands where you tapped. */
function caretFromPoint(x: number, y: number, fallback: number): number {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offset: number } | null;
  };
  const pos = doc.caretPositionFromPoint?.(x, y);
  if (pos) return pos.offset;
  const range = document.caretRangeFromPoint?.(x, y);
  return range ? range.startOffset : fallback;
}

function NodeRow({
  row,
  editing,
  caret,
  proposal,
  attachments,
  onEdit,
  onKeyDown,
  onStartEdit,
  onCaretPlaced,
  onCycleStatus,
  onToggleCollapse,
  onSwipe,
  onAcceptProposal,
  onDismissProposal,
  onRemoveAttachment,
}: Props) {
  const { node, depth, hasChildren } = row;
  const ref = useRef<HTMLTextAreaElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    if (editing && ref.current) autosize(ref.current);
  }, [editing, node.text]);

  useEffect(() => {
    const el = ref.current;
    if (!editing || !el || caret === null) return;
    const at = caret === 'end' ? el.value.length : Math.min(caret, el.value.length);
    el.focus({ preventScroll: true });
    el.setSelectionRange(at, at);
    onCaretPlaced();
  }, [editing, caret, onCaretPlaced]);

  return (
    <div
      className={`row status-${node.status ?? 'none'}`}
      style={{ paddingLeft: `${12 + depth * 20}px` }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        touch.current = t ? { x: t.clientX, y: t.clientY } : null;
      }}
      onTouchEnd={(e) => {
        const start = touch.current;
        const t = e.changedTouches[0];
        touch.current = null;
        if (!start || !t) return;
        const dx = t.clientX - start.x;
        // Horizontal only — a vertical component means they were scrolling.
        if (Math.abs(dx) < 56 || Math.abs(t.clientY - start.y) > 28) return;
        onSwipe(node, dx > 0 ? 1 : -1);
      }}
    >
      <button
        className={`twist ${hasChildren ? '' : 'twist-empty'} ${node.collapsed ? 'twist-closed' : ''}`}
        tabIndex={-1}
        aria-label={node.collapsed ? 'expand' : 'collapse'}
        onClick={() => hasChildren && onToggleCollapse(node)}
      >
        {hasChildren ? '▾' : ''}
      </button>

      <button
        className="dot"
        tabIndex={-1}
        aria-label={`status: ${node.status ?? 'none'}`}
        onClick={() => onCycleStatus(node)}
      >
        <span className="dot-mark" />
      </button>

      <div className="row-body">
        {editing ? (
          <textarea
            ref={ref}
            className="row-text"
            rows={1}
            value={node.text}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            onChange={(e) => {
              onEdit(node.id, e.target.value);
              autosize(e.target);
            }}
            onKeyDown={(e) => onKeyDown(e, node, e.currentTarget)}
          />
        ) : (
          // Unfocused rows are plain divs. Mounting a textarea per line is what
          // makes a long outline slow, and the outline may not be slow.
          <div
            className="row-text row-static"
            onMouseDown={(e) => {
              e.preventDefault();
              onStartEdit(node.id, caretFromPoint(e.clientX, e.clientY, node.text.length));
            }}
          >
            {node.text || <span className="empty">&nbsp;</span>}
          </div>
        )}

        {proposal && (
          <ProposalChip proposal={proposal} onAccept={onAcceptProposal} onDismiss={onDismissProposal} />
        )}
        {attachments.length > 0 && (
          <AttachmentStrip attachments={attachments} onRemove={onRemoveAttachment} />
        )}
      </div>

      {hasChildren && node.collapsed && <span className="kid-count">{'···'}</span>}
    </div>
  );
}

export default memo(NodeRow);

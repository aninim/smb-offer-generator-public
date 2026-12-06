import type { Attachment } from '../db';

interface Props {
  attachments: Attachment[];
  onRemove: (id: string) => void;
}

export default function AttachmentStrip({ attachments, onRemove }: Props) {
  if (!attachments.length) return null;

  return (
    <div className="attachment-strip">
      {attachments.map((a) => (
        <span key={a.id} className="attachment-thumb" title={a.name}>
          {a.thumbnail ? (
            <img src={a.thumbnail} alt="" />
          ) : (
            <span className="attachment-file">{a.name}</span>
          )}
          <button
            className="attachment-remove"
            tabIndex={-1}
            aria-label={`remove ${a.name}`}
            onClick={() => onRemove(a.id)}
          >
            ✕
          </button>
        </span>
      ))}
    </div>
  );
}

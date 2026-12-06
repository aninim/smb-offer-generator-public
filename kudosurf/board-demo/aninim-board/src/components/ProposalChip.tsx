import type { Proposal, ProposalValue } from '../db';

interface Props {
  proposal: Proposal;
  onAccept: (id: string) => void;
  onDismiss: (id: string) => void;
}

const LABEL: Record<ProposalValue, string> = {
  task: 'task',
  reminder: 'reminder',
  reference: 'reference',
};

/**
 * Lives beside the row, never on it — accepting or dismissing only ever
 * touches the proposal, so a wrong guess can't mutate the line itself.
 */
export default function ProposalChip({ proposal, onAccept, onDismiss }: Props) {
  if (proposal.state === 'accepted') {
    return <span className={`route-tag route-${proposal.value}`}>{LABEL[proposal.value]}</span>;
  }
  if (proposal.state !== 'suggested') return null;

  return (
    <div className="proposal-chip">
      <span className={`route-tag route-${proposal.value}`}>{LABEL[proposal.value]}?</span>
      <button className="ghost" tabIndex={-1} onClick={() => onAccept(proposal.id)}>
        ✓
      </button>
      <button className="ghost" tabIndex={-1} onClick={() => onDismiss(proposal.id)}>
        ✕
      </button>
    </div>
  );
}

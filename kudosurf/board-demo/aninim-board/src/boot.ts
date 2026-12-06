/** Handoff from the pre-bundle boot shell in index.html. */
export interface BootCapture {
  input: HTMLInputElement;
  pending: string[];
}

declare global {
  interface Window {
    __bootCapture?: BootCapture;
  }
}

/** Lines typed and committed before the bundle parsed. Drained exactly once. */
export function drainBootPending(): string[] {
  const boot = window.__bootCapture;
  if (!boot) return [];
  const taken = boot.pending.splice(0, boot.pending.length);
  document.getElementById('boot-list')?.replaceChildren();
  return taken;
}

/**
 * Takes over from the boot input: carries across whatever is half-typed in it,
 * then removes it. Returns the in-flight text so nothing typed is ever lost.
 */
export function claimBootInput(): { text: string; caret: number } {
  const boot = window.__bootCapture;
  const input = boot?.input;
  if (!input) return { text: '', caret: 0 };

  const text = input.value;
  const caret = input.selectionStart ?? text.length;
  document.getElementById('capture-shell')?.remove();
  document.getElementById('boot-list')?.remove();
  delete window.__bootCapture;
  return { text, caret };
}

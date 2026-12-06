import { useLayoutEffect, useRef, useState } from 'react';
import { claimBootInput } from '../boot';
import { speechSupported, startDictation, type Dictation, type SpeechLang } from '../speech';

interface Props {
  onCommit: (text: string) => void;
  onAttachFile: (text: string, file: File) => void;
  /** Down-arrow from an empty capture bar drops into the outline. */
  onEnterOutline: () => void;
  disabled: boolean;
}

const LANG_KEY = 'brain-dump:dictation-lang';

function loadLang(): SpeechLang {
  const saved = localStorage.getItem(LANG_KEY);
  return saved === 'he-IL' ? saved : 'en-US';
}

export default function CaptureBar({ onCommit, onAttachFile, onEnterOutline, disabled }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dictation = useRef<Dictation | null>(null);
  const [value, setValue] = useState('');
  const [lang, setLang] = useState<SpeechLang>(loadLang);
  const [recording, setRecording] = useState(false);

  // Runs before paint, so the swap from the boot input is invisible and any
  // half-typed text and caret position survive it.
  useLayoutEffect(() => {
    const { text, caret } = claimBootInput();
    const el = ref.current;
    if (!el) return;
    if (text) setValue(text);
    el.focus({ preventScroll: true });
    if (text) requestAnimationFrame(() => el.setSelectionRange(caret, caret));
  }, []);

  // Recording must not survive an unmount (e.g. mid-dictation navigation).
  useLayoutEffect(() => () => dictation.current?.stop(), []);

  const toggleLang = () => {
    const next: SpeechLang = lang === 'en-US' ? 'he-IL' : 'en-US';
    setLang(next);
    localStorage.setItem(LANG_KEY, next);
  };

  const toggleDictation = () => {
    if (dictation.current) {
      dictation.current.stop();
      dictation.current = null;
      setRecording(false);
      return;
    }
    const handle = startDictation(
      lang,
      (chunk) => {
        const piece = chunk.trim();
        if (!piece) return;
        setValue((v) => (v && !/\s$/.test(v) ? `${v} ${piece}` : v + piece));
      },
      () => {
        dictation.current = null;
        setRecording(false);
      },
    );
    dictation.current = handle;
    setRecording(handle !== null);
  };

  return (
    <header className="capture-shell">
      <div className="capture-row">
        <input
          ref={ref}
          className="capture-input"
          type="text"
          value={value}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="sentences"
          spellCheck={false}
          enterKeyHint="done"
          placeholder="dump it…"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' && !value) {
              e.preventDefault();
              onEnterOutline();
              return;
            }
            if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            const text = value.trim();
            // Clear first. The field is ready for the next line whether or not
            // the write has landed.
            setValue('');
            if (text && !disabled) onCommit(text);
          }}
        />

        {/* Feature-detected, not network-detected — instant, no launch-time cost. */}
        {speechSupported() && (
          <>
            <button
              type="button"
              className={`cap-btn${recording ? ' cap-btn-on' : ''}`}
              tabIndex={-1}
              aria-label={recording ? 'stop dictation' : 'start dictation'}
              onClick={toggleDictation}
            >
              {recording ? '●' : '🎙'}
            </button>
            <button
              type="button"
              className="cap-btn cap-lang"
              tabIndex={-1}
              aria-label={`dictation language: ${lang === 'he-IL' ? 'Hebrew' : 'English'} — tap to switch`}
              onClick={toggleLang}
            >
              {lang === 'he-IL' ? 'עב' : 'EN'}
            </button>
          </>
        )}

        <button
          type="button"
          className="cap-btn"
          tabIndex={-1}
          aria-label="attach photo or file"
          onClick={() => fileRef.current?.click()}
        >
          📎
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file || disabled) return;
            const text = value.trim();
            setValue('');
            onAttachFile(text, file);
          }}
        />
      </div>
    </header>
  );
}

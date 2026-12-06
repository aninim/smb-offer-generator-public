/**
 * Web Speech API is on-device on Chromium/Android, cloud-backed on some other
 * engines — either way it is the only bilingual STT available with zero new
 * dependencies and no server round-trip on the capture path. Not in the DOM
 * lib yet, so the shape below is typed by hand, kept to exactly what's used.
 */
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: { transcript: string };
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

export type SpeechLang = 'he-IL' | 'en-US';

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && !!(window.SpeechRecognition ?? window.webkitSpeechRecognition);
}

export interface Dictation {
  stop: () => void;
}

/**
 * `onChunk` fires with each final segment only — interim results are for
 * live captions elsewhere, not for text that lands in the entry, since a
 * partial transcript committed mid-word would need to be undone.
 */
export function startDictation(lang: SpeechLang, onChunk: (text: string) => void, onEnd: () => void): Dictation | null {
  const Ctor = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.lang = lang;
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const result = e.results[i];
      if (result?.isFinal) onChunk(result[0]?.transcript ?? '');
    }
  };
  recognition.onend = onEnd;
  recognition.onerror = onEnd;
  recognition.start();
  return { stop: () => recognition.stop() };
}

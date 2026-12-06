import { db, type Attachment } from './db';
import { uuidv7 } from './ids';

function write(fn: () => Promise<unknown>): void {
  void fn().catch((err) => console.error('[brain-dump] write failed', err));
}

/** Small dataURL thumbnail so a row can render one without decoding the blob. */
async function thumbnailFor(file: File): Promise<string | null> {
  if (!file.type.startsWith('image/')) return null;
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, 96 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

/** Local only — no sync/upload. Fire-and-forget, same as every other write. */
export function addAttachment(nodeId: string, file: File): void {
  write(async () => {
    const thumbnail = await thumbnailFor(file);
    const attachment: Attachment = {
      id: uuidv7(),
      nodeId,
      kind: file.type.startsWith('image/') ? 'photo' : 'file',
      blob: file,
      thumbnail,
      mime: file.type,
      name: file.name,
      createdAt: Date.now(),
    };
    await db.attachments.add(attachment);
  });
}

export function removeAttachment(id: string): void {
  write(() => db.attachments.delete(id));
}

/* Firestore-backed board store for the off-box Chatwoot poller / seed scripts.
 * Uses Admin SDK (bypasses security rules). Credentials via
 * GOOGLE_APPLICATION_CREDENTIALS or an ignored service-account JSON path.
 */

"use strict";

const admin = require("firebase-admin");
const { COLUMNS } = require("./chatwoot-config");
const {
  ingestPayload,
  mapChatwootPayload,
  mintTicketId,
  ticketsContentEqual,
} = require("./chatwoot-ingest");
const { DEMO_PROJECT, resolvePinnedDemoProject } = require("./pin-demo-project");

const TICKETS = "tickets";

function resolveStoreProjectId(options) {
  const opts = options || {};
  if (opts.projectId != null && opts.projectId !== "") {
    if (String(opts.projectId) !== DEMO_PROJECT) {
      const err = new Error(
        "firestore-board-store: refusing projectId '" +
          opts.projectId +
          "' (expected '" +
          DEMO_PROJECT +
          "')"
      );
      err.code = "FIRESTORE_PROJECT_REFUSED";
      throw err;
    }
    return DEMO_PROJECT;
  }
  const pinned = resolvePinnedDemoProject({ env: opts.env || process.env });
  if (!pinned.ok) {
    const err = new Error(pinned.error);
    err.code = "FIRESTORE_PROJECT_REFUSED";
    throw err;
  }
  return pinned.projectId;
}

function initAdmin(options) {
  if (admin.apps.length) return admin.app();
  const opts = options || {};
  const projectId = resolveStoreProjectId(opts);
  if (opts.credential) {
    return admin.initializeApp({
      credential: opts.credential,
      projectId,
    });
  }
  // Application Default Credentials / GOOGLE_APPLICATION_CREDENTIALS
  return admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    projectId,
  });
}

/** Parse seed-style ids (`c1` … `cN`) for nextId; ignore `cw-…` and bare numbers. */
function seedNumericId(docId) {
  const m = /^c(\d+)$/.exec(String(docId));
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}

function conversationMatchesDoc(card, data) {
  if (!data || typeof data !== "object") return false;
  if (String(data.cw_conversation_id) !== String(card.cw_conversation_id)) return false;
  if (data.cw_inbox_id == null || card.cw_inbox_id == null) return true;
  return String(data.cw_inbox_id) === String(card.cw_inbox_id);
}

/**
 * Create a board store that reads/writes ticket docs in Firestore.
 * Same upsertFromChatwoot / snapshot surface as the in-memory store.
 */
function createFirestoreBoardStore(options) {
  const opts = options || {};
  const app = opts.app || initAdmin(opts);
  const db = opts.db || admin.firestore(app);
  const tickets = db.collection(TICKETS);

  let nextId = Number(opts.nextId) || 1;

  async function loadCards() {
    const snap = await tickets.get();
    const cards = [];
    let maxNum = nextId - 1;
    snap.forEach((doc) => {
      const data = doc.data() || {};
      const card = { id: doc.id, ...data };
      cards.push(card);
      const n = seedNumericId(doc.id);
      if (n != null && n > maxNum) maxNum = n;
    });
    nextId = Math.max(nextId, maxNum + 1);
    return cards;
  }

  async function snapshot() {
    const cards = await loadCards();
    return {
      version: 1,
      columns: COLUMNS.map((c) => ({ ...c })),
      cards,
      next_id: nextId,
      updated: new Date().toISOString(),
      source: {
        store: "firestore",
        schema: "ks-ticket-v1",
        mode: "demo",
        collection: TICKETS,
      },
    };
  }

  async function resolveWriteId(card, preloadedSnap) {
    const preferred = String(card.id);
    // Reuse the already-fetched preferred-id snap on the common path (card.id === preferredId).
    const existing =
      preloadedSnap != null ? preloadedSnap : await tickets.doc(preferred).get();
    if (!existing.exists) return preferred;
    const data = typeof existing.data === "function" ? existing.data() : existing.data;
    if (conversationMatchesDoc(card, data || {})) return preferred;
    // Never overwrite a doc minted for a different conversation (protects c1–c4).
    const err = new Error(
      "firestore-board-store: refusing to overwrite ticket id " +
        preferred +
        " (cw_conversation_id / inbox mismatch)"
    );
    err.code = "FIRESTORE_ID_COLLISION";
    err.existing_id = preferred;
    throw err;
  }

  async function upsertFromChatwoot(payload, options) {
    const ingestOpts = {
      ...(options || {}),
      nextId,
    };
    // Single-doc read by deterministic id — never full-collection get on this path.
    const mapped = mapChatwootPayload(payload, ingestOpts);
    const preferredId = String(mintTicketId(mapped, ingestOpts).id);
    const existingSnap = await tickets.doc(preferredId).get();
    let priorCards = [];
    if (existingSnap.exists) {
      const data =
        typeof existingSnap.data === "function" ? existingSnap.data() : existingSnap.data;
      const existing = { id: preferredId, ...(data || {}) };
      if (conversationMatchesDoc(mapped, existing)) {
        priorCards = [existing];
      }
    }

    const result = ingestPayload(priorCards, payload, ingestOpts);
    const card = result.card;
    if (!card || !card.id) {
      throw new Error("ingest produced no card id");
    }
    if (result.created && result.nextId != null) nextId = result.nextId;
    // Common path: card.id === preferredId — reuse the snap already fetched above.
    const writeId = await resolveWriteId(
      card,
      String(card.id) === preferredId ? existingSnap : undefined
    );

    // Skip write when nothing meaningful changed (ignore wall-clock / no-op v).
    if (!result.created && (result.unchanged || (priorCards[0] && ticketsContentEqual(priorCards[0], card)))) {
      return { ...card, id: writeId };
    }

    const { id: _drop, ...rest } = card;
    await tickets.doc(String(writeId)).set(
      {
        ...rest,
        updated_at: rest.updated_at || new Date().toISOString(),
      },
      { merge: true }
    );
    return { ...card, id: writeId };
  }

  async function replaceCards(cards) {
    const batch = db.batch();
    const existing = await tickets.get();
    existing.forEach((doc) => batch.delete(doc.ref));
    for (const card of cards || []) {
      const id = String(card.id);
      const { id: _drop, ...rest } = card;
      batch.set(tickets.doc(id), {
        ...rest,
        updated_at: rest.updated_at || new Date().toISOString(),
      });
      const n = seedNumericId(id);
      if (n != null && n >= nextId) nextId = n + 1;
    }
    await batch.commit();
  }

  return {
    snapshot,
    upsertFromChatwoot,
    replaceCards,
    collection: TICKETS,
    db,
    getFirestore() {
      return db;
    },
    get nextId() {
      return nextId;
    },
  };
}

module.exports = {
  createFirestoreBoardStore,
  initAdmin,
  TICKETS,
  seedNumericId,
  resolveStoreProjectId,
  conversationMatchesDoc,
};

/* In-memory board store for local/dev ingest (Spark-safe path). */

"use strict";

const { COLUMNS } = require("./chatwoot-config");
const { ingestPayload } = require("./chatwoot-ingest");

function createBoardStore(seed) {
  const state = {
    version: 1,
    columns: (seed && seed.columns) || COLUMNS.map((c) => ({ ...c })),
    cards: (seed && seed.cards) || [],
    next_id: (seed && seed.next_id) || 1,
    updated: (seed && seed.updated) || new Date(0).toISOString(),
  };

  function snapshot() {
    return {
      version: state.version,
      columns: state.columns.map((c) => ({ ...c })),
      cards: state.cards.map((c) => ({ ...c })),
      next_id: state.next_id,
      updated: state.updated,
      source: {
        store: "memory",
        schema: "ks-ticket-v1",
        mode: "demo",
      },
    };
  }

  function upsertFromChatwoot(payload, options) {
    const result = ingestPayload(state.cards, payload, {
      ...(options || {}),
      nextId: state.next_id,
    });
    state.cards = result.cards;
    if (result.created) state.next_id = result.nextId || state.next_id + 1;
    state.updated = new Date().toISOString();
    state.version += 1;
    return result.card;
  }

  function replaceCards(cards) {
    state.cards = Array.isArray(cards) ? cards.slice() : [];
    state.updated = new Date().toISOString();
    state.version += 1;
  }

  return {
    snapshot,
    upsertFromChatwoot,
    replaceCards,
    get cards() {
      return state.cards;
    },
    get next_id() {
      return state.next_id;
    },
  };
}

module.exports = { createBoardStore };

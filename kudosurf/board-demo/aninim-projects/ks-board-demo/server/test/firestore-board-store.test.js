"use strict";

const assert = require("node:assert/strict");
const { describe, it } = require("node:test");

const {
  createFirestoreBoardStore,
  seedNumericId,
  resolveStoreProjectId,
  conversationMatchesDoc,
} = require("../lib/firestore-board-store");
const { DEMO_PROJECT } = require("../lib/pin-demo-project");

function createMemoryDb(seedDocs) {
  const docs = new Map();
  let writeCount = 0;
  let fullCollectionGets = 0;
  let docGets = 0;
  for (const [id, data] of Object.entries(seedDocs || {})) {
    docs.set(String(id), { ...data });
  }

  function docRef(id) {
    const key = String(id);
    return {
      id: key,
      async get() {
        docGets += 1;
        if (!docs.has(key)) return { exists: false, id: key, data: () => undefined };
        return { exists: true, id: key, data: () => ({ ...docs.get(key) }) };
      },
      async set(data, opts) {
        writeCount += 1;
        if (opts && opts.merge && docs.has(key)) {
          docs.set(key, { ...docs.get(key), ...data });
        } else {
          docs.set(key, { ...data });
        }
      },
      async delete() {
        writeCount += 1;
        docs.delete(key);
      },
    };
  }

  return {
    _docs: docs,
    get _writeCount() {
      return writeCount;
    },
    get _fullCollectionGets() {
      return fullCollectionGets;
    },
    get _docGets() {
      return docGets;
    },
    collection() {
      return {
        doc: docRef,
        async get() {
          fullCollectionGets += 1;
          const list = [...docs.entries()].map(([id, data]) => ({
            id,
            data: () => ({ ...data }),
            ref: docRef(id),
          }));
          return {
            forEach(fn) {
              list.forEach(fn);
            },
            docs: list,
          };
        },
      };
    },
    batch() {
      const ops = [];
      return {
        delete(ref) {
          ops.push(() => {
            writeCount += 1;
            docs.delete(ref.id);
          });
        },
        set(ref, data) {
          ops.push(() => {
            writeCount += 1;
            docs.set(ref.id, { ...data });
          });
        },
        async commit() {
          for (const op of ops) op();
        },
      };
    },
  };
}

describe("firestore-board-store ids", () => {
  it("seedNumericId parses cN only (not bare numbers or cw- ids)", () => {
    assert.equal(seedNumericId("c1"), 1);
    assert.equal(seedNumericId("c12"), 12);
    assert.equal(seedNumericId("1"), null);
    assert.equal(seedNumericId("cw-156878-9"), null);
  });

  it("resolveStoreProjectId uses pin only (no FIREBASE_PROJECT fallback)", () => {
    assert.equal(resolveStoreProjectId({ projectId: DEMO_PROJECT }), DEMO_PROJECT);
    assert.throws(
      () => resolveStoreProjectId({ projectId: "other-project" }),
      /refusing projectId/
    );
    assert.throws(
      () =>
        resolveStoreProjectId({
          env: { FIREBASE_PROJECT: DEMO_PROJECT },
        }),
      /GOOGLE_APPLICATION_CREDENTIALS/
    );
    const src = require("node:fs").readFileSync(
      require("node:path").join(__dirname, "../lib/firestore-board-store.js"),
      "utf8"
    );
    assert.doesNotMatch(src, /process\.env\.FIREBASE_PROJECT/);
  });

  it("restart nextId does not propose 1 when c1 exists", async () => {
    const db = createMemoryDb({
      c1: {
        cw_conversation_id: "seed-1",
        cw_inbox_id: "9001",
        channel: "email",
        status: "new",
        title: "Fixture",
        contact: { name: "A" },
        origin: "seed",
      },
      c2: {
        cw_conversation_id: "seed-2",
        cw_inbox_id: "9002",
        channel: "whatsapp",
        status: "new",
        title: "Fixture 2",
        contact: { name: "B" },
        origin: "seed",
      },
    });
    const store = createFirestoreBoardStore({
      app: { name: "test" },
      db,
      projectId: DEMO_PROJECT,
    });
    const snap = await store.snapshot();
    assert.equal(snap.next_id, 3);
    assert.notEqual(snap.next_id, 1);
  });

  it("live upsert uses cw- id and does not overwrite c1", async () => {
    const db = createMemoryDb({
      c1: {
        cw_conversation_id: "fixture-keep",
        cw_inbox_id: "9001",
        channel: "email",
        status: "new",
        title: "Keep me",
        contact: { name: "Seed" },
        origin: "seed",
      },
    });
    const store = createFirestoreBoardStore({
      app: { name: "test" },
      db,
      projectId: DEMO_PROJECT,
    });
    const card = await store.upsertFromChatwoot(
      {
        event: "conversation_updated",
        conversation: {
          id: 77001,
          inbox_id: 156878,
          status: "open",
          created_at: 1730000900,
          meta: { sender: { name: "Live" } },
          messages: [{ id: 1, content: "hi", message_type: 0, created_at: 1730000901 }],
        },
      },
      { origin: "live" }
    );
    assert.equal(card.id, "cw-156878-77001");
    assert.equal(db._docs.get("c1").cw_conversation_id, "fixture-keep");
    assert.equal(db._docs.get("c1").origin, "seed");
    assert.ok(db._docs.has("cw-156878-77001"));
  });

  it("two conversations get distinct cw- ids; same conversation is idempotent", async () => {
    const db = createMemoryDb({});
    const store = createFirestoreBoardStore({
      app: { name: "test" },
      db,
      projectId: DEMO_PROJECT,
    });
    const mk = (id, inbox) => ({
      event: "conversation_updated",
      conversation: {
        id,
        inbox_id: inbox,
        status: "open",
        created_at: 1730001000,
        meta: { sender: { name: "X" } },
        messages: [{ id: id, content: "m", message_type: 0, created_at: 1730001001 }],
      },
    });
    const a = await store.upsertFromChatwoot(mk(1, 156878), { origin: "live" });
    const b = await store.upsertFromChatwoot(mk(2, 156878), { origin: "live" });
    assert.equal(a.id, "cw-156878-1");
    assert.equal(b.id, "cw-156878-2");
    assert.notEqual(a.id, b.id);
    const again = await store.upsertFromChatwoot(mk(1, 156878), { origin: "live" });
    assert.equal(again.id, "cw-156878-1");
    assert.equal(db._docs.size, 2);
  });

  it("refuses overwrite when preferred id exists for a different conversation", async () => {
    const db = createMemoryDb({
      "cw-156878-77001": {
        cw_conversation_id: "someone-else",
        cw_inbox_id: "156878",
        channel: "messenger",
        status: "new",
        title: "Other",
        contact: { name: "O" },
        origin: "live",
      },
      c1: {
        cw_conversation_id: "fixture-keep",
        cw_inbox_id: "9001",
        channel: "email",
        status: "new",
        title: "Fixture",
        contact: { name: "Seed" },
        origin: "seed",
      },
    });
    const store = createFirestoreBoardStore({
      app: { name: "test" },
      db,
      projectId: DEMO_PROJECT,
    });
    await assert.rejects(
      () =>
        store.upsertFromChatwoot(
          {
            event: "conversation_updated",
            conversation: {
              id: 77001,
              inbox_id: 156878,
              status: "open",
              created_at: 1730001100,
              meta: { sender: { name: "Clash" } },
              messages: [{ id: 1, content: "x", message_type: 0, created_at: 1730001101 }],
            },
          },
          { origin: "live" }
        ),
      (err) => err && err.code === "FIRESTORE_ID_COLLISION"
    );
    assert.equal(db._docs.get("cw-156878-77001").cw_conversation_id, "someone-else");
    assert.equal(db._docs.get("c1").cw_conversation_id, "fixture-keep");
  });

  it("conversationMatchesDoc checks cw ids", () => {
    assert.equal(
      conversationMatchesDoc(
        { cw_conversation_id: "1", cw_inbox_id: "2" },
        { cw_conversation_id: "1", cw_inbox_id: "2" }
      ),
      true
    );
    assert.equal(
      conversationMatchesDoc(
        { cw_conversation_id: "1", cw_inbox_id: "2" },
        { cw_conversation_id: "1", cw_inbox_id: "9" }
      ),
      false
    );
  });

  it("unchanged tick does 0 writes; changed tick writes; no full-collection get", async () => {
    const db = createMemoryDb({});
    const store = createFirestoreBoardStore({
      app: { name: "test" },
      db,
      projectId: DEMO_PROJECT,
    });
    const base = {
      event: "conversation_updated",
      conversation: {
        id: 88001,
        inbox_id: 156878,
        status: "open",
        created_at: 1730001200,
        meta: { sender: { name: "Stable" } },
        messages: [
          { id: 1, content: "hello", message_type: 0, created_at: 1730001201 },
        ],
      },
    };
    await store.upsertFromChatwoot(base, { origin: "live" });
    const afterCreate = db._writeCount;
    assert.ok(afterCreate >= 1);
    const getsAfterCreate = db._fullCollectionGets;
    const docGetsAfterCreate = db._docGets;

    // Same payload again — 1 doc read, 0 writes, no full-collection read.
    await store.upsertFromChatwoot(base, { origin: "live" });
    assert.equal(db._writeCount, afterCreate);
    assert.equal(db._fullCollectionGets, getsAfterCreate);
    assert.equal(db._docGets, docGetsAfterCreate + 1);

    const prev = db._docs.get("cw-156878-88001");
    assert.ok(prev);
    const prevUpdated = prev.updated_at;
    const prevV = prev.v;

    // New incoming message → write (still no full-collection get).
    const changed = {
      event: "conversation_updated",
      conversation: {
        ...base.conversation,
        messages: [
          { id: 1, content: "hello", message_type: 0, created_at: 1730001201 },
          { id: 2, content: "follow up please", message_type: 0, created_at: 1730001300 },
        ],
      },
    };
    const docGetsBeforeChange = db._docGets;
    await store.upsertFromChatwoot(changed, { origin: "live" });
    assert.equal(db._writeCount, afterCreate + 1);
    assert.equal(db._fullCollectionGets, getsAfterCreate);
    assert.equal(db._docGets, docGetsBeforeChange + 1);
    const next = db._docs.get("cw-156878-88001");
    assert.match(String(next.last_message && next.last_message.text), /follow up/i);
    assert.ok(next.updated_at);
    assert.equal(next.v, (prevV || 1) + 1);
    // Unchanged second tick must have left prevUpdated intact.
    assert.equal(prev.updated_at, prevUpdated);
  });
});

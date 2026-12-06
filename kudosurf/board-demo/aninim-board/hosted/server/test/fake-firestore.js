/* Minimal in-memory Firestore with the surface the board code uses:
 * collection().doc().get/set/update/delete, collection().get(), where(==, in),
 * limit, runTransaction (reads must precede writes, like the real one), batch.
 * No Java emulator needed. */

"use strict";

const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
let autoId = 0;

function createFakeFirestore() {
  const data = new Map(); // "col/id" -> object
  const stats = { transactions: 0 };

  const snap = (ref) => {
    const v = data.get(ref.path);
    return { id: ref.id, ref, exists: v !== undefined, data: () => clone(v) };
  };
  const write = (ref, value, opts) => {
    if (opts && opts.merge && data.has(ref.path)) data.set(ref.path, Object.assign(clone(data.get(ref.path)), clone(value)));
    else data.set(ref.path, clone(value));
  };
  const update = (ref, value) => {
    if (!data.has(ref.path)) throw new Error("NOT_FOUND " + ref.path);
    data.set(ref.path, Object.assign(clone(data.get(ref.path)), clone(value)));
  };

  function docRef(col, id) {
    const ref = {
      id, path: col + "/" + id,
      get: async () => snap(ref),
      set: async (v, o) => write(ref, v, o),
      update: async (v) => update(ref, v),
      delete: async () => data.delete(ref.path),
    };
    return ref;
  }

  function query(col, filters, max) {
    return {
      where: (f, op, v) => query(col, filters.concat([[f, op, v]]), max),
      limit: (n) => query(col, filters, n),
      get: async () => {
        let docs = [...data.keys()].filter((k) => k.startsWith(col + "/") && !k.slice(col.length + 1).includes("/"))
          .map((k) => snap(docRef(col, k.slice(col.length + 1))))
          .filter((s) => filters.every(([f, op, v]) => {
            const x = s.data()[f];
            if (op === "==") return x === v;
            if (op === "in") return v.includes(x);
            throw new Error("op " + op);
          }));
        if (max) docs = docs.slice(0, max);
        return { docs, size: docs.length, empty: !docs.length };
      },
    };
  }

  const db = {
    _data: data,
    _stats: stats,
    collection(col) {
      const q = query(col, [], 0);
      return Object.assign(q, { doc: (id) => docRef(col, id || "auto" + ++autoId) });
    },
    async runTransaction(fn) {
      stats.transactions++;
      const ops = [];
      const tx = {
        get: async (refOrQuery) => {
          if (ops.length) throw new Error("Firestore transactions require all reads to be executed before all writes.");
          return refOrQuery.path ? snap(refOrQuery) : refOrQuery.get();
        },
        set: (ref, v, o) => (ops.push(() => write(ref, v, o)), tx),
        update: (ref, v) => (ops.push(() => update(ref, v)), tx),
        delete: (ref) => (ops.push(() => data.delete(ref.path)), tx),
      };
      const out = await fn(tx);
      ops.forEach((op) => op());
      return out;
    },
    batch() {
      const ops = [];
      return {
        set: (ref, v, o) => ops.push(() => write(ref, v, o)),
        delete: (ref) => ops.push(() => data.delete(ref.path)),
        commit: async () => ops.forEach((op) => op()),
      };
    },
  };
  return db;
}

module.exports = { createFakeFirestore };

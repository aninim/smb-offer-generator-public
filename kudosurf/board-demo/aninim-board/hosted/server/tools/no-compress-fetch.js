/* Box workaround, used by tools/ only (never deployed).
 *
 * The box's egress tunnel breaks gzip responses for node-fetch v2 ("Premature
 * close"), which is what the Firestore client's auth/REST stack (gaxios 6) uses.
 * Asking for uncompressed responses avoids it. Load this before firebase-admin.
 * Firestore is then used over REST (preferRest), because gRPC through the same
 * tunnel loses the auth metadata and every call comes back PERMISSION_DENIED. */

"use strict";

const Module = require("node:module");
const realLoad = Module._load;
Module._load = function load(request, parent, isMain) {
  const exported = realLoad.apply(this, arguments);
  if (request === "node-fetch" && typeof exported === "function" && !exported.__noCompress) {
    const wrapped = function fetch(url, opts) {
      return exported(url, Object.assign({}, opts, { compress: false }));
    };
    Object.assign(wrapped, exported, { default: wrapped, __noCompress: true });
    return wrapped;
  }
  return exported;
};

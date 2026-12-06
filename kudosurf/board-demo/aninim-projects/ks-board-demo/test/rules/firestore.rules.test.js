"use strict";

/**
 * Firestore rules unit tests (local emulator).
 * UID allowlist + verified password provider; client read-only.
 */

const assert = require("node:assert/strict");
const path = require("node:path");
const { describe, it, before, after } = require("node:test");
const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { readFileSync } = require("node:fs");
const {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  serverTimestamp,
} = require("firebase/firestore");

const ROOT = path.resolve(__dirname, "../..");
const PROJECT_ID = "ks-board-demo-rules-test";

const OREN_UID = "AUfBJr1j6ETCdGDndoeRyaZ0LX82";
const ANINIM_UID = "G5dU5MCNlRZgO2BE0khLSgz7CE22";

const ALLOWLISTED_CLAIMS = {
  email_verified: true,
  firebase: { sign_in_provider: "password" },
};

let testEnv;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync(path.join(ROOT, "firestore.rules"), "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });
});

after(async () => {
  if (testEnv) await testEnv.cleanup();
});

describe("firestore.rules UID allowlist (read-only)", () => {
  it("denies unauthenticated read and write", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    const ref = doc(db, "tickets/t1");
    await assertFails(getDoc(ref));
    await assertFails(setDoc(ref, { title: "nope" }));
  });

  it("denies anonymous-auth read and write", async () => {
    const db = testEnv
      .authenticatedContext("anon-user-1", {
        email_verified: true,
        firebase: { sign_in_provider: "anonymous" },
      })
      .firestore();
    const ref = doc(db, "tickets/t1");
    await assertFails(getDoc(ref));
    await assertFails(setDoc(ref, { title: "nope" }));
  });

  it("denies unverified allowlisted uid", async () => {
    const db = testEnv
      .authenticatedContext(OREN_UID, {
        email_verified: false,
        firebase: { sign_in_provider: "password" },
      })
      .firestore();
    const ref = doc(db, "tickets/t1");
    await assertFails(getDoc(ref));
    await assertFails(setDoc(ref, { title: "nope" }));
  });

  it("denies self-signup with a random email/uid", async () => {
    const db = testEnv
      .authenticatedContext("random-signup-uid", {
        email: "random-signup@example.com",
        email_verified: true,
        firebase: { sign_in_provider: "password" },
      })
      .firestore();
    const ref = doc(db, "tickets/t1");
    await assertFails(getDoc(ref));
    await assertFails(setDoc(ref, { title: "nope" }));
  });

  it("denies allowlisted uid write even when verified password", async () => {
    const db = testEnv
      .authenticatedContext(OREN_UID, ALLOWLISTED_CLAIMS)
      .firestore();
    const ref = doc(db, "tickets/t-write");
    await assertFails(setDoc(ref, { title: "nope" }));
  });

  it("allows allowlisted uid read when verified password", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "tickets/t-seed"), {
        title: "seed",
      });
    });

    const db = testEnv
      .authenticatedContext(OREN_UID, ALLOWLISTED_CLAIMS)
      .firestore();
    await assertSucceeds(getDoc(doc(db, "tickets/t-seed")));
  });

  it("allows second allowlisted uid read when verified password", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "tickets/t-seed-2"), {
        title: "seed2",
      });
    });

    const db = testEnv
      .authenticatedContext(ANINIM_UID, ALLOWLISTED_CLAIMS)
      .firestore();
    await assertSucceeds(getDoc(doc(db, "tickets/t-seed-2")));
  });

  it("denies allowlisted uid with non-password sign-in provider", async () => {
    const db = testEnv
      .authenticatedContext(OREN_UID, {
        email_verified: true,
        firebase: { sign_in_provider: "google.com" },
      })
      .firestore();
    const ref = doc(db, "tickets/t1");
    await assertFails(getDoc(ref));
    await assertFails(setDoc(ref, { title: "nope" }));
  });
});

function validReply(overrides) {
  return {
    ticketId: "cw-156949-2",
    conversationId: "2",
    inboxId: "156949",
    text: "Thanks for writing in — which day works best?",
    createdBy: OREN_UID,
    createdAt: serverTimestamp(),
    status: "queued",
    ...overrides,
  };
}

async function seedLiveTicket(ticketId, origin) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "tickets/" + ticketId), {
      origin: origin || "live",
      cw_conversation_id: "2",
      cw_inbox_id: "156949",
      title: "live ticket",
    });
  });
}

describe("firestore.rules replies outbox", () => {
  it("allows allowlisted create of a valid queued reply for a live ticket", async () => {
    await seedLiveTicket("cw-156949-2", "live");
    const db = testEnv
      .authenticatedContext(OREN_UID, ALLOWLISTED_CLAIMS)
      .firestore();
    await assertSucceeds(setDoc(doc(collection(db, "replies")), validReply()));
  });

  it("rejects create when ticket missing or origin=seed", async () => {
    const db = testEnv
      .authenticatedContext(OREN_UID, ALLOWLISTED_CLAIMS)
      .firestore();
    await assertFails(
      setDoc(
        doc(collection(db, "replies")),
        validReply({ ticketId: "missing-ticket-xyz" })
      )
    );
    await seedLiveTicket("cw-seed-only", "seed");
    await assertFails(
      setDoc(
        doc(collection(db, "replies")),
        validReply({ ticketId: "cw-seed-only" })
      )
    );
  });

  it("rejects whitespace-only and padded text; allows already-trimmed text", async () => {
    await seedLiveTicket("cw-156949-2", "live");
    const db = testEnv
      .authenticatedContext(OREN_UID, ALLOWLISTED_CLAIMS)
      .firestore();
    await assertFails(
      setDoc(doc(collection(db, "replies")), validReply({ text: "   " }))
    );
    await assertFails(
      setDoc(doc(collection(db, "replies")), validReply({ text: "\n\t" }))
    );
    // Client stores trim(); rules reject leading/trailing padding.
    await assertFails(
      setDoc(
        doc(collection(db, "replies")),
        validReply({ text: "  hello there  " })
      )
    );
    await assertFails(
      setDoc(doc(collection(db, "replies")), validReply({ text: "hello " }))
    );
    await assertSucceeds(
      setDoc(
        doc(collection(db, "replies")),
        validReply({ text: "hello there" })
      )
    );
  });

  it("rejects NBSP / Unicode-space-only or padded text (matches JS trim)", async () => {
    await seedLiveTicket("cw-156949-2", "live");
    const db = testEnv
      .authenticatedContext(OREN_UID, ALLOWLISTED_CLAIMS)
      .firestore();
    const nbsp = "\u00A0";
    const emSp = "\u2003";
    // Only Unicode spaces → denied (JS trim() → empty).
    await assertFails(
      setDoc(doc(collection(db, "replies")), validReply({ text: nbsp }))
    );
    await assertFails(
      setDoc(
        doc(collection(db, "replies")),
        validReply({ text: nbsp + emSp + nbsp })
      )
    );
    // Padded with NBSP → denied.
    await assertFails(
      setDoc(
        doc(collection(db, "replies")),
        validReply({ text: nbsp + "hello there" + nbsp })
      )
    );
    await assertFails(
      setDoc(
        doc(collection(db, "replies")),
        validReply({ text: "hello there" + nbsp })
      )
    );
    // Normal trimmed template with internal newlines still allowed.
    await assertSucceeds(
      setDoc(
        doc(collection(db, "replies")),
        validReply({ text: "Hi,\n\n— Kudo Surf team" })
      )
    );
  });

  it("rejects VT-only and NEL-only text (JS trim whitespace)", async () => {
    await seedLiveTicket("cw-156949-2", "live");
    const db = testEnv
      .authenticatedContext(OREN_UID, ALLOWLISTED_CLAIMS)
      .firestore();
    await assertFails(
      setDoc(doc(collection(db, "replies")), validReply({ text: "\u000B" }))
    );
    await assertFails(
      setDoc(doc(collection(db, "replies")), validReply({ text: "\u0085" }))
    );
  });

  it("allows every reply-templates.js output verbatim (newlines in sign-off)", async () => {
    await seedLiveTicket("cw-156949-2", "live");
    const db = testEnv
      .authenticatedContext(OREN_UID, ALLOWLISTED_CLAIMS)
      .firestore();
    // Load browser templates the same way the client does.
    const path = require("node:path");
    const { pathToFileURL } = require("node:url");
    const tpl = await import(
      pathToFileURL(path.join(ROOT, "public/js/reply-templates.js")).href
    );
    const samples = [
      tpl.pickSuggestedReply({
        contactName: "Maya",
        latestCustomerText: "My son is 9 — soft-top board rental for kids?",
      }),
      tpl.pickSuggestedReply({
        contactName: "Sam Rivera",
        latestCustomerText: "Can we book a beginner lesson this weekend?",
      }),
      tpl.pickSuggestedReply({
        contactName: "Alex",
        latestCustomerText: "Do you rent softboard gear for a 6' rider?",
      }),
      tpl.pickSuggestedReply({
        contactName: "Jordan",
        latestCustomerText: "Is the sunset session still on with this weather?",
      }),
      tpl.pickSuggestedReply({
        contactName: "Email Guest",
        latestCustomerText: "Hello from Tel Aviv",
      }),
    ];
    for (const text of samples) {
      assert.match(text, /\n\n— Kudo Surf team$/);
      await assertSucceeds(
        setDoc(doc(collection(db, "replies")), validReply({ text }))
      );
    }
    // Whitespace-only and padded still denied.
    await assertFails(
      setDoc(doc(collection(db, "replies")), validReply({ text: "   " }))
    );
    await assertFails(
      setDoc(
        doc(collection(db, "replies")),
        validReply({ text: "  padded sign-off  " })
      )
    );
  });

  it("rejects extra keys, bad status, too-long text, wrong createdBy", async () => {
    await seedLiveTicket("cw-156949-2", "live");
    const db = testEnv
      .authenticatedContext(OREN_UID, ALLOWLISTED_CLAIMS)
      .firestore();
    await assertFails(
      setDoc(doc(collection(db, "replies")), validReply({ extra: true }))
    );
    await assertFails(
      setDoc(doc(collection(db, "replies")), validReply({ status: "sent" }))
    );
    await assertFails(
      setDoc(
        doc(collection(db, "replies")),
        validReply({ text: "x".repeat(1001) })
      )
    );
    await assertFails(
      setDoc(
        doc(collection(db, "replies")),
        validReply({ createdBy: ANINIM_UID })
      )
    );
  });

  it("denies unauthenticated reply create", async () => {
    await seedLiveTicket("cw-156949-2", "live");
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(setDoc(doc(collection(db, "replies")), validReply()));
  });

  it("denies client update and delete on replies", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "replies/r-seed"), {
        ticketId: "cw-1",
        conversationId: "1",
        inboxId: "1",
        text: "seed",
        createdBy: OREN_UID,
        createdAt: new Date(),
        status: "queued",
      });
    });
    const db = testEnv
      .authenticatedContext(OREN_UID, ALLOWLISTED_CLAIMS)
      .firestore();
    const ref = doc(db, "replies/r-seed");
    await assertFails(updateDoc(ref, { status: "sent" }));
    await assertFails(deleteDoc(ref));
  });

  it("tickets stay not client-writable", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "tickets/t-locked"), { title: "seed" });
    });
    const db = testEnv
      .authenticatedContext(OREN_UID, ALLOWLISTED_CLAIMS)
      .firestore();
    await assertFails(setDoc(doc(db, "tickets/cw-new"), { title: "nope" }));
    await assertFails(updateDoc(doc(db, "tickets/t-locked"), { title: "x" }));
  });
});

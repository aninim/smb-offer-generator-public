/* Hosted Spark shell: Firebase Auth (allowlist) + Firestore tickets.
 * No Chatwoot token, gate password, or service-account key in this bundle.
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  onSnapshot,
  query,
  orderBy,
  addDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

import { firebaseConfig, isConfigStubbed } from "./firebase-config.js";
import { isAllowlistedEmail } from "./allowlist.js";
import {
  paintBoard,
  failBoard,
  DEFAULT_COLUMNS,
  setSendHandler,
  setReplyStatuses,
} from "./board.js";
import { foldRepliesByTicket } from "./reply-blocking.js";
import { normalizeReplyText } from "./reply-text.js";

const authGate = document.getElementById("auth-gate");
const appShell = document.getElementById("app-shell");
const authForm = document.getElementById("auth-form");
const authError = document.getElementById("auth-error");
const configStub = document.getElementById("config-stub");
const authEmail = document.getElementById("auth-email");
const signOutBtn = document.getElementById("sign-out");

let unsubTickets = null;
let unsubReplies = null;
let authRef = null;
let dbRef = null;

function showError(msg) {
  if (!authError) return;
  authError.hidden = !msg;
  authError.textContent = msg || "";
}

function showGate() {
  if (authGate) authGate.hidden = false;
  if (appShell) appShell.hidden = true;
}

function showApp(email) {
  if (authGate) authGate.hidden = true;
  if (appShell) appShell.hidden = false;
  if (authEmail) authEmail.textContent = email || "";
}

function stopTickets() {
  if (unsubTickets) {
    unsubTickets();
    unsubTickets = null;
  }
  if (unsubReplies) {
    unsubReplies();
    unsubReplies = null;
  }
}

function listenReplies(db) {
  if (unsubReplies) {
    unsubReplies();
    unsubReplies = null;
  }
  const q = query(collection(db, "replies"), orderBy("createdAt", "desc"));
  unsubReplies = onSnapshot(
    q,
    (snap) => {
      // Newest-first from the query; fold keeps display status from newest
      // but any older queued/sending/unknown still blocks Send.
      const rows = [];
      snap.forEach((d) => {
        const data = d.data() || {};
        rows.push({
          ticketId: data.ticketId,
          status: data.status,
          error: data.error || "",
          deliveryStatus: data.deliveryStatus || "",
          deliveryError: data.deliveryError || "",
          id: d.id,
        });
      });
      setReplyStatuses(foldRepliesByTicket(rows));
    },
    () => {
      // Replies index/listener errors should not blank the board.
    }
  );
}

function listenTickets(db) {
  stopTickets();
  paintBoard({ columns: DEFAULT_COLUMNS, cards: [] });
  const q = query(collection(db, "tickets"), orderBy("updated_at", "desc"));
  unsubTickets = onSnapshot(
    q,
    (snap) => {
      const cards = snap.docs.map((d) => {
        const data = d.data() || {};
        return { id: d.id, ...data };
      });
      paintBoard({ columns: DEFAULT_COLUMNS, cards });
    },
    (err) => {
      failBoard(err.message || String(err));
    }
  );
  listenReplies(db);
}

if (isConfigStubbed()) {
  showGate();
  if (configStub) configStub.hidden = false;
  showError("Web config placeholders still need console values.");
} else {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  authRef = auth;
  dbRef = db;

  setSendHandler(async ({ card, text }) => {
    if (!authRef || !authRef.currentUser || !dbRef) {
      throw new Error("Not signed in");
    }
    if (!card || card.origin !== "live") {
      throw new Error("Send is only available on LIVE tickets");
    }
    const normalized = normalizeReplyText(text);
    if (!normalized.ok) {
      throw new Error("Reply must be 1..1000 characters");
    }
    const body = normalized.text;
    const conversationId = String(card.cw_conversation_id || "");
    const inboxId = String(card.cw_inbox_id || "");
    if (!conversationId || !inboxId) {
      throw new Error("Ticket is missing Chatwoot conversation/inbox ids");
    }
    // Exactly the allowlisted outbox shape — no extra keys.
    await addDoc(collection(dbRef, "replies"), {
      ticketId: String(card.id),
      conversationId,
      inboxId,
      text: body,
      createdBy: authRef.currentUser.uid,
      createdAt: serverTimestamp(),
      status: "queued",
    });
  });

  onAuthStateChanged(auth, async (user) => {
    stopTickets();
    if (!user) {
      showGate();
      return;
    }
    if (!isAllowlistedEmail(user.email)) {
      await signOut(auth);
      showGate();
      showError("That account is not on the demo allowlist.");
      return;
    }
    showError("");
    showApp(user.email);
    listenTickets(db);
  });

  if (authForm) {
    authForm.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      showError("");
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;
      if (!isAllowlistedEmail(email)) {
        showError("That email is not on the demo allowlist.");
        return;
      }
      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch (err) {
        showError(err.message || "Sign-in failed");
      }
    });
  }

  if (signOutBtn) {
    signOutBtn.addEventListener("click", () => {
      stopTickets();
      signOut(auth);
    });
  }
}

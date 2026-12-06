/* Chatwoot Cloud API client (server-side only — never expose the token to the browser). */

"use strict";

const {
  CHATWOOT_ACCOUNT_ID,
  CHATWOOT_BASE_URL,
  requireApiToken,
} = require("./chatwoot-config");

/** Abort Chatwoot HTTP requests after this many ms (hung fetches). */
const CHATWOOT_REQUEST_TIMEOUT_MS = 20000;

function normalizeBaseUrl(url) {
  return String(url == null ? "" : url).trim().replace(/\/+$/, "");
}

/**
 * Hard-pin Cloud account + base. Refuse anything else (including trailing-slash variants
 * after normalization — only the exact pin is accepted).
 */
function assertPinnedChatwoot(baseUrl, accountId) {
  const normalized = normalizeBaseUrl(baseUrl);
  if (normalized !== CHATWOOT_BASE_URL) {
    const err = new Error(
      "CHATWOOT_BASE_URL refused (must be exactly " + CHATWOOT_BASE_URL + ")"
    );
    err.code = "CHATWOOT_BASE_REFUSED";
    throw err;
  }
  if (String(accountId) !== String(CHATWOOT_ACCOUNT_ID)) {
    const err = new Error(
      "CHATWOOT_ACCOUNT_ID refused (must be exactly " + CHATWOOT_ACCOUNT_ID + ")"
    );
    err.code = "CHATWOOT_ACCOUNT_REFUSED";
    throw err;
  }
  return { baseUrl: normalized, accountId: String(CHATWOOT_ACCOUNT_ID) };
}

function createChatwootClient(options) {
  const opts = options || {};
  const env = opts.env || process.env;
  const token = requireApiToken(env);
  const rawBase =
    opts.baseUrl != null
      ? opts.baseUrl
      : env.CHATWOOT_BASE_URL != null && env.CHATWOOT_BASE_URL !== ""
        ? env.CHATWOOT_BASE_URL
        : CHATWOOT_BASE_URL;
  const rawAccount =
    opts.accountId != null
      ? opts.accountId
      : env.CHATWOOT_ACCOUNT_ID != null && env.CHATWOOT_ACCOUNT_ID !== ""
        ? env.CHATWOOT_ACCOUNT_ID
        : CHATWOOT_ACCOUNT_ID;
  const pinned = assertPinnedChatwoot(rawBase, rawAccount);
  const baseUrl = pinned.baseUrl;
  const accountId = pinned.accountId;
  const fetchImpl = opts.fetchImpl || globalThis.fetch;
  const timeoutMs =
    opts.timeoutMs != null ? Number(opts.timeoutMs) : CHATWOOT_REQUEST_TIMEOUT_MS;

  if (typeof fetchImpl !== "function") {
    const err = new Error("fetch is not available; use Node 22+ or pass fetchImpl");
    err.code = "CHATWOOT_FETCH_MISSING";
    throw err;
  }

  async function api(pathname, init) {
    const url = baseUrl + "/api/v1/accounts/" + accountId + pathname;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(url, {
        ...(init || {}),
        signal: controller.signal,
        headers: {
          api_access_token: token,
          Accept: "application/json",
          "Content-Type": "application/json",
          ...((init && init.headers) || {}),
        },
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        const err = new Error(
          "Chatwoot API " + res.status + " for " + pathname + (text ? ": " + text.slice(0, 200) : "")
        );
        err.code = "CHATWOOT_API_ERROR";
        err.status = res.status;
        if (res.status === 429 || (res.status >= 500 && res.status <= 599)) {
          const headers = res.headers;
          const ra =
            headers && typeof headers.get === "function" ? headers.get("Retry-After") : null;
          err.retryAfter = ra;
        }
        throw err;
      }
      return res.json();
    } catch (err) {
      if (err && err.name === "AbortError") {
        const timeoutErr = new Error(
          "Chatwoot API timeout after " + timeoutMs + "ms for " + pathname
        );
        timeoutErr.code = "CHATWOOT_TIMEOUT";
        throw timeoutErr;
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Prefer a real conversation array. Chatwoot Cloud is `{ data: { meta, payload } }`.
   * Footgun: empty/non-array `data.data` is truthy and must not hide sibling `payload`.
   */
  function pickConversationArray(data) {
    if (!data || typeof data !== "object") return [];
    const candidates = [];
    if (Array.isArray(data.payload)) candidates.push(data.payload);
    if (
      data.data &&
      typeof data.data === "object" &&
      !Array.isArray(data.data) &&
      Array.isArray(data.data.payload)
    ) {
      candidates.push(data.data.payload);
    }
    if (Array.isArray(data.data) && data.data.length > 0) candidates.push(data.data);
    if (Array.isArray(data.conversations)) candidates.push(data.conversations);
    if (Array.isArray(data.data) && data.data.length === 0) candidates.push(data.data);
    const nonEmpty = candidates.find((arr) => arr.length > 0);
    return nonEmpty || candidates[0] || [];
  }

  function extractConversationPage(data) {
    const batch = pickConversationArray(data);
    const meta =
      (data && data.meta) ||
      (data && data.data && !Array.isArray(data.data) && data.data.meta) ||
      {};
    const totalPages = Number(meta.total_pages || meta.totalPages || 0);
    const allCount = Number(meta.all_count || meta.allCount || 0);
    const perPage = Number(meta.per_page || meta.perPage || 0);
    return {
      batch: Array.isArray(batch) ? batch : [],
      meta,
      totalPages,
      allCount,
      perPage,
    };
  }

  /**
   * Page through Chatwoot conversations.
   * Prefer meta.all_count (Cloud often omits/mis-sets total_pages). Stop on a short
   * page when meta does not explicitly require another page.
   */
  async function listConversations(query) {
    const baseQuery = { ...(query || { status: "open" }) };
    const all = [];
    let page = 1;
    const maxPages = 100;
    // Chatwoot Cloud conversations list default page size.
    const defaultPageSize = 25;
    let pageSize = defaultPageSize;

    while (page <= maxPages) {
      const q = new URLSearchParams({ ...baseQuery, page: String(page) });
      const data = await api("/conversations?" + q.toString());
      const extracted = extractConversationPage(data);
      const batch = extracted.batch;
      all.push(...batch);

      if (extracted.perPage > 0) pageSize = extracted.perPage;
      else if (batch.length > pageSize) pageSize = batch.length;

      const allCount = extracted.allCount;
      const totalPages = extracted.totalPages;

      if (batch.length === 0) break;
      if (allCount > 0 && all.length >= allCount) break;
      // all_count wins over a wrong/missing total_pages
      if (allCount > 0 && all.length < allCount) {
        page += 1;
        continue;
      }
      if (totalPages > 0 && page < totalPages) {
        page += 1;
        continue;
      }
      if (totalPages > 0 && page >= totalPages) break;
      // Incomplete meta: stop on a short page; keep going while pages look full.
      if (batch.length < pageSize) break;
      page += 1;
    }
    return { data: { payload: all }, payload: all };
  }

  async function getConversation(id) {
    return api("/conversations/" + encodeURIComponent(String(id)));
  }

  /**
   * POST an outgoing public message (server-side only).
   * Validate on trimmed length; POST the stored text exactly (do not trim at send).
   */
  async function createOutgoingMessage(conversationId, content) {
    const stored = String(content == null ? "" : content);
    const trimmed = stored.trim();
    if (!trimmed || trimmed.length > 1000 || stored.length > 1000) {
      const err = new Error("outgoing message text must be 1..1000 chars");
      err.code = "CHATWOOT_BAD_CONTENT";
      throw err;
    }
    return api("/conversations/" + encodeURIComponent(String(conversationId)) + "/messages", {
      method: "POST",
      body: JSON.stringify({
        content: stored,
        message_type: "outgoing",
        private: false,
      }),
    });
  }

  /**
   * Prefer a real message array. Cloud list is often `{ payload: [...] }` or
   * `{ data: { payload: [...] } }`. Do not treat a single message object as a list.
   */
  function pickMessageArray(data) {
    if (!data || typeof data !== "object") return [];
    if (Array.isArray(data.payload)) return data.payload;
    if (
      data.data &&
      typeof data.data === "object" &&
      !Array.isArray(data.data) &&
      Array.isArray(data.data.payload)
    ) {
      return data.data.payload;
    }
    if (Array.isArray(data.data)) return data.data;
    if (Array.isArray(data.messages)) return data.messages;
    return [];
  }

  function oldestMessageId(messages) {
    let oldest = null;
    for (const msg of messages) {
      if (!msg || msg.id == null) continue;
      const n = Number(msg.id);
      if (!Number.isFinite(n)) continue;
      if (oldest == null || n < oldest) oldest = n;
    }
    return oldest;
  }

  /**
   * Find a conversation message by id via the list endpoint.
   * Chatwoot Cloud GET .../messages/:id returns 404 on account 197369; the list
   * endpoint works. Paginate with `before` (oldest id) — do not use `?id=`.
   * Throws CHATWOOT_MESSAGE_NOT_FOUND when the list is exhausted without a hit.
   * Throws CHATWOOT_MESSAGE_PAGE_CAP when the hard page cap is hit while more
   * pages remain (caller must not invent a delivery status beyond unknown-stale).
   */
  async function getMessage(conversationId, messageId, callOpts) {
    const targetId = String(messageId);
    const basePath =
      "/conversations/" + encodeURIComponent(String(conversationId)) + "/messages";
    const call = callOpts || {};
    const maxPagesRaw =
      call.maxMessagePages != null
        ? call.maxMessagePages
        : opts.maxMessagePages != null
          ? opts.maxMessagePages
          : 50;
    const maxPages = Math.max(1, Number(maxPagesRaw) || 50);
    let before = null;
    let page = 0;

    while (true) {
      if (page >= maxPages) {
        const capErr = new Error(
          "Chatwoot message page cap (" +
            maxPages +
            ") for " +
            targetId +
            " in conversation " +
            conversationId
        );
        capErr.code = "CHATWOOT_MESSAGE_PAGE_CAP";
        throw capErr;
      }
      page += 1;
      const path =
        before != null ? basePath + "?before=" + encodeURIComponent(String(before)) : basePath;
      const data = await api(path);
      const messages = pickMessageArray(data);
      const found = messages.find((m) => m && String(m.id) === targetId);
      if (found) return found;
      if (messages.length === 0) break;

      const oldest = oldestMessageId(messages);
      if (oldest == null) break;
      if (before != null && oldest >= Number(before)) break;
      before = oldest;
    }

    const err = new Error(
      "Chatwoot message not found: " + targetId + " in conversation " + conversationId
    );
    err.code = "CHATWOOT_MESSAGE_NOT_FOUND";
    err.status = 404;
    throw err;
  }

  return {
    accountId,
    baseUrl,
    listConversations,
    getConversation,
    createOutgoingMessage,
    getMessage,
    api,
    timeoutMs,
  };
}

module.exports = {
  createChatwootClient,
  assertPinnedChatwoot,
  normalizeBaseUrl,
  CHATWOOT_REQUEST_TIMEOUT_MS,
};

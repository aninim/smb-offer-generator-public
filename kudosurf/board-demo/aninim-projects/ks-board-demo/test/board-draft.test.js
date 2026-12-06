"use strict";

/**
 * Board reply-draft isolation: card A draft must not appear on card B.
 * Uses a minimal DOM stub (no jsdom) sufficient for paintBoard + card click.
 */

const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { describe, it, before } = require("node:test");

function decodeEntities(s) {
  return String(s)
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function parseAttrs(tag) {
  const attrs = Object.create(null);
  const re = /([^\s=]+)(?:="([^"]*)")?/g;
  let m;
  while ((m = re.exec(tag))) {
    if (m[1].startsWith("<") || m[1] === "/" || m[1].endsWith(">")) continue;
    const name = m[1].replace(/\/$/, "");
    if (!name || name === "<" || name.startsWith("<")) continue;
    attrs[name] = m[2] != null ? decodeEntities(m[2]) : "";
  }
  // Fix: first token may be tag name
  const cleaned = Object.create(null);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "textarea" || k === "aside" || k === "article" || k === "button" || k === "div" || k === "nav" || k === "main" || k === "section" || k === "p" || k === "span" || k === "h1" || k === "h2" || k === "ul" || k === "li" || k === "label" || k === "strong" || k === "small" || k === "b" || k === "svg" || k === "path" || k === "rect" || k === "circle") {
      continue;
    }
    cleaned[k] = v;
  }
  return cleaned;
}

function createStubDom() {
  const byId = new Map();

  class StubEl {
    constructor(tagName) {
      this.tagName = String(tagName || "div").toUpperCase();
      this.children = [];
      this.parentNode = null;
      this._attrs = Object.create(null);
      this._listeners = Object.create(null);
      this._text = "";
      this._html = "";
      this.value = "";
      this.disabled = false;
      this.classList = {
        _set: new Set(),
        toggle: (name, force) => {
          if (force === true) this.classList._set.add(name);
          else if (force === false) this.classList._set.delete(name);
          else if (this.classList._set.has(name)) this.classList._set.delete(name);
          else this.classList._set.add(name);
        },
        contains: (name) => this.classList._set.has(name),
      };
    }

    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this._attrs, name)
        ? this._attrs[name]
        : null;
    }

    setAttribute(name, value) {
      this._attrs[name] = String(value);
      if (name === "id") byId.set(String(value), this);
    }

    addEventListener(type, fn) {
      if (!this._listeners[type]) this._listeners[type] = [];
      this._listeners[type].push(fn);
    }

    click() {
      const list = this._listeners.click || [];
      for (const fn of list) fn({ target: this, currentTarget: this });
    }

    closest(sel) {
      let n = this;
      while (n) {
        if (matchesSel(n, sel)) return n;
        n = n.parentNode;
      }
      return null;
    }

    querySelectorAll(sel) {
      const out = [];
      walk(this, (el) => {
        if (matchesSel(el, sel)) out.push(el);
      });
      return out;
    }

    querySelector(sel) {
      return this.querySelectorAll(sel)[0] || null;
    }

    set innerHTML(html) {
      this._html = String(html == null ? "" : html);
      this.children = [];
      // Drop stale ids that lived under this node by rebuilding from root only.
      parseInto(this, this._html);
    }

    get innerHTML() {
      return this._html;
    }

    set textContent(v) {
      this._text = String(v == null ? "" : v);
    }

    get textContent() {
      return this._text;
    }

    remove() {
      if (!this.parentNode) return;
      const i = this.parentNode.children.indexOf(this);
      if (i >= 0) this.parentNode.children.splice(i, 1);
      this.parentNode = null;
      const id = this.getAttribute("id");
      if (id && byId.get(id) === this) byId.delete(id);
    }

    insertAdjacentHTML() {
      /* unused in draft test */
    }
  }

  function walk(el, fn) {
    for (const c of el.children) {
      fn(c);
      walk(c, fn);
    }
  }

  function matchesSel(el, sel) {
    if (!sel) return false;
    // Support simple forms used by board.js: #id, .class, tag.class, tag[attr], compound
    const parts = String(sel).trim().split(/\s+/);
    // Only leaf matching for querySelectorAll (board uses flat selectors)
    const s = parts[parts.length - 1];
    let tag = null;
    let rest = s;
    const tagMatch = /^([a-zA-Z][\w-]*)/.exec(s);
    if (tagMatch && !s.startsWith(".") && !s.startsWith("#") && !s.startsWith("[")) {
      tag = tagMatch[1].toLowerCase();
      rest = s.slice(tagMatch[1].length);
    }
    if (tag && el.tagName.toLowerCase() !== tag) return false;

    if (rest.includes(".")) {
      const classes = rest.match(/\.([a-zA-Z][\w-]*)/g) || [];
      for (const c of classes) {
        if (!el.classList.contains(c.slice(1))) return false;
      }
    }
    if (rest.includes("#")) {
      const idm = /#([a-zA-Z][\w-]*)/.exec(rest);
      if (idm && el.getAttribute("id") !== idm[1]) return false;
    }
    const attrRe = /\[([^\]=\s]+)(?:=\"([^\"]*)\")?\]/g;
    let am;
    while ((am = attrRe.exec(rest))) {
      const have = el.getAttribute(am[1]);
      if (am[2] != null) {
        if (have !== am[2]) return false;
      } else if (have == null) {
        return false;
      }
    }
    // bare tag already checked; bare .class without tag
    if (!tag && rest.startsWith(".")) {
      const classes = rest.match(/\.([a-zA-Z][\w-]*)/g) || [];
      for (const c of classes) {
        if (!el.classList.contains(c.slice(1))) return false;
      }
    }
    return true;
  }

  function parseInto(parent, html) {
    const re =
      /<([a-zA-Z][\w-]*)((?:\s[^>]*)?)(?:\/>|>([\s\S]*?)<\/\1>)/g;
    // Simpler sequential open-tag scan for our controlled HTML
    let i = 0;
    const s = String(html);
    while (i < s.length) {
      if (s[i] !== "<") {
        i += 1;
        continue;
      }
      if (s.startsWith("</", i)) {
        const end = s.indexOf(">", i);
        i = end < 0 ? s.length : end + 1;
        continue;
      }
      const gt = s.indexOf(">", i);
      if (gt < 0) break;
      const open = s.slice(i + 1, gt);
      const selfClosing = open.endsWith("/") || /^input\b|^br\b|^hr\b|^img\b|^meta\b|^path\b|^rect\b|^circle\b/i.test(open);
      const tagName = open.replace(/\/$/, "").split(/\s+/)[0];
      const el = new StubEl(tagName);
      const attrSrc = open.slice(tagName.length);
      const attrRe = /([:a-zA-Z_!][\w:.-]*)(?:="([^"]*)")?/g;
      let m;
      while ((m = attrRe.exec(attrSrc))) {
        el.setAttribute(m[1], m[2] != null ? decodeEntities(m[2]) : "");
      }
      const cls = el.getAttribute("class");
      if (cls) {
        for (const c of cls.split(/\s+/)) if (c) el.classList._set.add(c);
      }
      el.parentNode = parent;
      parent.children.push(el);

      if (selfClosing) {
        i = gt + 1;
        continue;
      }
      // find matching close
      const closeTag = "</" + tagName + ">";
      let depth = 1;
      let j = gt + 1;
      while (j < s.length && depth > 0) {
        const nextOpen = s.indexOf("<" + tagName, j);
        const nextClose = s.indexOf(closeTag, j);
        if (nextClose < 0) {
          j = s.length;
          break;
        }
        // check if nextOpen is really this tag (followed by space or >)
        if (nextOpen >= 0 && nextOpen < nextClose) {
          const after = s[nextOpen + tagName.length + 1];
          if (after === ">" || after === " " || after === "/" || after === "\n") {
            depth += 1;
            j = nextOpen + 1;
            continue;
          }
        }
        depth -= 1;
        if (depth === 0) {
          const inner = s.slice(gt + 1, nextClose);
          if (tagName.toLowerCase() === "textarea") {
            el.value = decodeEntities(inner);
            el._text = el.value;
          } else {
            parseInto(el, inner);
            if (!el.children.length) el._text = decodeEntities(inner.replace(/<[^>]+>/g, ""));
          }
          j = nextClose + closeTag.length;
          break;
        }
        j = nextClose + 1;
      }
      i = j;
    }
  }

  const documentElement = new StubEl("html");
  const body = new StubEl("body");
  body.parentNode = documentElement;
  documentElement.children.push(body);

  const document = {
    getElementById(id) {
      return byId.get(String(id)) || null;
    },
    querySelectorAll(sel) {
      return body.querySelectorAll(sel);
    },
    querySelector(sel) {
      return body.querySelector(sel);
    },
    createElement(tag) {
      return new StubEl(tag);
    },
    body,
    _byId: byId,
    _mount(id) {
      const el = new StubEl("div");
      el.setAttribute("id", id);
      el.parentNode = body;
      body.children.push(el);
      return el;
    },
  };

  return { document, StubEl };
}

describe("board reply draft per ticket", () => {
  let paintBoard;
  let suggestedReplyForCard;

  before(async () => {
    const { document } = createStubDom();
    global.document = document;
    global.window = global.window || {};
    document._mount("board-root");

    const boardMod = await import(
      pathToFileURL(path.join(__dirname, "../public/js/board.js")).href +
        "?draft=" +
        Date.now()
    );
    paintBoard = boardMod.paintBoard;

    const tpl = await import(
      pathToFileURL(path.join(__dirname, "../public/js/reply-templates.js")).href
    );
    suggestedReplyForCard = tpl.suggestedReplyForCard;
  });

  it("keeps drafts per ticket across A→B→A card switches", () => {
    const cardA = {
      id: "card-a",
      origin: "live",
      channel: "whatsapp",
      status: "new",
      column: "new",
      title: "Ticket A",
      contact: { name: "Alice" },
      last_message: { text: "I need a board rental", direction: "incoming" },
      thread: [
        { direction: "incoming", text: "I need a board rental" },
      ],
    };
    const cardB = {
      id: "card-b",
      origin: "live",
      channel: "email",
      status: "new",
      column: "new",
      title: "Ticket B",
      contact: { name: "Bob" },
      last_message: { text: "Looking for a lesson", direction: "incoming" },
      thread: [
        { direction: "incoming", text: "Looking for a lesson" },
      ],
    };
    const board = {
      columns: [
        { id: "new", label: "New" },
        { id: "owned", label: "Owned" },
      ],
      cards: [cardA, cardB],
    };

    paintBoard(board);

    // Select A
    const elA = document.querySelectorAll('article.card[data-id="card-a"]')[0];
    assert.ok(elA, "card A present");
    elA.click();

    let ta = document.getElementById("reply-text");
    assert.ok(ta, "reply textarea after selecting A");
    const suggestedA = suggestedReplyForCard(cardA);
    assert.ok(ta.value.includes("Alice") || ta.value.length > 0);
    assert.equal(ta.value, suggestedA);

    ta.value = "DRAFT-FOR-A";

    // Select B
    const elB = document.querySelectorAll('article.card[data-id="card-b"]')[0];
    assert.ok(elB, "card B present");
    elB.click();

    ta = document.getElementById("reply-text");
    assert.ok(ta, "reply textarea after selecting B");
    assert.equal(
      ta.value.includes("DRAFT-FOR-A"),
      false,
      "B must not show A's draft"
    );
    const suggestedB = suggestedReplyForCard(cardB);
    assert.equal(ta.value, suggestedB);

    // Back to A — draft restored
    const elA2 = document.querySelectorAll('article.card[data-id="card-a"]')[0];
    elA2.click();
    ta = document.getElementById("reply-text");
    assert.equal(ta.value, "DRAFT-FOR-A");

    // Same-card paintBoard refresh keeps the current draft
    ta.value = "DRAFT-FOR-A-EDITED";
    paintBoard(board);
    ta = document.getElementById("reply-text");
    assert.equal(ta.value, "DRAFT-FOR-A-EDITED");
  });
});

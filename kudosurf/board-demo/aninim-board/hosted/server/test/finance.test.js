/* The finance board is a view over private/data/finance.json. These checks lock
   the account table to the two current sources (firm web/reports and Shay 31.08.26), and lock the renderer to
   reading them instead of carrying its own. */

"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { describe, it } = require("node:test");

const dataPath = path.join(__dirname, "..", "private", "data", "finance.json");
const jsPath = path.join(__dirname, "..", "private", "finance.js");
const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
const renderer = fs.readFileSync(jsPath, "utf8");

const table = data.account_table;
const rows = table.groups.flatMap((g) => g.rows.map((r) => ({ ...r, group: g.key })));
const row = (number) => rows.find((r) => r.account === number);
const sum = (list) => list.reduce((t, r) => t + (r.value_ils || 0), 0);

describe("one source of truth", () => {
  it("drops the old book, returns and switch list", () => {
    assert.equal(data.generated, "2026-10-26");
    for (const gone of ["oren_book", "returns_2026", "switch_list", "accounts", "family_book", "rule"]) {
      assert.equal(data[gone], undefined, gone);
    }
    assert.equal(table.book, undefined);
  });

  it("uses only firm web/report values and Shay 31.08.26, nothing older", () => {
    const raw = JSON.stringify(data);
    for (const stale of ["2025-12-31", "Last known", "last known ₪", "83600", "83,600", "estimated"]) {
      assert.equal(raw.includes(stale), false, stale);
    }
    for (const r of rows) {
      assert.ok(r.value_src === "web" || r.value_src === "shay", r.account);
      if (r.value_src === "shay") assert.equal(r.value_date, "2026-08-31", r.account);
      else assert.ok(["2026-08-31", "2026-09-24"].includes(r.value_date), r.account);
      if (r.alt) {
        assert.notEqual(r.alt.src, r.value_src, r.account);
        assert.ok(r.alt.date <= r.value_date, r.account + " shows the newer value");
        assert.notEqual(r.alt.value_ils, r.value_ils, r.account);
      }
    }
  });

  it("takes the newer source per account", () => {
    assert.deepEqual([row("3342212085").value_src, row("3342212085").value_ils], ["web", 241824]);
    assert.deepEqual(row("3342212085").alt, { src: "shay", date: "2026-08-31", value_ils: 240097 });
    assert.deepEqual([row("602 (מקיפה)").value_src, row("602 (מקיפה)").value_ils, row("602 (מקיפה)").alt.value_ils], ["shay", 1042480, 1012737]);
    assert.deepEqual([row("173702513").value_src, row("173702513").value_ils], ["shay", 85349]);
    assert.equal(row("72661010").shay_same, true);
    assert.equal(row("10712041").value_via, "Analyst report");
  });

  it("totals add up from the shown values, with Shay page 1 beside them", () => {
    assert.equal(sum(rows), 4064353);
    assert.equal(sum(rows.filter((r) => r.owner === "O")), 2478298);
    assert.equal(sum(rows.filter((r) => r.owner === "S")), 1586055);
    assert.equal(table.shay_page1_ils, 4261916);
    // Shay page 1 = his rows (Phoenix at his 31.08 figure) + Blender + Tarya.
    const alternative = data.closed_accounts
      .filter((r) => r.house === "Blender" || r.house === "Tarya")
      .reduce((t, r) => t + r.value_ils, 0);
    assert.equal(alternative, 23583);
    // Harel 167262141 (₪89,472) and 173702667 (₪86,235) were in Shay's 31.08 page 1 and withdrawn in October.
    const withdrawnSinceShay = 89472 + 86235;
    assert.equal(sum(rows) - row("3342212085").value_ils + row("3342212085").alt.value_ils + alternative + withdrawnSinceShay, table.shay_page1_ils);
  });
});

describe("account table", () => {
  it("groups 24 accounts by product, in order", () => {
    assert.deepEqual(
      table.groups.map((g) => [g.key, g.rows.length, g.subtotal_ils]),
      [
        ["insurance", 1, 241824],
        ["gemel", 11, 1060487],
        ["hishtalmut", 8, 1168480],
        ["pension", 4, 1593562],
      ]
    );
    for (const group of table.groups) {
      assert.equal(sum(group.rows), group.subtotal_ils, group.key);
    }
    for (const r of rows) {
      assert.ok(r.owner === "O" || r.owner === "S", r.account);
      assert.ok(r.value_ils > 0, r.account);
      assert.ok(typeof r.return_pct === "number", r.account + " return");
      assert.ok(r.lifecycle === "active" || r.lifecycle === "inactive", r.account);
    }
  });

  it("marks ACTIVE only where new deposits came in", () => {
    const active = rows.filter((r) => r.lifecycle === "active").map((r) => r.account).sort();
    assert.deepEqual(active, ["167377278 / 380 / 382", "39440235 (מקיפה)", "39440236 (כללית)", "664-907-676997"].sort());
    for (const r of rows.filter((x) => x.lifecycle === "active")) assert.ok(r.deposits_ils > 0, r.account);
    assert.match(row("11193890").life_note, /stopped/);
  });

  it("carries the firm fees and Shay's 12/25–08/26 return", () => {
    assert.equal(row("73607451").mgmt_fee_pct, 0.49);
    assert.equal(row("602 (מקיפה)").deposit_fee_pct, 1);
    assert.equal(row("10761314").mgmt_fee_pct, null);
    assert.equal(row("73607451").return_pct, -0.8);
    assert.equal(row("39440236 (כללית)").return_pct, 12.02);
  });

  it("folds the switches and open actions into the status column", () => {
    assert.equal(row("10712041").status, "Move 43% under-50 (₪48,049) → מניות #814 (Oren to do)");
    assert.match(row("3342212085").status, /hold all movement/);
    assert.doesNotMatch(row("3342212085").status, /9579/);
    assert.match(row("602 (מקיפה)").status, /ריסק זמני/);
    for (const n of ["602 (מקיפה)", "606 (כללית)"]) assert.match(row(n).status, /no move to low risk/);
    assert.match(row("73607451").status, /72661005/);
    for (const n of ["664-907-676997", "173702513", "72728685", "10761314", "167377278 / 380 / 382"]) {
      assert.equal(row(n).status, "Keep as is");
    }
  });

  it("keeps closed and non-savings lines out of the table", () => {
    for (const gone of ["Blender", "Tarya", "Altshuler", "IBI Pillar", "Migdalor"]) {
      assert.equal(rows.some((r) => r.house === gone), false, gone);
    }
    assert.equal(data.closed_accounts.length, 12);
    for (const n of ["167262141", "173702667"]) {
      assert.equal(row(n), undefined, n);
      assert.equal(data.closed_accounts.find((r) => r.account === n).lifecycle, "withdrawn", n);
    }
    assert.match(data.closed_accounts.find((r) => r.account === "167262141").note, /^Withdrawn 26\.10 \(trip\)/);
    assert.match(data.closed_accounts.find((r) => r.account === "173702667").note, /^Withdrawn 11\.10 \(to Meitav\)/);
    for (const r of data.closed_accounts) {
      if (r.value_ils === null) assert.equal(r.value_src, null, r.house);
      else assert.ok(r.value_src === "web" || r.value_src === "shay", r.house);
    }
  });

  it("has the current open items only", () => {
    assert.equal(data.open_items.length, 4);
    assert.ok(!data.open_items.some((item) => /Shay reply/.test(item)));
    assert.match(data.open_items[0], /ריסק זמני/);
    assert.match(data.open_items[1], /161/);
    assert.match(data.open_items[2], /withdrawn 26\.10/);
  });
});

describe("Shay's report", () => {
  const privateDir = path.join(__dirname, "..", "private");
  it("ships all 8 pages and the PDF behind the gate", () => {
    assert.equal(data.shay_report.pages.length, 8);
    for (const page of data.shay_report.pages) {
      assert.ok(fs.existsSync(path.join(privateDir, page)), page);
    }
    assert.ok(fs.existsSync(path.join(privateDir, data.shay_report.pdf)));
    assert.match(data.shay_report.note, /4,261,916/);
  });
});

describe("firm comparison", () => {
  it("marks houses where the table holds a positive balance for Oren", () => {
    assert.equal(data.firm_comparison.rows.length, 14);
    const holds = (house) => rows.some((r) => r.owner === "O" && r.house === house && r.value_ils > 0);
    for (const r of data.firm_comparison.rows) {
      assert.equal(r.track, "מניות");
      assert.equal(r.oren_holds, holds(r.house), r.house);
    }
  });
});

describe("finance renderer", () => {
  const { pdfDownload } = require(jsPath);

  it("links the Shay PDF and renders open-redirect relatives as text", () => {
    const good = pdfDownload("./docs/shay-rikuz-2026-08-31.pdf");
    assert.match(good, /<a\b[^>]*href="\.\/docs\/shay-rikuz-2026-08-31\.pdf"/);
    const probes = ["/\\evil.com", "/\t/evil.com", "/\n/evil.com", "//evil.com"];
    for (const probe of probes) {
      const html = pdfDownload(probe);
      assert.equal(html.includes("<a"), false, JSON.stringify(probe));
      assert.equal(html.includes("href="), false, JSON.stringify(probe));
      assert.match(html, /class="shay-dl"/);
    }
  });

  it("does not hardcode figures or track ids", () => {
    assert.doesNotMatch(renderer, /\b\d{5,}\b/);
    for (const token of ["3474682", "8522", "13914", "9579"]) {
      assert.equal(renderer.includes(token), false, token);
    }
  });

  it("drops the duplicate cards", () => {
    for (const gone of ["accountsCard", "switchesSection", "performanceSection", "fin-accounts", "fin-switches", "familySection"]) {
      assert.equal(renderer.includes(gone), false, gone);
    }
    assert.match(renderer, /Status \/ changes \/ comments/);
    assert.match(renderer, /fin-closed/);
    assert.match(renderer, /fin-shay/);
  });
});

describe("track menu", () => {
  const menu = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "private", "data", "track-menu.json"), "utf8"));

  function group(house, product) {
    return menu.groups.find((item) => item.house === house && item.product === product);
  }

  function track(house, product, id) {
    return group(house, product).tracks.find((item) => item.track_id === id);
  }

  function keys(row) {
    return (row.marks || []).map((mark) => mark.key);
  }

  it("keeps every CMA track, sorted by actual equity within each house and product", () => {
    assert.equal(menu.as_of, "2026-08");
    assert.equal(menu.groups.length, 11);
    const count = menu.groups.reduce((total, item) => total + item.tracks.length, 0);
    assert.equal(count, 138);
    for (const item of menu.groups) {
      let previous = Infinity;
      for (const row of item.tracks) {
        const equity = row.equity_pct == null ? null : Number(row.equity_pct.replace("%", ""));
        if (equity == null) {
          assert.equal(previous, null);
        } else if (previous != null) {
          assert.ok(equity <= previous, item.house + " " + row.track_id);
        }
        previous = equity;
      }
    }
  });

  it("marks the managed-stocks tracks and the More pension low-risk options", () => {
    assert.deepEqual(keys(track("Harel", "Gemel le-hashkaa", "8522")), ["recommended"]);
    assert.deepEqual(keys(track("Analyst", "Gemel (tagmulim & pitzuim)", "814")).sort(), ["current", "recommended"]);
    assert.deepEqual(keys(track("Analyst", "Hishtalmut", "963")).sort(), ["current", "recommended"]);
    assert.deepEqual(keys(track("Yelin Lapidot", "Hishtalmut", "8563")).sort(), ["current", "recommended"]);
    assert.deepEqual(keys(track("Yelin Lapidot", "Gemel le-hashkaa", "11394")).sort(), ["current", "recommended"]);
    assert.deepEqual(keys(track("Menora Mivtachim", "Hishtalmut", "1256")).sort(), ["current", "recommended"]);
    assert.deepEqual(keys(track("Phoenix", "Life insurance w/ savings – policies issued 2004+ (Bituach-Net)", "9579")), ["recommended"]);
    for (const id of ["13914", "13913", "15264"]) {
      assert.deepEqual(keys(track("More", "Pension – comprehensive (makifa)", id)), ["rule"]);
    }
    for (const id of ["13926", "13923", "15271"]) {
      assert.deepEqual(keys(track("More", "Pension – general (klalit)", id)), ["rule"]);
    }
    assert.deepEqual(keys(track("More", "Pension – comprehensive (makifa)", "15265")), []);
    assert.deepEqual(keys(track("More", "Pension – general (klalit)", "15272")), []);
  });

  it("highlights the account book's current track only where the fund is identified", () => {
    const harelSp = track("Harel", "Gemel le-hashkaa", "13414");
    assert.deepEqual(keys(harelSp), []);
    assert.equal(harelSp.accounts.length, 0);
    assert.equal(harelSp.m12, "7.68%");
    assert.equal(harelSp.fee, "0.56%");
    const yelinNew = track("Yelin Lapidot", "Hishtalmut", "15714");
    assert.equal(yelinNew.m12, null);
    assert.equal(yelinNew.fee, null);
    const phoenix = group("Phoenix", "Life insurance w/ savings – policies issued 2004+ (Bituach-Net)");
    assert.equal(phoenix.tracks.some((row) => keys(row).includes("current")), false);
    assert.match(phoenix.held_note, /20%/);
    assert.equal(track("More", "Pension – comprehensive (makifa)", "13914").y5, null);
    assert.equal(track("More", "Pension – comprehensive (makifa)", "13914").fee, "0.19% / 1.05%");
  });
});

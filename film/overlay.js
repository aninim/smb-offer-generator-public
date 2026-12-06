(() => {
  if (window.__film) return;
  const cam = document.createElement('div');
  cam.id = 'cam';
  while (document.body.firstChild) cam.appendChild(document.body.firstChild);
  document.body.appendChild(cam);
  const css = document.createElement('style');
  css.textContent = `
  html,body{overflow:hidden!important;width:1920px;height:1080px;margin:0}
  #cam{position:absolute;left:0;top:0;width:1920px;transform-origin:0 0;will-change:transform}
  #ov{position:fixed;inset:0;pointer-events:none;z-index:2147483000;font-family:Inter,'Helvetica Neue',Arial,sans-serif}
  #ov .spot{position:absolute;border-radius:18px;border:6px solid #e8933a;display:none}
  #ov .ring{position:absolute;border-radius:16px;border:6px solid #e8933a;display:none}
  #ov #cur{position:absolute;width:44px;height:44px;display:none;filter:drop-shadow(0 3px 6px rgba(0,0,0,.45))}
  #ov #rip{position:absolute;border-radius:50%;border:5px solid #fff;display:none}
  #ov #chip{position:absolute;left:48px;top:40px;display:none;align-items:center;gap:14px;padding:12px 24px 12px 18px;border-radius:999px;color:#fff;font-size:30px;font-weight:600;box-shadow:0 6px 24px rgba(0,0,0,.35)}
  #ov #chip i{display:inline-block;width:14px;height:14px;border-radius:50%;background:#fff}
  #ov #chip small{font-size:24px;font-weight:500;opacity:.9;padding:4px 14px;border-radius:999px;background:rgba(0,0,0,.22)}
  #ov #leg{position:absolute;right:40px;top:32px;background:rgba(22,26,20,.88);border-radius:16px;padding:14px 18px;display:none;flex-direction:column;gap:8px;box-shadow:0 6px 24px rgba(0,0,0,.35)}
  #ov #leg .r{display:flex;align-items:center;gap:10px;color:#fff;font-size:20px;font-weight:600}
  #ov #leg .r b{width:120px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #ov #leg .p{width:92px;text-align:center;font-size:16px;font-weight:600;padding:4px 0;border-radius:999px;color:rgba(255,255,255,.35);background:rgba(255,255,255,.06)}
  #ov #cap{position:absolute;left:48px;bottom:44px;display:none;align-items:stretch;border-radius:14px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.4);max-width:1820px}
  #ov #cap .t{padding:18px 26px;color:#fff;font-size:36px;font-weight:700;white-space:nowrap}
  #ov #cap .s{padding:18px 28px;background:rgba(18,22,16,.92);color:#fff;font-size:34px;font-weight:500;white-space:nowrap}
  #ov .pill{position:absolute;padding:14px 26px;border-radius:999px;color:#fff;font-size:34px;font-weight:700;white-space:nowrap;box-shadow:0 8px 26px rgba(0,0,0,.4)}
  #ov .big{position:absolute;padding:22px 40px;border-radius:18px;background:#fff;color:#2c3a1f;font-family:Georgia,serif;font-size:60px;box-shadow:0 10px 40px rgba(0,0,0,.45);border:4px solid #8caa50}
  #ov #fade{position:absolute;inset:0;background:#0d120b;opacity:0}
  `;
  document.head.appendChild(css);
  const ov = document.createElement('div');
  ov.id = 'ov';
  ov.innerHTML = `<div class="spot" id="spot"></div><div id="rings"></div><div id="pills"></div>
  <div id="chip"><i></i><span></span><small></small></div>
  <div id="leg"></div>
  <div id="cap"><div class="t"></div><div class="s"></div></div>
  <div id="rip"></div>
  <svg id="cur" viewBox="0 0 24 24"><path d="M4 2 L4 19 L8.5 15 L11.5 22 L14.5 20.7 L11.6 14 L18 14 Z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>
  <div id="fade"></div>`;
  document.body.appendChild(ov);
  let T = {tx: 0, ty: 0, s: 1};
  function find(sel) {
    if (!sel) return null;
    const i = sel.indexOf('::');
    if (i < 0) return document.querySelector(sel);
    const base = sel.slice(0, i), txt = sel.slice(i + 2);
    return [...document.querySelectorAll(base)].find(e => e.textContent.toLowerCase().indexOf(txt.toLowerCase()) >= 0) || null;
  }
  function lay(sel) {
    const e = find(sel); if (!e) return null;
    const r = e.getBoundingClientRect();
    return {x: (r.left - T.tx) / T.s, y: (r.top - T.ty) / T.s, w: r.width / T.s, h: r.height / T.s};
  }
  const STAGES = ['New', 'Replied', 'Follow-up', 'Sale'];
  function apply(st) {
    const c = st.cam;
    T = {tx: 960 - c.cx * c.s, ty: 540 - c.cy * c.s, s: c.s};
    cam.style.transform = `translate(${T.tx}px,${T.ty}px) scale(${T.s})`;
    const spot = document.getElementById('spot');
    if (st.spot && find(st.spot.sel)) {
      const r = find(st.spot.sel).getBoundingClientRect(), p = 10;
      spot.style.display = 'block';
      spot.style.left = (r.left - p) + 'px'; spot.style.top = (r.top - p) + 'px';
      spot.style.width = (r.width + 2 * p) + 'px'; spot.style.height = (r.height + 2 * p) + 'px';
      spot.style.borderColor = st.spot.color;
      spot.style.boxShadow = `0 0 0 4000px ${st.spot.dim}, 0 0 40px ${st.spot.color}`;
    } else spot.style.display = 'none';
    const rings = document.getElementById('rings');
    rings.innerHTML = '';
    (st.rings || []).forEach(g => {
      const e = find(g.sel); if (!e) return;
      const r = e.getBoundingClientRect(), d = document.createElement('div');
      d.className = 'ring'; d.style.display = 'block'; d.style.borderColor = g.color;
      d.style.left = (r.left - 8) + 'px'; d.style.top = (r.top - 8) + 'px';
      d.style.width = (r.width + 16) + 'px'; d.style.height = (r.height + 16) + 'px';
      d.style.opacity = g.o == null ? 1 : g.o;
      d.style.boxShadow = `0 0 30px ${g.color}`;
      if (g.label) d.innerHTML = `<span style="position:absolute;left:-6px;top:-54px;background:${g.color};color:#fff;font-size:28px;font-weight:700;padding:6px 16px;border-radius:999px;white-space:nowrap">${g.label}</span>`;
      rings.appendChild(d);
    });
    const cur = document.getElementById('cur');
    if (st.cur) {
      cur.style.display = 'block';
      const x = st.cur.x * T.s + T.tx, y = st.cur.y * T.s + T.ty;
      cur.style.left = (x - 8) + 'px'; cur.style.top = (y - 4) + 'px';
      const rip = document.getElementById('rip');
      if (st.cur.rip != null) {
        const k = st.cur.rip, R = 18 + 46 * k;
        rip.style.display = 'block'; rip.style.opacity = String(1 - k);
        rip.style.left = (x - R) + 'px'; rip.style.top = (y - R) + 'px';
        rip.style.width = 2 * R + 'px'; rip.style.height = 2 * R + 'px';
        rip.style.borderColor = st.cur.ripc || '#fff';
        rip.style.background = `rgba(255,255,255,${0.25 * (1 - k)})`;
      } else rip.style.display = 'none';
    } else { cur.style.display = 'none'; document.getElementById('rip').style.display = 'none'; }
    const chip = document.getElementById('chip');
    if (st.chip) {
      chip.style.display = 'flex'; chip.style.background = st.chip.color;
      chip.querySelector('span').textContent = st.chip.text;
      const sm = chip.querySelector('small'); sm.textContent = st.chip.sub || ''; sm.style.display = st.chip.sub ? '' : 'none';
    } else chip.style.display = 'none';
    const leg = document.getElementById('leg');
    if (st.leg) {
      leg.style.display = 'flex';
      const LD = st.legDef || [];
      leg.innerHTML = LD.map(([n, pc], i) => `<div class="r"><span style="width:14px;height:14px;border-radius:4px;background:${pc}"></span><b>${n}</b>` +
        STAGES.map((s, j) => `<span class="p" style="${st.leg[i] > j ? (j === 3 ? 'background:#4caf50;color:#fff' : `background:${pc};color:#fff`) : ''}">${s}${j === 3 && st.leg[i] > 3 ? ' ✓' : ''}</span>`).join('') + '</div>').join('');
    } else leg.style.display = 'none';
    const cap = document.getElementById('cap');
    if (st.cap) {
      cap.style.display = 'flex';
      const t = cap.querySelector('.t'); t.textContent = st.cap.t; t.style.background = st.cap.color;
      cap.querySelector('.s').textContent = st.cap.s || ''; cap.querySelector('.s').style.display = st.cap.s ? '' : 'none';
    } else cap.style.display = 'none';
    const pills = document.getElementById('pills');
    pills.innerHTML = (st.pills || []).map(p => {
      let x = p.x, y = p.y;
      let pos = '';
      if (p.sel) { const e = find(p.sel); if (e) { const r = e.getBoundingClientRect(); y = r.top + r.height / 2 - 34 + (p.dy || 0); if (p.side === 'left') pos = `right:${1920 - r.left + (p.dx || 28)}px;`; else x = r.right + (p.dx || 24); } }
      return `<div class="${p.big ? 'big' : 'pill'}" style="${pos || 'left:' + x + 'px;'}top:${y}px;opacity:${p.o == null ? 1 : p.o};${p.big ? '' : 'background:' + p.color}">${p.text}</div>`;
    }).join('');
    document.getElementById('fade').style.opacity = String(st.fade || 0);
  }
  function click(sel) { const e = find(sel); if (e) e.click(); return !!e; }
  function setText(sel, v) { const e = find(sel); if (!e) return false; e.value = v; e.dispatchEvent(new Event('input', {bubbles: true})); return true; }
  window.__film = {apply, lay, click, setText, find: s => !!find(s)};
})();

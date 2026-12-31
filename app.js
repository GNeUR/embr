// Embr - pellet bag tracker
// Copyright (C) 2026 GNeUR
// SPDX-License-Identifier: GPL-3.0-or-later
// This program comes with ABSOLUTELY NO WARRANTY. See the LICENSE file.
'use strict';
{
const VERSION = '0.6.2'; // same number in sw.js and CHANGELOG.md
const KEY = 'embr.v1';
const DAY = 86400000;
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const parse = s => { const [a, b] = s.split('T'); const [y, m, d] = a.split('-').map(Number); const [h, mi] = (b || '00:00').split(':').map(Number); return new Date(y, m - 1, d, h, mi); };
const sod = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fDay = d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const fShort = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const fTime = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'HUF', 'RON', 'CAD', 'AUD', 'JPY'];
const money = (n, perKg) => { const cur = (typeof S !== 'undefined' && S.settings.currency) || 'EUR'; try { return new Intl.NumberFormat('en-US', perKg ? { style: 'currency', currency: cur, minimumFractionDigits: 3, maximumFractionDigits: 3 } : { style: 'currency', currency: cur }).format(n); } catch (e) { return (perKg ? n.toFixed(3) : n.toFixed(2)) + ' ' + cur; } };
const eur = n => money(n);
const sym = () => { try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: S.settings.currency || 'EUR' }).formatToParts(0).find(x => x.type === 'currency').value; } catch (e) { return S.settings.currency; } };
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : NaN; };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const I = {
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  box: '<path d="M4 12h16v8H4zM9 16h6"/><path d="M12 2v7M9 6l3 3 3-3"/>',
  home: '<path d="M3 11 12 4l9 7v9H3z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M15 18 9 12l6-6"/>', next: '<path d="m9 18 6-6-6-6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  warn: '<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>'
};
const ic = (k, s = 20) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;

/* ---------- data ---------- */
const fresh = () => ({ v: 1, settings: { theme: 'auto', kg: 15, ss: { m: 10, d: 15 }, se: { m: 4, d: 15 }, lowMode: 'bags', lowBags: 10, lowDays: 14, currency: 'EUR', notify: false, reminder: true, lastBackup: null }, purchases: [], opened: [] });
const valid = o => o && typeof o === 'object' && Array.isArray(o.purchases) && Array.isArray(o.opened);
// Everything read from storage or from a backup goes through here. Each field is checked,
// so a damaged or tampered file can neither break the app nor put code in the page.
const isNum = (v, min, max = 1e7) => typeof v === 'number' && isFinite(v) && v >= min && v <= max;
const okDate = s => {
  const m = typeof s === 'string' && /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)$/.exec(s);
  if (!m) return false;
  const [y, mo, d, h, mi] = m.slice(1).map(Number), x = new Date(y, mo - 1, d);
  return y >= 1900 && x.getMonth() === mo - 1 && x.getDate() === d && h < 24 && mi < 60;
};
const text = v => typeof v === 'string' ? v.slice(0, 2000) : '';
const WOODS = ['Fir', 'Beech', 'Mixed', 'Other'];
function norm(o) {
  const base = fresh().settings, f = o.settings && typeof o.settings === 'object' ? o.settings : {};
  const pick = (k, ok) => ok(f[k]) ? f[k] : base[k];
  const bool = v => typeof v === 'boolean', count = v => Number.isInteger(v) && isNum(v, 0);
  const day = v => v && Number.isInteger(v.m) && isNum(v.m, 1, 12) && Number.isInteger(v.d) && isNum(v.d, 1, 31);
  const st = {
    theme: pick('theme', v => ['dark', 'light', 'auto'].includes(v)), kg: pick('kg', v => isNum(v, 0.001)),
    ss: pick('ss', day), se: pick('se', day),
    lowMode: pick('lowMode', v => ['bags', 'days'].includes(v)), lowBags: pick('lowBags', count), lowDays: pick('lowDays', count),
    currency: pick('currency', v => CURRENCIES.includes(v)), notify: pick('notify', bool), reminder: pick('reminder', bool),
    lastBackup: pick('lastBackup', v => isNum(v, 0, 8e15))
  };
  st.ss = { m: st.ss.m, d: st.ss.d }; st.se = { m: st.se.m, d: st.se.d };
  // Migrate the old single threshold (app 0.1-0.3) into the field of the mode it was set for.
  if (count(f.lowVal) && f.lowBags == null && f.lowDays == null) { if (st.lowMode === 'days') st.lowDays = f.lowVal; else st.lowBags = f.lowVal; }
  const seen = new Set();
  const id = v => { const x = typeof v === 'string' && /^[\w-]{1,40}$/.test(v) && !seen.has(v) ? v : uid(); seen.add(x); return x; };
  const purchases = o.purchases.filter(p => p && okDate(p.date) && Number.isInteger(p.qty) && isNum(p.qty, 1) && isNum(p.kg, 0.001) && isNum(p.price, 0) && (p.delivery == null || isNum(p.delivery, 0)))
    .map(p => ({ id: id(p.id), date: p.date, qty: p.qty, kg: p.kg, mode: p.mode === 'total' ? 'total' : 'perBag', price: p.price, delivery: p.delivery || 0, kind: p.kind === 'pallet' ? 'pallet' : 'bags', wood: WOODS.includes(p.wood) ? p.wood : null, supplier: text(p.supplier), notes: text(p.notes) }));
  const opened = o.opened.filter(x => x && okDate(x.date)).map(x => ({ id: id(x.id), date: x.date }));
  return { v: 1, settings: st, purchases, opened };
}
const lost = (o, n) => o.purchases.length + o.opened.length - n.purchases.length - n.opened.length;
const lowV = st => st.lowMode === 'bags' ? st.lowBags : st.lowDays;
function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { return null; }
  if (!raw) return null;
  let o = null; try { o = JSON.parse(raw); } catch (e) { }
  const n = valid(o) ? norm(o) : null;
  // Entries that cannot be read are left out, but the original is kept aside, never thrown away.
  if (!n || lost(o, n)) { try { if (!localStorage.getItem(KEY + '.damaged')) localStorage.setItem(KEY + '.damaged', raw); } catch (e) { } }
  return n;
}
let S = load() || fresh();
let saveFailed = false;
// Returns false when the browser refuses to store the data. The screen then goes back to what is really saved.
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {
    S = load() || fresh(); saveFailed = true;
    queueMicrotask(() => { if (saveFailed) toast(); });
    return false;
  }
  notifyCheck(); return true;
}

const pTotal = p => (p.mode === 'total' ? p.price : p.price * p.qty) + (p.delivery || 0);
const byDate = (a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0;

function compute() {
  const ps = [...S.purchases].sort(byDate);
  const layers = ps.map(p => ({ left: p.qty, unit: pTotal(p) / p.qty, kg: p.kg }));
  const cost = {}, kgOf = {};
  let li = 0;
  for (const o of [...S.opened].sort(byDate)) {
    while (li < layers.length && layers[li].left <= 0) li++;
    if (li < layers.length) { layers[li].left--; cost[o.id] = layers[li].unit; kgOf[o.id] = layers[li].kg; } else { cost[o.id] = null; kgOf[o.id] = S.settings.kg; }
  }
  const bought = ps.reduce((s, p) => s + p.qty, 0);
  const stock = bought - S.opened.length;
  const value = layers.reduce((s, l) => s + Math.max(0, l.left) * l.unit, 0);
  const kg = layers.reduce((s, l) => s + Math.max(0, l.left) * l.kg, 0);
  let peak = stock;
  if (ps.length) {
    const last = ps[ps.length - 1].date;
    const b = ps.filter(p => p.date <= last).reduce((s, p) => s + p.qty, 0);
    peak = Math.max(stock, b - S.opened.filter(o => o.date < last).length);
  }
  return { stock, value, kg, cost, kgOf, peak };
}

function rate() {
  if (!S.opened.length) return null;
  const today = sod(new Date());
  const first = sod(parse([...S.opened].sort(byDate)[0].date));
  const span = Math.min(14, Math.max(1, Math.round((today - first) / DAY) + 1));
  const from = addD(today, -(span - 1));
  const n = S.opened.filter(o => parse(o.date) >= from).length;
  return n ? n / span : null;
}

function forecast(c) {
  const r = rate(), st = S.settings;
  const daysLeft = r && c.stock > 0 ? Math.floor(c.stock / r) : null;
  const runout = daysLeft != null ? addD(new Date(), daysLeft) : null;
  let low = false, alertDate = null;
  if (st.lowMode === 'bags') {
    low = c.stock <= lowV(st);
    if (r && c.stock > lowV(st)) alertDate = addD(new Date(), Math.floor((c.stock - lowV(st)) / r));
  } else {
    low = daysLeft != null ? daysLeft <= lowV(st) : c.stock <= 0;
    if (daysLeft != null && daysLeft > lowV(st)) alertDate = addD(new Date(), daysLeft - lowV(st));
  }
  return { r, daysLeft, runout, low, alertDate };
}

/* ---------- periods ---------- */
function season(off) {
  const t = sod(new Date()), y = t.getFullYear(), { ss, se } = S.settings;
  const cross = ss.m > se.m || (ss.m === se.m && ss.d > se.d);
  let sy;
  if (cross) sy = t >= new Date(y, ss.m - 1, ss.d) ? y : y - 1;
  else sy = t >= new Date(y, ss.m - 1, ss.d) ? y : y - 1;
  sy += off;
  const start = new Date(sy, ss.m - 1, ss.d);
  const end = addD(new Date(cross ? sy + 1 : sy, se.m - 1, se.d), 1);
  return { start, end, label: `Season ${sy}${cross ? '/' + String(sy + 1).slice(2) : ''} · ${MONTHS[ss.m - 1]} ${ss.d} – ${MONTHS[se.m - 1]} ${se.d}` };
}
function range(p, off) {
  const t = sod(new Date());
  if (p === 'Week') { const mon = addD(t, -((t.getDay() + 6) % 7) + off * 7); const e = addD(mon, 7); return { start: mon, end: e, label: `${fShort(mon)} – ${fShort(addD(e, -1))}, ${addD(e, -1).getFullYear()}` }; }
  if (p === 'Month') { const s = new Date(t.getFullYear(), t.getMonth() + off, 1); return { start: s, end: new Date(s.getFullYear(), s.getMonth() + 1, 1), label: s.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) }; }
  if (p === 'Year') { const y = t.getFullYear() + off; return { start: new Date(y, 0, 1), end: new Date(y + 1, 0, 1), label: String(y) }; }
  if (p === 'Season') return season(off);
  const a = parse(UI.from + 'T00:00'), b = parse(UI.to + 'T00:00');
  const s = a <= b ? a : b, e = addD(a <= b ? b : a, 1);
  const len = Math.round((e - s) / DAY);
  const sh = off * len;
  const s2 = addD(s, sh), e2 = addD(e, sh);
  return { start: s2, end: e2, label: `${fShort(s2)} – ${fShort(addD(e2, -1))}, ${addD(e2, -1).getFullYear()}` };
}
function stats(rg, c) {
  const inR = d => { const x = parse(d); return x >= rg.start && x < rg.end; };
  const os = S.opened.filter(o => inR(o.date));
  const ps = S.purchases.filter(p => inR(p.date));
  const spent = os.reduce((s, o) => s + (c.cost[o.id] || 0), 0);
  const kg = Math.round(os.reduce((s, o) => s + c.kgOf[o.id], 0) * 10) / 10;
  const today = addD(sod(new Date()), 1);
  const all = [...S.opened, ...S.purchases].sort(byDate);
  const first = all.length ? sod(parse(all[0].date)) : rg.start;
  const from = rg.start > first ? rg.start : first, to = rg.end < today ? rg.end : today;
  const days = Math.max(1, Math.round((to - from) / DAY));
  return { os, bags: os.length, kg, spent, avg: os.length / days, bBags: ps.reduce((s, p) => s + p.qty, 0), bPaid: ps.reduce((s, p) => s + pTotal(p), 0) };
}
function buckets(rg, os) {
  const len = Math.round((rg.end - rg.start) / DAY);
  const out = [];
  if (len <= 10) {
    for (let d = rg.start; d < rg.end; d = addD(d, 1)) out.push({ s: d, e: addD(d, 1), l: len <= 7 ? d.toLocaleDateString('en-US', { weekday: 'narrow' }) : String(d.getDate()) });
  } else if (len <= 92) {
    for (let d = rg.start; d < rg.end; d = addD(d, 7)) out.push({ s: d, e: addD(d, 7) < rg.end ? addD(d, 7) : rg.end, l: fShort(d) });
  } else {
    for (let d = new Date(rg.start.getFullYear(), rg.start.getMonth(), 1); d < rg.end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) out.push({ s: d < rg.start ? rg.start : d, e: new Date(d.getFullYear(), d.getMonth() + 1, 1), l: MONTHS[d.getMonth()] });
  }
  for (const b of out) b.v = os.filter(o => { const x = parse(o.date); return x >= b.s && x < b.e; }).length;
  return out;
}

/* ---------- UI state ---------- */
const now0 = new Date();
const UI = { view: 'home', filter: 'All', period: 'Season', off: 0, from: dayKey(new Date(now0.getFullYear(), now0.getMonth(), 1)), to: dayKey(now0), sheet: null, form: null };
const app = document.getElementById('app'), sheetEl = document.getElementById('sheet'), toastEl = document.getElementById('toast');

function applyTheme() {
  const t = S.settings.theme;
  const dark = t === 'auto' ? !(window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) : t === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = dark ? '#1C1917' : '#F5F5F4';
}

const tabs = () => `<nav class="tabs" aria-label="Main">${[['home', 'Home', 'home'], ['history', 'History', 'list'], ['dash', 'Dashboard', 'chart'], ['settings', 'Settings', 'gear']].map(([v, l, i]) => `<button type="button" data-act="go" data-v="${v}" class="${UI.view === v ? 'on' : ''}" ${UI.view === v ? 'aria-current="page"' : ''}>${ic(i, 22)}${l}</button>`).join('')}</nav>`;

/* ---------- Home ---------- */
function vHome() {
  const c = compute(), f = forecast(c), st = S.settings;
  const wk = stats(range('Week', 0), c);
  const empty = !S.purchases.length && !S.opened.length;
  const lowTxt = st.lowMode === 'bags' ? `Low stock, ${lowV(st)} bags or fewer left` : `Low stock, about ${lowV(st)} days or less left`;
  const oldest = empty ? null : [...S.purchases, ...S.opened].sort(byDate)[0];
  const since = st.lastBackup || (oldest ? parse(oldest.date).getTime() : Date.now());
  const needBackup = st.reminder && !empty && Date.now() - since > 30 * DAY;
  return `<main>
  <div class="top"><h1 class="mark">embr<i aria-hidden="true"></i></h1><span class="muted small">${esc(fDay(new Date()))}</span></div>
  <section class="card" aria-label="Stock">
    <p class="lbl">IN STOCK</p>
    <div style="display:flex;align-items:baseline;gap:10px"><span class="big">${c.stock < 0 ? '−' + Math.abs(c.stock) : c.stock}</span><span style="font-size:18px;color:var(--ink2)">${Math.abs(c.stock) === 1 ? 'bag' : 'bags'}</span></div>
    <div class="g3">
      <div class="stat"><b>${Math.round(c.kg)} kg</b><span>weight</span></div>
      <div class="stat"><b>${eur(c.value)}</b><span>value</span></div>
      <div class="stat"><b>${f.daysLeft != null ? '~' + f.daysLeft + ' days' : '—'}</b><span>${f.runout ? 'left · ' + esc(fShort(f.runout)) : 'left'}</span></div>
    </div>
    ${c.stock < 0 ? `<div class="banner">${ic('warn', 18)}<span>More bags opened than bought. Add the missing purchase.</span></div>` : (!empty && f.low ? `<div class="banner">${ic('warn', 18)}<span>${lowTxt}</span></div>` : '')}
  </section>
  ${empty ? `<p class="muted small" style="margin:0">Start by adding your first purchase.</p>` : ''}
  ${needBackup ? `<button type="button" class="banner" data-act="go" data-v="settings" style="border:none;width:100%;cursor:pointer;text-align:left">${ic('warn', 18)}<span style="flex:1">${st.lastBackup ? 'Last backup over a month ago' : 'No backup yet'}</span><b style="color:var(--aink);font-size:14px">Back up</b></button>` : ''}
  <div class="hero"><button type="button" class="fire" data-act="open">${ic('flame', 44)}Open bag</button><div id="slot"></div></div>
  <div class="card" style="flex-direction:row;justify-content:space-between;align-items:center;font-size:14px;padding:14px 16px"><span class="muted">This week</span><span><b>${wk.bags}</b> ${wk.bags === 1 ? 'bag' : 'bags'} · <b>${wk.kg}</b> kg · <b>${eur(wk.spent)}</b></span></div>
  <button type="button" class="btn line" data-act="newp">${ic('plus', 18)}Add purchase</button>
  </main>`;
}

/* ---------- History ---------- */
function vHistory() {
  const c = compute();
  const items = [
    ...(UI.filter !== 'Opened' ? S.purchases.map(p => ({ k: 'p', d: p.date, x: p })) : []),
    ...(UI.filter !== 'Bought' ? S.opened.map(o => ({ k: 'o', d: o.date, x: o })) : [])
  ].sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0);
  const today = dayKey(new Date()), yest = dayKey(addD(new Date(), -1));
  let html = '', last = '';
  for (const it of items) {
    const d = parse(it.d), k = dayKey(d);
    if (k !== last) { last = k; html += `<div class="day">${k === today ? 'TODAY · ' : k === yest ? 'YESTERDAY · ' : ''}${esc(fDay(d).toUpperCase())}</div>`; }
    if (it.k === 'p') {
      const p = it.x, tot = pTotal(p);
      html += `<button type="button" class="entry" data-act="editp" data-id="${esc(p.id)}"><span class="badge bin">${ic('box')}</span><span class="t"><b>Bought</b><span>${fTime(d)} · ${eur(tot)} · ${eur(tot / p.qty)}/bag</span></span><span class="amt ain">+${p.qty}</span></button>`;
    } else {
      const v = c.cost[it.x.id];
      html += `<button type="button" class="entry" data-act="edito" data-id="${esc(it.x.id)}"><span class="badge bout">${ic('flame')}</span><span class="t"><b>Opened</b><span>${fTime(d)} · ${v == null ? 'cost unknown' : eur(v)}</span></span><span class="amt aout">−1</span></button>`;
    }
  }
  return `<main>
  <div class="top"><h1>History</h1><button type="button" class="pill" data-act="past">${ic('plus', 16)}Past entry</button></div>
  <div class="chips" role="group" aria-label="Filter">${['All', 'Bought', 'Opened'].map(f => `<button type="button" class="chip ${UI.filter === f ? 'on' : ''}" aria-pressed="${UI.filter === f}" data-act="filter" data-v="${f}">${f}</button>`).join('')}</div>
  ${items.length ? `<p class="muted small" style="margin:0">Tap an entry to change it or delete it.</p><div style="display:flex;flex-direction:column;gap:6px">${html}</div>` : `<div class="empty">Nothing here yet.</div>`}
  </main>`;
}

/* ---------- Dashboard ---------- */
function vDash() {
  const c = compute(), f = forecast(c), st = S.settings;
  const rg = range(UI.period, UI.off), s = stats(rg, c);
  const pr = range(UI.period, UI.off - 1), ps = stats(pr, c);
  const bs = buckets(rg, s.os), max = Math.max(1, ...bs.map(b => b.v));
  const every = Math.ceil(bs.length / 7);
  const blen = bs.length ? Math.round((bs[0].e - bs[0].s) / DAY) : 1;
  const unit = blen <= 1 ? 'per day' : blen <= 7 ? 'per week' : 'per month';
  const prices = [...S.purchases].sort(byDate).slice(-6).map(p => ({ d: parse(p.date), v: pTotal(p) / p.qty / p.kg }));
  const pmin = Math.min(...prices.map(p => p.v)), pmax = Math.max(...prices.map(p => p.v));
  const word = { Week: 'week', Month: 'month', Year: 'year', Season: 'season', Dates: 'period' }[UI.period];
  const diff = s.bags - ps.bags, pct = ps.bags ? Math.round(diff / ps.bags * 100) : null;
  const atNow = UI.off >= 0 && UI.period !== 'Dates';
  return `<main>
  <div class="top"><h1>Dashboard</h1>
  <div class="nav2"><button type="button" class="icon" aria-label="Previous ${word}" data-act="off" data-v="-1">${ic('back')}</button><button type="button" class="icon" aria-label="Next ${word}" data-act="off" data-v="1" ${atNow ? 'disabled' : ''}>${ic('next')}</button></div></div>
  <p style="margin:-8px 0 0;font-size:16px;font-weight:500;color:var(--ink2)">${esc(rg.label)}</p>
  <div class="chips five" role="group" aria-label="Period">${['Week', 'Month', 'Year', 'Season', 'Dates'].map(p => `<button type="button" class="chip ${UI.period === p ? 'on' : ''}" aria-pressed="${UI.period === p}" data-act="period" data-v="${p}">${p}</button>`).join('')}</div>
  ${UI.period === 'Dates' ? `<div class="g2"><div class="f"><label for="dfrom">From</label><input class="in" type="date" id="dfrom" data-ch="from" value="${UI.from}"></div><div class="f"><label for="dto">To</label><input class="in" type="date" id="dto" data-ch="to" value="${UI.to}"></div></div>` : ''}
  <div class="g2">
    <div class="card"><span class="small muted">Bags used</span><span class="kpi">${s.bags}</span></div>
    <div class="card"><span class="small muted">Kg burned</span><span class="kpi">${s.kg}</span></div>
    <div class="card"><span class="small muted">Spent</span><span class="kpi">${eur(s.spent)}</span></div>
    <div class="card"><span class="small muted">Avg bags / day</span><span class="kpi">${s.avg.toFixed(1)}</span></div>
  </div>
  <div class="card" style="padding:14px 16px"><div class="row"><span class="muted">Bought in this ${word}</span><span><b>${s.bBags}</b> ${s.bBags === 1 ? 'bag' : 'bags'} · <b>${eur(s.bPaid)}</b></span></div></div>
  <div class="card">
    <div class="row"><b style="font-size:15px">Bags used</b><span class="small muted">${unit}</span></div>
    <div class="bars" role="img" aria-label="Bags used ${esc(bs.map(b => b.l + ' ' + b.v).join(', '))}">${bs.map(b => `<div>${b.v ? b.v : ''}<i style="height:${Math.round(b.v / max * 110)}px"></i></div>`).join('')}</div>
    <div class="xl" aria-hidden="true">${bs.map((b, i) => `<span>${i % every ? '' : esc(b.l)}</span>`).join('')}</div>
  </div>
  <div class="card">
    <b style="font-size:15px">Forecast</b>
    <div class="row"><span class="muted">Stock runs out</span><b>${f.runout ? '~' + esc(fShort(f.runout)) + ' (' + f.daysLeft + ' days)' : '—'}</b></div>
    <div class="row"><span class="muted">Low-stock alert</span><span>${st.lowMode === 'bags' ? 'at ' + lowV(st) + ' bags' : lowV(st) + ' days before'}${f.low ? ' · now' : f.alertDate ? ' · ~' + esc(fShort(f.alertDate)) : ''}</span></div>
    ${c.peak > 0 ? `<div class="track"><i style="width:${Math.max(0, Math.min(100, c.stock / c.peak * 100))}%"></i>${st.lowMode === 'bags' ? `<em style="left:${Math.min(100, lowV(st) / c.peak * 100)}%"></em>` : ''}</div><span class="small muted">${Math.max(0, c.stock)} of ${c.peak} bags since your last purchase${st.lowMode === 'bags' ? ' · line = your threshold' : ''}</span>` : ''}
  </div>
  <div class="card">
    <b style="font-size:15px">Price per kg</b>
    ${prices.length ? prices.map(p => `<div class="pk"><span class="muted">${esc(fShort(p.d))}</span><span class="track"><i style="width:${pmax === pmin ? 60 : Math.round(20 + 80 * (p.v - pmin) / (pmax - pmin))}%"></i></span><b>${money(p.v, true)}</b></div>`).join('') : '<span class="small muted">No purchases yet.</span>'}
  </div>
  <div class="card" style="flex-direction:row;justify-content:space-between;align-items:center">
    <div style="display:flex;flex-direction:column;gap:2px"><b style="font-size:15px">vs previous ${word}</b><span class="small muted">${ps.bags ? `${ps.bags} bags · ${eur(ps.spent)} then` : `No data for the previous ${word}`}</span></div>
    <b style="font-size:18px;white-space:nowrap">${ps.bags ? (diff > 0 ? '+' : diff < 0 ? '−' : '') + Math.abs(diff) + ' (' + (diff > 0 ? '+' : diff < 0 ? '−' : '') + Math.abs(pct) + '%)' : '—'}</b>
  </div>
  </main>`;
}

/* ---------- Settings ---------- */
function vSettings() {
  const st = S.settings;
  const seg = (act, cur, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button type="button" class="${cur === v ? 'on' : ''}" aria-pressed="${cur === v}" data-act="${act}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const msel = (id, v) => `<select class="in" id="${id}" data-ch="${id}">${MONTHS.map((m, i) => `<option value="${i + 1}" ${v === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select>`;
  const dsel = (id, v) => `<select class="in" id="${id}" data-ch="${id}" style="max-width:96px">${Array.from({ length: 31 }, (_, i) => `<option ${v === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select>`;
  return `<main>
  <div class="top"><h1>Settings</h1></div>
  <p class="lbl">APPEARANCE</p>
  <div class="card"><span>Theme</span>${seg('theme', st.theme, [['dark', 'Dark'], ['light', 'Light'], ['auto', 'Auto']])}<span class="small muted">Auto follows your device's setting.</span></div>
  <p class="lbl">DEFAULTS</p>
  <div class="card" style="gap:0;padding:4px 16px">
    <div class="set"><label for="kg">Kg per bag</label><input class="in s" id="kg" data-ch="kg" inputmode="decimal" value="${st.kg}"></div>
    <div class="set" style="flex-wrap:wrap;row-gap:6px"><label for="cur">Currency</label><select class="in" id="cur" data-ch="cur" style="width:auto;min-height:40px;padding:8px 10px;font-size:15px">${CURRENCIES.map(c => `<option value="${c}" ${st.currency === c ? 'selected' : ''}>${c}</option>`).join('')}</select><span class="small muted" style="flex-basis:100%">Changes the symbol only. Amounts already saved are not converted.</span></div>
    <div class="set" style="flex-direction:column;align-items:flex-start;gap:4px"><span>How costs are counted</span><span class="small muted">Each bag you open takes the price of the oldest bag still in stock (first in, first out). Stock value and spending use the same rule.</span></div>
  </div>
  <p class="lbl">HEATING SEASON</p>
  <div class="card">
    <div class="f"><span class="l">Starts</span><div class="sel">${msel('ssm', st.ss.m)}${dsel('ssd', st.ss.d)}</div></div>
    <div class="f"><span class="l">Ends</span><div class="sel">${msel('sem', st.se.m)}${dsel('sed', st.se.d)}</div></div>
  </div>
  <p class="lbl">LOW-STOCK ALERT</p>
  <div class="card">${seg('lowmode', st.lowMode, [['bags', 'Bags left'], ['days', 'Days left']])}
    <div class="row"><label for="lowval" style="font-size:15px">Warn me at (${st.lowMode === 'bags' ? 'bags' : 'days'})</label><input class="in s" id="lowval" data-ch="lowval" inputmode="numeric" value="${lowV(st)}"></div>
    <span class="small muted">${st.lowMode === 'bags' ? `Alert when ${lowV(st)} bags or fewer are left.` : `Alert when stock will last ${lowV(st)} days or less at your current pace.`}</span>
    <div style="height:1px;background:var(--line)"></div>
    <div class="row" style="font-size:15px"><span id="ntlbl">Notify me</span><button type="button" class="switch" role="switch" aria-labelledby="ntlbl" aria-checked="${st.notify}" data-act="notify"></button></div>
    <span class="small muted">${notifyHint()}</span></div>
  <p class="lbl">BACKUP &amp; PC</p>
  <div class="card">
    <span class="small muted">${st.lastBackup ? 'Last backup on ' + esc(fDay(new Date(st.lastBackup))) : 'No backup yet'}</span>
    <button type="button" class="btn" data-act="export">Export backup (.json)</button>
    <div class="g2"><button type="button" class="btn ghost sm" data-act="csv">Export CSV</button><button type="button" class="btn ghost sm" data-act="import">Import backup</button></div>
    <input type="file" id="file" accept=".json,application/json" hidden>
    <div class="row" style="font-size:15px"><span id="remlbl">Monthly backup reminder</span><button type="button" class="switch" role="switch" aria-labelledby="remlbl" aria-checked="${st.reminder}" data-act="reminder"></button></div>
    <span class="small muted">To see your data on a PC, export here, send the file to your computer, then Import backup there.</span>
  </div>
  <p class="lbl">DANGER ZONE</p>
  <div class="card"><span class="small muted">Deletes every purchase and opened bag on this device. Export a backup first.</span>
    <button type="button" class="btn ghost sm" data-act="wipe">Erase all data</button></div>
  <div class="small muted" id="ver" style="text-align:center;margin:8px 0 0;display:flex;flex-direction:column;align-items:center;gap:8px">${vVersion()}</div>
  </main>`;
}

/* ---------- version and updates ---------- */
let upd = 'checking'; // checking, latest, ready, unknown
function vVersion() {
  const note = { checking: 'Checking for updates', latest: 'This is the latest version', ready: 'A new version is ready', unknown: 'Could not check for updates' }[upd];
  return `<span>Embr ${VERSION}<br>${note}</span>${upd === 'ready' ? '<button type="button" class="pill" data-act="update">Update now</button>' : ''}<span>GNeUR, GPL-3.0 or later, no warranty</span>`;
}
let touched = false; // true once the person has done anything since the app was opened
for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => { touched = true; }, { capture: true, once: true });
function setUpd(v) {
  upd = v;
  const el = document.getElementById('ver'); if (el) el.innerHTML = vVersion();
  // Just opened and not used yet: start the new version now. Otherwise wait for "Update now" or the next opening.
  if (v === 'ready' && !touched && !sessionStorage.getItem('embr-updated')) { sessionStorage.setItem('embr-updated', '1'); location.reload(); }
}
async function checkUpdate(reg) {
  try {
    await reg.update();
    const w = reg.installing || reg.waiting;
    if (w) await new Promise(ok => { const f = () => { if (w.state === 'activated' || w.state === 'redundant') ok(); }; w.addEventListener('statechange', f); f(); });
    const other = (await caches.keys()).some(k => /^embr-\d/.test(k) && k !== 'embr-' + VERSION);
    setUpd(other ? 'ready' : w && w.state === 'redundant' ? 'unknown' : 'latest');
  } catch (e) { setUpd('unknown'); }
}

/* ---------- Purchase form ---------- */
function newDraft(p) {
  const d = p ? parse(p.date) : new Date();
  return p ? { id: p.id, date: dayKey(d), time: fTime(d), kind: p.kind || 'bags', qty: String(p.qty), kg: String(p.kg), mode: p.mode, price: String(p.price), delivery: p.delivery ? String(p.delivery) : '', wood: p.wood || null, supplier: p.supplier || '', notes: p.notes || '', confirm: false }
    : { id: null, date: dayKey(d), time: fTime(d), kind: 'bags', qty: '10', kg: String(S.settings.kg), mode: 'perBag', price: '', delivery: '', wood: null, supplier: '', notes: '', confirm: false };
}
function draftCalc(D) {
  const q = num(D.qty), pr = num(D.price), dl = D.delivery === '' ? 0 : num(D.delivery), kg = num(D.kg);
  if (!isNum(q, 1) || !isNum(pr, 0) || !isNum(dl, 0) || !isNum(kg, 0.001)) return null;
  const tot = (D.mode === 'total' ? pr : pr * q) + dl;
  return { q: Math.round(q), tot, unit: tot / Math.round(q), kg };
}
function summary() {
  const D = UI.form, r = draftCalc(D), c = compute();
  const old = D.id ? (S.purchases.find(p => p.id === D.id) || { qty: 0 }).qty : 0;
  return `<div class="row"><span class="muted">Total</span><b>${r ? eur(r.tot) : '—'}</b></div>
  <div class="row"><span class="muted">Per bag · per kg</span><span>${r ? eur(r.unit) + ' · ' + money(r.unit / r.kg, true) : '—'}</span></div>
  <div class="row"><span class="muted">Stock after saving</span><span>${r ? c.stock - old + r.q + ' bags' : '—'}</span></div>`;
}
function vForm() {
  const D = UI.form;
  const seg = (k, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button type="button" class="${D[k] === v ? 'on' : ''}" aria-pressed="${D[k] === v}" data-act="fseg" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const fld = (id, label, val, extra = '') => `<div class="f"><label for="f-${id}">${label}</label><input class="in" id="f-${id}" data-fd="${id}" value="${esc(val)}" ${extra}></div>`;
  return `<main>
  <div class="top" style="justify-content:flex-start"><button type="button" class="icon" aria-label="Back" data-act="go" data-v="${UI.back || 'home'}">${ic('back', 22)}</button><h1 style="flex:1">${D.id ? 'Edit purchase' : 'Add purchase'}</h1></div>
  <div class="g2">${fld('date', 'Date', D.date, 'type="date"')}${fld('time', 'Time', D.time, 'type="time"')}</div>
  <div class="f"><span class="l">Purchase type</span>${seg('kind', [['bags', 'Single bags'], ['pallet', 'Pallet']])}</div>
  <div class="g2">${fld('qty', 'Bags', D.qty, 'inputmode="numeric"')}${fld('kg', 'Kg per bag', D.kg, 'inputmode="decimal"')}</div>
  <div class="f"><span class="l">Price entered as</span>${seg('mode', [['perBag', 'Per bag'], ['total', 'Total']])}</div>
  <div class="g2">${fld('price', D.mode === 'perBag' ? `Price per bag (${sym()})` : `Total price (${sym()})`, D.price, 'inputmode="decimal" placeholder="0.00"')}${fld('delivery', 'Delivery (optional)', D.delivery, 'inputmode="decimal" placeholder="0.00"')}</div>
  <div class="f"><span class="l">Pellet type (optional)</span><div class="chips">${WOODS.map(w => `<button type="button" class="chip ${D.wood === w ? 'on' : ''}" aria-pressed="${D.wood === w}" data-act="wood" data-v="${w}">${w}</button>`).join('')}</div></div>
  ${fld('supplier', 'Supplier / brand (optional)', D.supplier, 'placeholder="e.g. local hardware store"')}
  ${fld('notes', 'Notes (optional)', D.notes, 'placeholder="Anything worth remembering"')}
  <div class="card" id="sum" style="padding:14px 16px;gap:6px">${summary()}</div>
  <p class="err" id="ferr" role="alert"></p>
  <button type="button" class="btn" data-act="savep">${D.id ? 'Save changes' : 'Save purchase'}</button>
  ${D.id ? (D.confirm ? `<div class="card"><b>Delete this purchase?</b><span class="small muted">${esc(D.qty)} bags leave the stock. Costs of opened bags are recalculated.</span><div class="g2"><button type="button" class="btn ghost sm" data-act="pcancel">Cancel</button><button type="button" class="btn sm" data-act="pdel">Delete</button></div></div>` : `<button type="button" class="btn ghost" data-act="pask">${ic('trash', 18)}Delete entry</button>`) : ''}
  </main>`;
}

/* ---------- Sheets ---------- */
function vSheet() {
  const s = UI.sheet;
  if (!s) return '';
  const head = (icon, title) => `<div class="grab"></div><div class="shh">${icon}<h2 id="shtitle">${title}</h2><button type="button" class="icon" aria-label="Close" data-act="close">${ic('close')}</button></div>`;
  let body = '';
  if (s.type === 'opened') {
    const o = S.opened.find(x => x.id === s.id); if (!o) return '';
    const d = parse(o.date), v = compute().cost[o.id];
    body = head(`<span class="badge bout">${ic('flame')}</span>`, 'Opened') + `
    <div class="g2"><div class="f"><label for="s-date">Date</label><input class="in" type="date" id="s-date" value="${dayKey(d)}"></div><div class="f"><label for="s-time">Time</label><input class="in" type="time" id="s-time" value="${fTime(d)}"></div></div>
    <div class="card" style="padding:12px 14px"><div class="row"><span class="muted">Cost</span><span>${v == null ? 'unknown' : eur(v)}</span></div></div>
    ${s.confirm ? `<div class="card"><b>Delete this entry?</b><span class="small muted">The bag goes back into stock.</span><div class="g2"><button type="button" class="btn ghost sm" data-act="ocancel">Cancel</button><button type="button" class="btn sm" data-act="odel">Delete</button></div></div>`
      : `<button type="button" class="btn" data-act="osave">Save changes</button><button type="button" class="btn ghost" data-act="oask">${ic('trash', 18)}Delete entry</button>`}`;
  } else if (s.type === 'past') {
    const y = addD(new Date(), -1);
    body = head(`<span class="badge bout">${ic('flame')}</span>`, 'Past entry') + `
    <p class="small muted" style="margin:0">For bags you opened but forgot to log. For a past purchase, use Add purchase and change its date.</p>
    <div class="g2"><div class="f"><label for="s-date">Date</label><input class="in" type="date" id="s-date" value="${dayKey(y)}"></div><div class="f"><label for="s-time">Time</label><input class="in" type="time" id="s-time" value="08:00"></div></div>
    <div class="f"><label for="s-n">Bags opened</label><input class="in" id="s-n" inputmode="numeric" value="1"></div>
    <p class="err" id="serr" role="alert"></p>
    <button type="button" class="btn" data-act="pastsave">Add to history</button>`;
  } else if (s.type === 'confirm') {
    body = `<div class="grab"></div><div class="shh"><h2 id="shtitle">${esc(s.title)}</h2></div><p class="muted" style="margin:0">${esc(s.text)}</p><div class="g2"><button type="button" class="btn ghost" data-act="close">Cancel</button><button type="button" class="btn" data-act="cok">${esc(s.ok)}</button></div>`;
  }
  return `<div class="scrim" data-act="scrim"><div class="sh" role="dialog" aria-modal="true" aria-labelledby="shtitle">${body}</div></div>`;
}

/* ---------- render ---------- */
function render() {
  applyTheme();
  const v = UI.view;
  app.className = v === 'home' ? 'app home' : 'app';
  app.innerHTML = (v === 'home' ? vHome() : v === 'history' ? vHistory() : v === 'dash' ? vDash() : v === 'settings' ? vSettings() : vForm()) + (v === 'form' ? '' : tabs());
  sheetEl.innerHTML = vSheet();
  drawToast();
}
let tTimer = null, T = null;
function drawToast() {
  const slot = document.getElementById('slot');
  const host = slot || toastEl;
  if (slot) toastEl.innerHTML = '';
  if (!T) { host.innerHTML = ''; return; }
  host.innerHTML = `<div class="toast ${T.label ? '' : 'solo'}" role="status"><span>${esc(T.msg)}</span>${T.label ? '<button type="button" id="tact">' + esc(T.label) + '</button>' : ''}</div>`;
  if (T.label) document.getElementById('tact').onclick = () => { const fn = T.fn; clearTimeout(tTimer); T = null; drawToast(); fn(); };
}
function toast(msg, label, fn, ms = 5000) {
  if (saveFailed) { saveFailed = false; msg = 'Not saved, no storage space left'; label = fn = undefined; }
  clearTimeout(tTimer);
  T = { msg, label, fn };
  drawToast();
  tTimer = setTimeout(() => { T = null; drawToast(); }, ms);
}
const commit = () => { save(); render(); };
const go = v => { UI.view = v; UI.sheet = null; T = null; clearTimeout(tTimer); render(); window.scrollTo(0, 0); };

async function saveFile(name, text, type) {
  try {
    if (window.claude && claude.use) {
      const dl = await claude.use('downloads');
      if (dl) { await dl.save({ filename: name, data: text }); return true; }
    }
  } catch (e) { return false; }
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    return true;
  } catch (e) { return false; }
}
function csv() {
  const c = compute(), q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const rows = [['type', 'date', 'time', 'bags', 'kg_per_bag', 'total_cost', 'cost_per_bag', 'pellet_type', 'supplier', 'notes'].join(',')];
  for (const p of [...S.purchases].sort(byDate)) { const d = parse(p.date), t = pTotal(p); rows.push(['bought', dayKey(d), fTime(d), p.qty, p.kg, t.toFixed(2), (t / p.qty).toFixed(2), q(p.wood), q(p.supplier), q(p.notes)].join(',')); }
  for (const o of [...S.opened].sort(byDate)) { const d = parse(o.date), v = c.cost[o.id]; rows.push(['opened', dayKey(d), fTime(d), -1, c.kgOf[o.id], v == null ? '' : v.toFixed(2), v == null ? '' : v.toFixed(2), '', '', ''].join(',')); }
  return rows.join('\n');
}
function sample() {
  const t = sod(new Date()), st = season(0).start;
  const s0 = st > addD(t, -30) ? addD(t, -50) : st;
  const P = (off, qty, price, extra = {}) => ({ id: uid(), date: iso(new Date(addD(s0, off).setHours(10, 30))), qty, kg: 15, mode: 'perBag', price, delivery: 0, kind: 'bags', wood: null, supplier: '', notes: '', ...extra });
  const purchases = [P(-1, 20, 6.3, { wood: 'Mixed' }), P(18, 30, 6.4, { wood: 'Fir' }), P(40, 70, 434, { mode: 'total', kind: 'pallet', delivery: 20, wood: 'Beech', supplier: 'Sample supplier' })];
  const days = Math.round((t - s0) / DAY);
  if (days > 48) purchases.push(P(48, 10, 6.5, { wood: 'Fir' }));
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const opened = [];
  for (let i = 0; i <= days; i++) {
    const n = 1 + (rnd() < Math.min(0.85, 0.2 + i / 70) ? 1 : 0);
    for (let k = 0; k < n; k++) { const d = addD(s0, i); d.setHours(k ? 18 : 7, Math.floor(rnd() * 59)); if (d <= new Date()) opened.push({ id: uid(), date: iso(d) }); }
  }
  const bought = purchases.reduce((s, p) => s + p.qty, 0);
  S.purchases = purchases; S.opened = opened.slice(Math.max(0, opened.length - (bought - 12)));
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act, v = el.dataset.v, id = el.dataset.id;
  if (a === 'scrim') { if (e.target === el) { UI.sheet = null; render(); } return; }
  if (a === 'go') return go(v);
  if (a === 'open') {
    const o = { id: uid(), date: iso(new Date()) };
    S.opened.push(o); commit();
    return toast('Bag opened', 'Undo', () => { S.opened = S.opened.filter(x => x.id !== o.id); commit(); });
  }
  if (a === 'newp') { UI.form = newDraft(null); UI.back = UI.view; return go('form'); }
  if (a === 'editp') { const p = S.purchases.find(x => x.id === id); if (p) { UI.form = newDraft(p); UI.back = 'history'; go('form'); } return; }
  if (a === 'edito') { UI.sheet = { type: 'opened', id }; return render(); }
  if (a === 'past') { UI.sheet = { type: 'past' }; return render(); }
  if (a === 'close') { UI.sheet = null; return render(); }
  if (a === 'filter') { UI.filter = v; return render(); }
  if (a === 'period') { UI.period = v; UI.off = 0; return render(); }
  if (a === 'off') { UI.off += Number(v); if (UI.period !== 'Dates' && UI.off > 0) UI.off = 0; return render(); }
  if (a === 'update') return location.reload();
  if (a === 'theme') { S.settings.theme = v; return commit(); }
  if (a === 'lowmode') { S.settings.lowMode = v; return commit(); }
  if (a === 'notify') { toggleNotify(); return; }
  if (a === 'reminder') { S.settings.reminder = !S.settings.reminder; return commit(); }
  if (a === 'fseg') { UI.form[el.dataset.k] = v; if (el.dataset.k === 'kind') UI.form.mode = v === 'pallet' ? 'total' : 'perBag'; return render(); }
  if (a === 'wood') { UI.form.wood = UI.form.wood === v ? null : v; return render(); }
  if (a === 'savep') {
    const D = UI.form, r = draftCalc(D), err = document.getElementById('ferr');
    if (!okDate(D.date + 'T' + (D.time || '12:00'))) { err.textContent = 'Pick a valid date.'; return; }
    if (!r) { err.textContent = 'Check bags, kg per bag and price. They must be numbers, with at least 1 bag.'; return; }
    const p = { id: D.id || uid(), date: D.date + 'T' + (D.time || '12:00'), qty: r.q, kg: r.kg, mode: D.mode, price: num(D.price), delivery: D.delivery === '' ? 0 : num(D.delivery), kind: D.kind, wood: D.wood, supplier: D.supplier.trim(), notes: D.notes.trim() };
    if (D.id) S.purchases = S.purchases.map(x => x.id === D.id ? p : x); else S.purchases.push(p);
    if (!save()) return; // stay on the form, nothing typed is lost
    go(D.id ? 'history' : UI.back || 'home');
    return toast(D.id ? 'Purchase updated' : `${r.q} ${r.q === 1 ? 'bag' : 'bags'} added to stock`);
  }
  if (a === 'pask' || a === 'pcancel') { UI.form.confirm = a === 'pask'; return render(); }
  if (a === 'pdel') {
    const gone = S.purchases.find(x => x.id === UI.form.id);
    S.purchases = S.purchases.filter(x => x.id !== UI.form.id); save(); go('history');
    return toast('Purchase deleted', 'Undo', () => { S.purchases.push(gone); commit(); });
  }
  if (a === 'osave' || a === 'oask' || a === 'ocancel' || a === 'odel') {
    const o = S.opened.find(x => x.id === UI.sheet.id); if (!o) return;
    if (a === 'oask' || a === 'ocancel') { UI.sheet.confirm = a === 'oask'; return render(); }
    if (a === 'odel') { S.opened = S.opened.filter(x => x.id !== o.id); UI.sheet = null; commit(); return toast('Entry deleted', 'Undo', () => { S.opened.push(o); commit(); }); }
    const d = document.getElementById('s-date').value, t = document.getElementById('s-time').value;
    if (okDate(d + 'T' + (t || '00:00'))) o.date = d + 'T' + (t || '00:00');
    UI.sheet = null; commit(); return toast('Entry updated');
  }
  if (a === 'pastsave') {
    const d = document.getElementById('s-date').value, t = document.getElementById('s-time').value || '08:00', n = Math.round(num(document.getElementById('s-n').value));
    if (!okDate(d + 'T' + t) || !(n >= 1) || n > 50) { document.getElementById('serr').textContent = 'Pick a date and a number of bags between 1 and 50.'; return; }
    const added = [];
    for (let i = 0; i < n; i++) { const x = { id: uid(), date: d + 'T' + t }; added.push(x.id); S.opened.push(x); }
    UI.sheet = null; commit();
    return toast(`${n} ${n === 1 ? 'bag' : 'bags'} added`, 'Undo', () => { S.opened = S.opened.filter(x => !added.includes(x.id)); commit(); });
  }
  if (a === 'export') {
    const name = `embr-backup-${dayKey(new Date())}.json`;
    saveFile(name, JSON.stringify(S, null, 1), 'application/json').then(ok => { if (ok) { S.settings.lastBackup = Date.now(); commit(); saveFailed = false; toast('Backup saved'); /* the file is safe even if this date could not be stored */ } else toast('File not saved'); });
    return;
  }
  if (a === 'csv') { saveFile(`embr-${dayKey(new Date())}.csv`, csv(), 'text/csv').then(ok => toast(ok ? 'CSV saved' : 'File not saved')); return; }
  if (a === 'import') { document.getElementById('file').click(); return; }
  if (a === 'sample') { UI.sheet = { type: 'confirm', title: 'Load sample data?', text: 'This replaces all your entries with made-up ones. Settings stay as they are.', ok: 'Load', fn: () => { sample(); save(); toast('Sample data loaded'); } }; return render(); }
  if (a === 'wipe') { UI.sheet = { type: 'confirm', title: 'Erase all data?', text: 'Every purchase and opened bag will be deleted. Export a backup first if you need it.', ok: 'Erase', fn: () => { S.purchases = []; S.opened = []; if (save()) localStorage.removeItem(KEY + '.damaged'); toast('All data erased'); } }; return render(); }
  if (a === 'cok') { const f = UI.sheet.fn; UI.sheet = null; f(); return render(); }
});

document.addEventListener('input', e => {
  const k = e.target.dataset.fd;
  if (k && UI.form) { UI.form[k] = e.target.value; const s = document.getElementById('sum'); if (s) s.innerHTML = summary(); document.getElementById('ferr').textContent = ''; }
});
document.addEventListener('change', e => {
  const k = e.target.dataset.ch, st = S.settings, val = e.target.value;
  if (e.target.id === 'file') {
    const f = e.target.files[0]; if (!f) return;
    e.target.value = ''; // the same file can be chosen again
    f.text().then(txt => {
      let o; try { o = JSON.parse(txt); } catch (er) { o = null; }
      if (!valid(o)) return toast('That file is not an Embr backup');
      const n = norm(o), bad = lost(o, n);
      if (bad && !n.purchases.length && !n.opened.length) return toast('This backup is damaged');
      if (!('Notification' in window) || Notification.permission !== 'granted') n.settings.notify = false;
      UI.sheet = { type: 'confirm', title: 'Replace data with this backup?', text: `${n.purchases.length} purchases and ${n.opened.length} opened bags will replace what is on this device.${bad ? ` ${bad} damaged ${bad === 1 ? 'entry' : 'entries'} will be left out.` : ''}`, ok: 'Replace', fn: () => { S = n; save(); toast('Backup imported'); } };
      render();
    });
    return;
  }
  if (!k) return;
  if (k === 'from' || k === 'to') { UI[k] = val; UI.off = 0; return render(); }
  if (k === 'kg') { const n = num(val); if (isNum(n, 0.001)) st.kg = n; return commit(); }
  if (k === 'lowval') { const n = Math.round(num(val)); if (isNum(n, 0)) { if (st.lowMode === 'bags') st.lowBags = n; else st.lowDays = n; } return commit(); }
  if (k === 'cur') { st.currency = val; return commit(); }
  if (k === 'ssm') st.ss.m = +val; if (k === 'ssd') st.ss.d = +val; if (k === 'sem') st.se.m = +val; if (k === 'sed') st.se.d = +val;
  commit();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && UI.sheet) { UI.sheet = null; render(); } });
if (window.matchMedia) matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (S.settings.theme === 'auto') applyTheme(); });

/* ---------- low-stock notifications ---------- */
// The service worker cannot read localStorage, so the app keeps a small status
// file in Cache Storage that the worker reads during its daily background check.
const NCACHE = 'embr-status';
const canNotify = () => 'Notification' in window && 'serviceWorker' in navigator;
let notifyBlocked = false;
function notifyHint() {
  if (S.settings.notify) return 'While stock is low, Embr reminds you about once a day, until you add a purchase.';
  if (!canNotify()) return 'Notifications are not available here. Open Embr as an installed app to use them.';
  if (notifyBlocked || (window.Notification && Notification.permission === 'denied')) return 'Notifications are blocked for Embr. Allow them in your phone settings, then switch this on again.';
  return 'When this is off, you only see the warning inside the app.';
}
function stockStatus() {
  const c = compute(), st = S.settings;
  return { notify: !!st.notify, mode: st.lowMode, threshold: lowV(st), stock: c.stock, rate: rate(), empty: !S.purchases.length && !S.opened.length };
}
// Same rule as in sw.js: returns the message to show, or null when stock is fine.
function stockMessage(s) {
  if (s.empty) return null;
  if (s.stock <= 0) return { title: 'Out of pellet', body: 'No bags left. Add a purchase when you restock.', level: 2 };
  const dl = s.rate ? Math.floor(s.stock / s.rate) : null;
  const low = s.mode === 'bags' ? s.stock <= s.threshold : (dl != null && dl <= s.threshold);
  if (!low) return null;
  const bags = s.stock === 1 ? '1 bag left' : s.stock + ' bags left';
  return { title: 'Pellet running low', body: dl != null ? `${bags}, about ${dl} ${dl === 1 ? 'day' : 'days'} at your pace.` : bags + '.', level: 1 };
}
const putJSON = (key, obj) => caches.open(NCACHE).then(c => c.put(key, new Response(JSON.stringify(obj), { headers: { 'Content-Type': 'application/json' } })));
let lastLevel = null;
async function notifyCheck(force) {
  if (!canNotify() || !window.caches) return;
  const s = stockStatus(), m = stockMessage(s), level = m ? m.level : 0;
  try { await putJSON('./status.json', s); } catch (e) { }
  const prev = lastLevel; lastLevel = level;
  let reg; try { reg = await navigator.serviceWorker.getRegistration(); } catch (e) { return; }
  if (!reg) return;
  if (!m) { try { (await reg.getNotifications({ tag: 'embr-stock' })).forEach(n => n.close()); } catch (e) { } return; }
  // Show right away only when stock gets worse (fine -> low, low -> out) or when switched on.
  if (!s.notify || Notification.permission !== 'granted') return;
  if (!force && prev != null && level < prev) {
    // Better but still low (e.g. out -> low after a small purchase): update the text quietly.
    try { if ((await reg.getNotifications({ tag: 'embr-stock' })).length) await reg.showNotification(m.title, { body: m.body, tag: 'embr-stock', renotify: false, silent: true, icon: 'icon-192.png', badge: 'badge-96.png' }); } catch (e) { }
    return;
  }
  if (force || (prev != null && level > prev)) {
    try {
      await reg.showNotification(m.title, { body: m.body, tag: 'embr-stock', renotify: true, icon: 'icon-192.png', badge: 'badge-96.png' });
      await putJSON('./notified.json', { t: Date.now() });
    } catch (e) { }
  }
}
async function toggleNotify() {
  const st = S.settings;
  if (st.notify) { st.notify = false; commit(); return; }
  if (!canNotify()) { render(); return toast('Notifications are not available here'); }
  let perm = Notification.permission;
  if (perm === 'default') { try { perm = await Notification.requestPermission(); } catch (e) { perm = 'denied'; } }
  if (perm !== 'granted') { notifyBlocked = true; st.notify = false; commit(); return; }
  notifyBlocked = false; st.notify = true; save(); render();
  try {
    const reg = await navigator.serviceWorker.ready;
    if (reg.periodicSync) {
      const ps = await navigator.permissions.query({ name: 'periodic-background-sync' }).catch(() => ({ state: 'granted' }));
      if (ps.state === 'granted') await reg.periodicSync.register('embr-low-stock', { minInterval: 12 * 3600 * 1000 });
    }
  } catch (e) { }
  notifyCheck(true);
}

render();
lastLevel = (() => { const m = stockMessage(stockStatus()); return m ? m.level : 0; })();
notifyCheck();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').then(checkUpdate, () => setUpd('unknown'));
else setUpd('unknown');
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}

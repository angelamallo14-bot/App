/* =========================================================
   Mi Plan · dieta y gimnasio  —  lógica de la app
   Todo se guarda en localStorage (solo en este navegador)
   ========================================================= */
'use strict';

const KEY = 'miplan.v1';
const DEFAULTS = () => ({
  settings: { kcal: 2200, prot: 105, theme: 'light', name: '' },
  plan: {},   // plan['2026-12-12'] = { desayuno:'d1', comida:'c3', ... }
  day: {},    // day['2026-12-12'] = { done:{slot:{k,p}}, free:[{id,t,k,p}] }
  logs: {},   // logs[ejercicio] = [{d:'2026-12-12', w:60}]
  shop: {},   // shop['2026-12-07|pollo'] = true
  items: [],  // agenda: {id,kind:'ev'|'task',t,d,time,cat,done}
  bali: { date: '2027-01-12', checks: {}, extra: [], pack: {} },
  board: BOARD_SEED(),
  sleep: { tWake: '08:30', curWake: '09:00', need: 8, iw: null, lastAdv: '', log: {}, routine: {} },
  alarm: { time: '09:00' },
  leads: [],
  crm: { pitch: '', goal: 5, contacts: {} },
  bw: [],     // peso corporal [{d,w}]
  habits: {}, // habits['2026-12-12'] = {agua:true,...}
  supps: {},  // supps['2026-12-12'] = {hierro:true, magnesio:true}
  xp: 0,
  feed: { saved: [], days: {} }
});
const MERGE_KEYS = ['settings', 'bali', 'sleep', 'alarm', 'crm'];
function mergeState(raw) {
  const d = DEFAULTS(), out = { ...d, ...raw };
  for (const k of MERGE_KEYS) out[k] = { ...d[k], ...((raw && raw[k]) || {}) };
  return out;
}

let S = load();
const ui = { os: /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'ios' : 'android', tab: 'hoy', dietView: 'menu', keep: {}, calMonth: '', selDay: '', planView: 'agenda', formKind: 'ev', formCat: 'yo', crmFilter: 'all', openLead: null, showLeadForm: false, balaView: 'lista', date: iso(new Date()), gymDay: null, gymView: 'rutina', chart: null, openMeal: null, pending: null, shopWeek: 0 };

/* ---------- utilidades ---------- */
function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw) return mergeState(raw);
  } catch (e) { /* sin acceso a localStorage */ }
  return DEFAULTS();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('No se pudo guardar en este navegador'); } }

function iso(d) { const z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; }
function fromIso(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function addDays(s, n) { const d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); }
function weekStart(s) { const d = fromIso(s); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return iso(d); }
const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const DIAS_LARGO = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function fechaLarga(s) { const d = fromIso(s); return `${DIAS_LARGO[(d.getDay() + 6) % 7]} ${d.getDate()} de ${MESES[d.getMonth()]}`; }
const $ = (sel, el = document) => el.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const uid = () => Math.random().toString(36).slice(2, 9);
const fmt = n => Math.round(n).toLocaleString('es-ES');
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ñ/g, 'n');

/* ---------- generación de menús ---------- */
const byslot = slot => Object.values(MEALS).filter(m => m.slot === slot);

function scoreCombo(combo) {
  let k = 0, p = 0;
  for (const m of combo) { k += m.k; p += m.p; }
  const tk = S.settings.kcal, tp = S.settings.prot;
  let sc = Math.abs(k - tk) / tk * 100;
  if (p < tp - 5) sc += (tp - 5 - p) * 1.5;
  if (p > tp + 7) sc += (p - tp - 7) * 0.8;
  return sc;
}

/* Elige un menú completo cuadrando kcal y proteína. `avoid` = ids a evitar (repeticiones). */
function generateDay(avoid = new Set(), keep = {}) {
  const pools = {};
  for (const s of SLOTS) {
    if (keep[s.id]) { pools[s.id] = [MEALS[keep[s.id]]]; continue; }
    const all = byslot(s.id);
    const fresh = all.filter(m => !avoid.has(m.id));
    pools[s.id] = fresh.length >= 3 ? fresh : all;
  }
  const best = [];
  for (let i = 0; i < 500; i++) {
    const combo = SLOTS.map(s => pools[s.id][Math.floor(Math.random() * pools[s.id].length)]);
    best.push({ combo, sc: scoreCombo(combo) });
  }
  best.sort((a, b) => a.sc - b.sc);
  const pick = best[Math.floor(Math.random() * Math.min(6, best.length))].combo;
  const out = {};
  SLOTS.forEach((s, i) => { out[s.id] = pick[i].id; });
  return out;
}

/* Menú de un día (se crea sola si no existe, evitando repetir lo de los últimos días) */
function planFor(date) {
  if (!S.plan[date]) {
    const avoid = new Set();
    for (let i = 1; i <= 3; i++) { const pd = S.plan[addDays(date, -i)]; if (pd) Object.values(pd).forEach(id => avoid.add(id)); }
    S.plan[date] = generateDay(avoid);
    save();
  }
  return S.plan[date];
}
function dayData(date) {
  if (!S.day[date]) S.day[date] = { done: {}, free: [] };
  return S.day[date];
}

/* ---------- cálculo del día: lo comido, lo que queda y el ajuste ---------- */
function computeDay(date) {
  const plan = planFor(date), d = dayData(date), T = S.settings;
  let eatK = 0, eatP = 0;
  for (const s of SLOTS) if (d.done[s.id]) { eatK += d.done[s.id].k; eatP += d.done[s.id].p; }
  let freeK = 0, freeP = 0;
  for (const f of d.free) { freeK += f.k; freeP += f.p; }
  const pendingSlots = SLOTS.filter(s => !d.done[s.id]);
  const baseK = pendingSlots.reduce((a, s) => a + MEALS[plan[s.id]].k, 0);
  const remK = T.kcal - eatK - freeK;
  let f = 1, state = 'ok';
  if (pendingSlots.length) {
    const raw = remK / baseK;
    f = clamp(raw, 0.5, 1.35);
    if (raw < 0.5) state = 'over';
    else if (Math.abs(raw - 1) > 0.03) state = 'adjusted';
  }
  let projK = eatK + freeK, projP = eatP + freeP;
  const meals = SLOTS.map(s => {
    const m = MEALS[plan[s.id]];
    if (d.done[s.id]) return { slot: s, meal: m, done: true, k: d.done[s.id].k, p: d.done[s.id].p, f: d.done[s.id].f || 1 };
    const t = mealTotals(m.ings, f);
    projK += t.k; projP += t.p;
    return { slot: s, meal: m, done: false, k: t.k, p: t.p, f };
  });
  return { meals, eatK: eatK + freeK, eatP: eatP + freeP, freeK, freeP, f, state, projK, projP, pendingCount: pendingSlots.length };
}

/* ---------- acciones de dieta ---------- */
function toggleDone(date, slot) {
  const c = computeDay(date), d = dayData(date);
  if (d.done[slot]) delete d.done[slot];
  else { const m = c.meals.find(x => x.slot.id === slot); d.done[slot] = { k: m.k, p: m.p, f: m.f }; }
  save(); render();
}

function surprise(date, slot) {
  const plan = planFor(date), cur = MEALS[plan[slot]];
  const inDay = new Set(Object.values(plan));
  const wk = new Set();
  for (let i = 0; i < 7; i++) { const p = S.plan[addDays(weekStart(date), i)]; if (p) Object.values(p).forEach(id => wk.add(id)); }
  let cands = byslot(slot).filter(m => m.id !== cur.id && !inDay.has(m.id));
  const close = cands.filter(m => Math.abs(m.k - cur.k) <= 60 && Math.abs(m.p - cur.p) <= 8);
  let pool = close.filter(m => !wk.has(m.id));
  if (!pool.length) pool = close;
  if (!pool.length) pool = cands.sort((a, b) => (Math.abs(a.k - cur.k) + Math.abs(a.p - cur.p) * 8) - (Math.abs(b.k - cur.k) + Math.abs(b.p - cur.p) * 8)).slice(0, 3);
  const nw = pool[Math.floor(Math.random() * pool.length)];
  S.plan[date][slot] = nw.id;
  ui.openMeal = null;
  save(); render();
  toast(`Nueva idea: ${nw.name}`);
}

function newDayMenu(date) {
  const d = dayData(date), keep = {};
  for (const s of SLOTS) if (d.done[s.id]) keep[s.id] = S.plan[date][s.id];
  const avoid = new Set(Object.values(S.plan[date] || {}));
  S.plan[date] = generateDay(avoid, keep);
  save(); render();
  toast(Object.keys(keep).length ? 'Menú nuevo (he respetado lo que ya has hecho)' : 'Menú nuevo del día listo');
}

/* ---------- comida libre: estimador ---------- */
const NUMS = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, doce: 12, medio: 0.5, media: 0.5, mitad: 0.5, doble: 2 };
const FILLER = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'unos', 'unas', 'plato', 'platos', 'racion', 'raciones', 'porcion', 'porciones', 'trozo', 'trozos', 'vaso', 'vasos', 'bol', 'boles', 'tazon', 'taza', 'tazas', 'copas', 'ud', 'uds', 'unidades', 'unidad', 'pieza', 'piezas', 'pincho', 'pinchos', 'tapa', 'tapas', 'algo', 'ya', 'me', 'he', 'comido', 'tomado', 'cene', 'comi', 'bebi', 'mi', 'tambien', 'ademas']);
const stem = w => (w.length > 4 && w.endsWith('es')) ? w.slice(0, -2) : (w.length > 3 && w.endsWith('s')) ? w.slice(0, -1) : w;
const stemPhrase = s => norm(s).replace(/[^a-z0-9/ ]/g, ' ').split(/\s+/).filter(Boolean).map(stem).join(' ');

const FOOD_INDEX = FOODS.flatMap(f => f.kw.split('|').map(k => ({ f, k: stemPhrase(k) })).filter(x => x.k)).sort((a, b) => b.k.length - a.k.length);

function parseSegment(raw) {
  let text = norm(raw).replace(/[^a-z0-9/., ]/g, ' ').trim();
  if (!text) return null;
  let qty = null, mult = 1;
  const toks = text.split(/\s+/);
  const rest = [];
  for (const t of toks) {
    const num = t.replace(',', '.');
    if (qty === null && /^\d+(\.\d+)?$/.test(num)) { qty = parseFloat(num); continue; }
    if (qty === null && /^\d\/\d$/.test(t)) { const [a, b] = t.split('/'); qty = a / b; continue; }
    if (qty === null && NUMS[t] !== undefined) { qty = NUMS[t]; continue; }
    if (['grande', 'grandes', 'enorme'].includes(t)) { mult *= 1.35; continue; }
    if (['pequeño', 'pequena', 'pequeña', 'pequeno', 'mini', 'pequenos', 'pequenas', 'ligero', 'ligera'].includes(t)) { mult *= 0.7; continue; }
    rest.push(t);
  }
  // Primero buscamos el plato con todas las palabras (para no perder “racion de…”, “copa de…”)
  const full = ' ' + rest.map(stem).join(' ') + ' ';
  const clean = ' ' + rest.filter(t => !FILLER.has(t)).map(stem).join(' ') + ' ';
  let hit = null;
  for (const e of FOOD_INDEX) if (full.includes(' ' + e.k + ' ') || clean.includes(' ' + e.k + ' ')) { hit = e.f; break; }
  const label = raw.trim();
  if (!hit) return { raw: label, unknown: true };
  const q = (qty === null ? 1 : qty) * mult;
  return { raw: label, f: hit, q, k: Math.round(hit.k * q), p: Math.round(hit.p * q * 10) / 10 };
}

function parseFree(text) {
  const parts = text.split(/\s*(?:,|;|\+|\by\b|\be\b|\bmas\b|\bmás\b|\bluego\b)\s*/i).map(s => s.trim()).filter(Boolean);
  return parts.map(parseSegment).filter(Boolean);
}

function addFree(date) {
  const inp = $('#freeInput');
  const text = inp.value.trim();
  if (!text) { inp.focus(); return; }
  const res = parseFree(text);
  const known = res.filter(r => !r.unknown), unknown = res.filter(r => r.unknown);
  const d = dayData(date);
  for (const r of known) {
    const qtxt = r.q === 1 ? '' : (r.q === 0.5 ? '½ ' : (Number.isInteger(r.q) ? r.q : r.q.toFixed(1).replace('.', ',')) + ' × ');
    d.free.push({ id: uid(), t: qtxt + r.f.n, k: r.k, p: r.p });
  }
  if (known.length) {
    const k = known.reduce((a, r) => a + r.k, 0), p = known.reduce((a, r) => a + r.p, 0);
    toast(`Apuntado: ~${fmt(k)} kcal · ${Math.round(p)} g prot.`);
  }
  ui.pending = unknown.length ? unknown.map(u => u.raw) : null;
  if (!unknown.length) inp.value = '';
  save(); render();
  if (unknown.length) { const el = $('#pendK'); if (el) el.focus(); }
}

function addManual(date) {
  const k = parseFloat($('#pendK').value), p = parseFloat($('#pendP').value) || 0;
  if (!(k >= 0)) { $('#pendK').focus(); return; }
  const d = dayData(date), names = (ui.pending || []).join(' + ');
  d.free.push({ id: uid(), t: names || 'Comida libre', k: Math.round(k), p: Math.round(p * 10) / 10 });
  ui.pending = null; save(); render();
  toast('Apuntado a mano ✓');
}

/* ---------- lista de la compra ---------- */
function shoppingList(wk) {
  const totals = {};
  for (let i = 0; i < 7; i++) {
    const date = addDays(wk, i), plan = planFor(date);
    for (const s of SLOTS) for (const [id, q] of MEALS[plan[s.id]].ings) totals[id] = (totals[id] || 0) + q;
  }
  const groups = {};
  for (const [id, q] of Object.entries(totals)) {
    const i = INGS[id];
    (groups[i.c] = groups[i.c] || []).push({ id, name: i.n, pl: i.pl, u: i.u, q });
  }
  for (const c in groups) groups[c].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  return groups;
}
function qtyText(it, q = it.q) {
  if (it.u === 'ud') { const n = Math.ceil(q - 0.01); return `${n} ${n === 1 ? it.name : (it.pl || it.name)}`; }
  const r = Math.ceil(q / 10) * 10;
  if (it.u === 'ml') return r >= 1000 ? `${(r / 1000).toLocaleString('es-ES')} L` : `${r} ml`;
  return r >= 1000 ? `${(r / 1000).toLocaleString('es-ES', { maximumFractionDigits: 2 })} kg` : `${r} g`;
}
const shopName = it => it.u === 'ud' ? '' : it.name;

/* cantidad escalada para una comida concreta (con el ajuste del día) */
function scaledIng(id, q, f) {
  const i = INGS[id];
  let v = q * f;
  if (i.u === 'ud') { v = Math.max(0.5, Math.round(v * 2) / 2); const w = Math.floor(v), half = v % 1 ? '½' : ''; const n = (w ? w : '') + half; return `${n} ${v === 1 ? i.n : (i.pl || i.n)}`; }
  v = Math.max(5, Math.round(v / 5) * 5);
  return `${v} ${i.u} · ${i.n}`;
}

/* ---------- gimnasio ---------- */
function todaysRoutine() {
  const dow = ((new Date()).getDay() + 6) % 7 + 1; // 1 = lunes
  const hit = ROUTINE.find(r => r.dow === dow);
  return hit ? hit.id : (dow > 5 ? 'r1' : 'r1');
}
function lastLog(exId, before) {
  const arr = (S.logs[exId] || []).filter(l => !before || l.d < before);
  return arr.length ? arr[arr.length - 1] : null;
}
function logToday(exId) { const t = iso(new Date()); return (S.logs[exId] || []).find(l => l.d === t) || null; }
function saveWeight(exId, w) {
  const t = iso(new Date()), arr = S.logs[exId] = S.logs[exId] || [];
  const e = arr.find(l => l.d === t);
  if (e) e.w = w; else arr.push({ d: t, w });
  arr.sort((a, b) => a.d.localeCompare(b.d));
  save();
}
function agoText(d) {
  const n = Math.round((fromIso(iso(new Date())) - fromIso(d)) / 86400000);
  return n === 0 ? 'hoy' : n === 1 ? 'ayer' : `hace ${n} días`;
}
const kgText = w => `${String(w).replace('.', ',')} kg`;

/* ---------- gráfica (SVG sin librerías) ---------- */
function chartSVG(exId, series, unit = 'kg') {
  const pts = (series || S.logs[exId] || []).filter(l => l.w > 0).map(l => ({ t: fromIso(l.d).getTime(), w: l.w, d: l.d }));
  if (!pts.length) return `<div class="empty">Todavía no hay pesos de este ejercicio.<br>Anótalos en la rutina y verás aquí tu progreso </div>`;
  const W = 340, H = 190, L = 34, R = 14, Tp = 16, B = 28;
  const ws = pts.map(p => p.w);
  let lo = Math.min(...ws), hi = Math.max(...ws);
  if (hi === lo) { lo -= 5; hi += 5; } else { const pad = (hi - lo) * 0.2; lo -= pad; hi += pad; }
  lo = Math.max(0, Math.floor(lo)); hi = Math.ceil(hi);
  const t0 = pts[0].t, t1 = pts[pts.length - 1].t;
  const X = t => pts.length === 1 || t1 === t0 ? (L + W - R) / 2 : L + (t - t0) / (t1 - t0) * (W - L - R);
  const Y = w => Tp + (1 - (w - lo) / (hi - lo)) * (H - Tp - B);
  const ticks = [lo, (lo + hi) / 2, hi].map(v => Math.round(v * 10) / 10);
  const grid = ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" class="gl"/><text x="${L - 6}" y="${Y(v) + 4}" class="gt" text-anchor="end">${String(v).replace('.', ',')}</text>`).join('');
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.t).toFixed(1)},${Y(p.w).toFixed(1)}`).join(' ');
  const area = pts.length > 1 ? `<path d="${line} L${X(t1)},${H - B} L${X(t0)},${H - B} Z" fill="url(#cg)"/>` : '';
  const dots = pts.map((p, i) => `<circle cx="${X(p.t).toFixed(1)}" cy="${Y(p.w).toFixed(1)}" r="${i === pts.length - 1 ? 5 : 3.5}" class="cd"/>`).join('');
  const dl = d => { const x = fromIso(d); return `${x.getDate()}/${x.getMonth() + 1}`; };
  const xl = pts.length > 1
    ? `<text x="${L}" y="${H - 8}" class="gt">${dl(pts[0].d)}</text><text x="${W - R}" y="${H - 8}" class="gt" text-anchor="end">${dl(pts[pts.length - 1].d)}</text>`
    : `<text x="${X(t0)}" y="${H - 8}" class="gt" text-anchor="middle">${dl(pts[0].d)}</text>`;
  const last = pts[pts.length - 1];
  const lab = `<text x="${Math.min(X(last.t), W - R - 4)}" y="${Y(last.w) - 11}" class="gv" text-anchor="end">${String(last.w).replace('.', ',')} ${unit}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Evolución del peso">
    <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--pri)" stop-opacity=".35"/><stop offset="1" stop-color="var(--pri)" stop-opacity="0"/></linearGradient></defs>
    ${grid}${area}<path d="${line}" class="cl"/>${dots}${lab}${xl}</svg>`;
}

/* =========================================================
   RENDER
   ========================================================= */
const ICONS = {
  feed: '<svg viewBox="0 0 24 24"><path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM18.500 16l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z"/></svg>',
  hoy: '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-5H9v5H5a1 1 0 0 1-1-1z"/></svg>',
  plan: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
  sueno: '<svg viewBox="0 0 24 24"><path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500Z"/></svg>',
  clientes: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.200"/><path d="M3.500 19c.6-3.200 3-5 5.500-5s4.900 1.800 5.500 5M16 5.500a3 3 0 0 1 0 5.500M17.500 14.300c1.800.6 2.800 2.200 3 4.700"/></svg>',
  dieta: '<svg viewBox="0 0 24 24"><path d="M12 8c-2-2.500-7-1.500-7 3.500 0 4 2.500 8.500 5 8.500 1 0 1.500-.5 2-.5s1 .5 2 .5c2.500 0 5-4.500 5-8.500C19 6.500 14 5.500 12 8Z"/><path d="M12 8c0-2 1-4 3-5"/></svg>',
  gym: '<svg viewBox="0 0 24 24"><path d="M7 7v10M17 7v10M4 9.500v5M20 9.500v5M7 12h10"/></svg>',
  compra: '<svg viewBox="0 0 24 24"><path d="M3 4h2.500l2 11h10l2-8H6"/><circle cx="9" cy="19.500" r="1.300"/><circle cx="17" cy="19.500" r="1.300"/></svg>',
  ajustes: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>'
};

function render() {
  const y = window.scrollY;
  const main = $('#main');
  main.innerHTML = ({ hoy: viewHoy, dieta: viewDieta, feed: viewFeed, ia: viewIA, gym: viewGym, plan: viewPlan, sueno: viewSueno, clientes: viewClientes, ajustes: viewAjustes })[ui.tab]();
  document.querySelectorAll('.tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === ui.tab));
  main.dataset.tab = ui.tab;
  if (ui.tab === 'feed') feedInit();
  // recupera lo que estabas escribiendo si se vuelve a pintar la pantalla
  main.querySelectorAll('[data-keep]').forEach(el => { const k = ui.keep[el.dataset.keep]; if (k !== undefined) el.value = k; });
  window.scrollTo(0, y);
  if (typeof checkCelebrations === 'function') checkCelebrations();
}

function bar(label, val, tgt, cls, unit) {
  const pct = clamp(val / tgt * 100, 0, 100);
  return `<div class="bar"><div class="barh"><span>${label}</span><b>${fmt(val)} <small>/ ${fmt(tgt)} ${unit}</small></b></div><div class="track"><i class="${cls}" style="width:${pct}%"></i></div></div>`;
}

function viewDieta() {
  const seg = `<div class="seg"><button class="${ui.dietView === 'menu' ? 'on' : ''}" data-act="dview" data-v="menu">Menú</button><button class="${ui.dietView === 'compra' ? 'on' : ''}" data-act="dview" data-v="compra">Compra</button></div>`;
  return ui.dietView === 'compra' ? viewCompra().replace('</header>', '</header>' + seg) : viewMenu(seg);
}
function viewMenu(seg) {
  const date = ui.date, c = computeDay(date), T = S.settings, d = dayData(date);
  const wk = weekStart(date), today = iso(new Date());
  const strip = Array.from({ length: 7 }, (_, i) => {
    const dd = addDays(wk, i), n = fromIso(dd).getDate();
    return `<button class="chip day ${dd === date ? 'on' : ''} ${dd === today ? 'today' : ''}" data-act="date" data-v="${dd}"><small>${DIAS[i]}</small><b>${n}</b></button>`;
  }).join('');

  let hint = '';
  if (c.state === 'over') hint = `<div class="note warn">Entre lo que ya has comido y lo que queda del menú te pasarías de calorías. He dejado las comidas pendientes en ración mínima (50 %). Mañana seguimos </div>`;
  else if (c.state === 'adjusted' && c.pendingCount) hint = `<div class="note">He reajustado las comidas que te quedan para que el día siga cuadrando (ración al ${Math.round(c.f * 100)} %).</div>`;
  if (c.pendingCount && c.projP < T.prot - 8) {
    const miss = Math.round(T.prot - c.projP);
    hint += `<div class="note warn">Te faltarían unos ${miss} g de proteína. Un skyr (+16 g) o un batido de proteínas (+24 g) lo arregla.</div>`;
  }

  const cards = c.meals.map(m => {
    const open = ui.openMeal === date + m.slot.id;
    const scaled = !m.done && Math.abs(m.f - 1) > 0.03;
    return `<article class="card meal ${m.done ? 'done' : ''}">
      <div class="mh"><span class="slot">${m.slot.e} ${m.slot.n}</span>
        <span class="pill">${fmt(m.k)} kcal</span><span class="pill pp">${m.p} g prot</span></div>
      <h3>${esc(m.meal.name)}</h3>
      <p class="desc">${esc(m.meal.desc)}</p>
      ${scaled ? `<div class="scale">Ración ajustada al ${Math.round(m.f * 100)} %</div>` : ''}
      ${open ? `<ul class="ings">${m.meal.ings.map(([id, q]) => `<li>${esc(scaledIng(id, q, m.done ? m.f : m.f))}</li>`).join('')}</ul>` : ''}
      <div class="actions">
        <button class="btn ${m.done ? 'ok' : 'main'}" data-act="done" data-v="${m.slot.id}">${m.done ? '✓ Hecha' : 'Hecha'}</button>
        <button class="btn ghost" data-act="surprise" data-v="${m.slot.id}" ${m.done ? 'disabled' : ''}> Sorpréndeme</button>
        <button class="btn link" data-act="ings" data-v="${m.slot.id}">${open ? 'Ocultar' : 'Ingredientes'}</button>
      </div></article>`;
  }).join('');

  const free = d.free.map(f => `<li><span>${esc(f.t)}</span><em>${fmt(f.k)} kcal · ${Math.round(f.p)} g</em><button class="x" data-act="delfree" data-v="${f.id}" aria-label="Quitar">✕</button></li>`).join('');
  const pend = ui.pending ? `<div class="pending"><p>No conozco «${esc(ui.pending.join(' + '))}». Pon una estimación (aprox.) y la apunto:</p>
      <div class="row"><input id="pendK" type="number" inputmode="numeric" placeholder="kcal"><input id="pendP" type="number" inputmode="decimal" placeholder="g proteína">
      <button class="btn main" data-act="addmanual">Apuntar</button></div></div>` : '';
  const quick = ['una caña', 'dos croquetas', 'pincho de tortilla', 'un café con leche', 'plato de cocido', 'bocadillo de jamón']
    .map(q => `<button class="chip sm" data-act="quick" data-v="${esc(q)}">${esc(q)}</button>`).join('');

  return `
  <header class="top"><div><p class="eyebrow">${date === today ? 'Hoy' : 'Día'}</p><h1>${fechaLarga(date)}</h1></div></header>
  ${seg}<div class="strip">${strip}</div>
  <section class="card summary">
    ${bar('Calorías', c.eatK, T.kcal, 'k', 'kcal')}
    ${bar('Proteína', c.eatP, T.prot, 'p', 'g')}
    <p class="sub">Con lo que te queda del menú llegarías a <b>${fmt(c.projK)} kcal</b> y <b>${Math.round(c.projP)} g</b> de proteína.</p>
    ${hint}
  </section>
  ${cards}
  <button class="btn wide ghost" data-act="newday"> Menú nuevo para este día</button>
  <section class="card free">
    <h2> Comida libre</h2>
    <p class="sub">¿Has comido algo fuera del menú? Escríbelo normal, por ejemplo «dos croquetas y una caña», y lo calculo.</p>
    <div class="row"><input id="freeInput" type="text" list="foodlist" placeholder="¿Qué has comido?" autocomplete="off" enterkeyhint="done"><button class="btn main" data-act="addfree">Añadir</button></div>
    <datalist id="foodlist">${FOODS.map(f => `<option value="${esc(f.n.replace(/ \(.*\)/, ''))}">`).join('')}</datalist>
    <div class="chips">${quick}</div>
    ${pend}
    ${free ? `<ul class="freelist">${free}</ul>` : ''}
  </section>
  <p class="foot">Valores aproximados. Para ti: ${fmt(T.kcal)} kcal y ${T.prot} g de proteína al día.</p>`;
}

function viewGym() {
  if (!ui.gymDay) ui.gymDay = todaysRoutine();
  const r = ROUTINE.find(x => x.id === ui.gymDay);
  const seg = `<div class="seg"><button class="${ui.gymView === 'rutina' ? 'on' : ''}" data-act="gview" data-v="rutina">Rutina</button><button class="${ui.gymView === 'progreso' ? 'on' : ''}" data-act="gview" data-v="progreso">Progreso</button></div>`;
  if (ui.gymView === 'progreso') return `
    <header class="top"><div><p class="eyebrow">Gimnasio</p><h1>Mi progreso</h1></div></header>${seg}${viewProgreso()}`;

  const days = ROUTINE.map(x => `<button class="chip day ${x.id === r.id ? 'on' : ''}" data-act="gday" data-v="${x.id}"><small>${DIAS[x.dow - 1]}</small><b>${esc(x.short)}</b></button>`).join('');
  const t = iso(new Date());
  const doneCount = r.ex.filter(e => logToday(e.id)).length;
  const exs = r.ex.map(e => {
    if (e.bw) {
      const done = logToday(e.id);
      return `<article class="card ex ${done ? 'saved' : ''}"><div class="eh"><div><h3>${esc(e.n)}</h3><p class="sub">${esc(e.sets)}${e.tip ? ' · ' + esc(e.tip) : ''}</p></div>
        <button class="btn ${done ? 'ok' : 'main'} sm" data-act="bwdone" data-v="${e.id}">${done ? '✓' : 'Hecho'}</button></div></article>`;
    }
    const today = logToday(e.id), last = lastLog(e.id, today ? t : null) || lastLog(e.id);
    const val = today ? today.w : (last ? last.w : '');
    const prevHint = last ? `Última vez: <b>${kgText(last.w)}</b> (${agoText(last.d)})` : 'Primera vez: pon el peso con el que empiezas';
    return `<article class="card ex ${today ? 'saved' : ''}" data-ex="${e.id}">
      <div class="eh"><div><h3>${esc(e.n)}</h3><p class="sub">${esc(e.sets)}</p></div>
        ${e.main ? `<button class="chip sm" data-act="chartof" data-v="${e.id}">Ver progreso</button>` : ''}</div>
      ${e.tip ? `<p class="tip">${esc(e.tip)}</p>` : ''}
      <div class="wrow">
        <button class="step" data-act="wminus" data-v="${e.id}" data-s="${e.step}" aria-label="Menos">−</button>
        <label class="wbox"><input type="number" inputmode="decimal" step="${e.step}" value="${val}" placeholder="0" data-wi="${e.id}"><span>kg</span></label>
        <button class="step" data-act="wplus" data-v="${e.id}" data-s="${e.step}" aria-label="Más">+</button>
        <button class="btn ${today ? 'ok' : 'main'}" data-act="wsave" data-v="${e.id}">${today ? '✓ Guardado' : 'Guardar'}</button>
      </div>
      <p class="sub hint">${prevHint}</p>${coachBlock(e, !!today)}</article>`;
  }).join('');

  return `<header class="top"><div><p class="eyebrow">Gimnasio</p><h1>${esc(r.title)}</h1></div><span class="pill big">${doneCount}/${r.ex.length}</span></header>
    ${seg}${coachCard(true)}<div class="strip days5">${days}</div>${exs}
    <p class="foot">Si el peso ya está bien, solo toca «Guardar». Se rellena solo con el último que usaste.</p>`;
}

function mainExercises() {
  const out = [];
  for (const r of ROUTINE) for (const e of r.ex) if (e.main) out.push(e);
  return out;
}
function viewProgreso() {
  const mains = mainExercises();
  if (!ui.chart) { ui.chart = (mains.find(e => (S.logs[e.id] || []).length) || mains[0]).id; }
  const ex = mains.find(e => e.id === ui.chart);
  const arr = S.logs[ui.chart] || [];
  const chips = mains.map(e => `<button class="chip sm ${e.id === ui.chart ? 'on' : ''}" data-act="chartsel" data-v="${e.id}">${esc(e.n.replace(/ \(.*\)/, ''))}</button>`).join('');
  let stats = '';
  if (arr.length) {
    const first = arr[0].w, lastW = arr[arr.length - 1].w, best = Math.max(...arr.map(a => a.w)), diff = Math.round((lastW - first) * 10) / 10;
    stats = `<div class="stats"><div><small>Actual</small><b>${kgText(lastW)}</b></div><div><small>Mejor</small><b>${kgText(best)}</b></div><div><small>Desde el inicio</small><b class="${diff >= 0 ? 'up' : 'down'}">${diff > 0 ? '+' : ''}${kgText(diff)}</b></div></div>`;
  }
  return `${coachCard(false)}<div class="chips scroll">${chips}</div>
    <section class="card"><h2>${esc(ex.n)}</h2>${chartSVG(ui.chart)}${stats}</section>${bodyWeightCard()}`;
}

function viewCompra() {
  const wk = addDays(weekStart(iso(new Date())), ui.shopWeek * 7);
  const groups = shoppingList(wk);
  const end = addDays(wk, 6), a = fromIso(wk), b = fromIso(end);
  const range = `${a.getDate()} ${MESES[a.getMonth()].slice(0, 3)} – ${b.getDate()} ${MESES[b.getMonth()].slice(0, 3)}`;
  let total = 0, got = 0;
  const html = Object.keys(CAT).filter(c => groups[c]).map(c => `<section class="card"><h2>${CAT[c]}</h2><ul class="shop">${groups[c].map(it => {
    const k = wk + '|' + it.id, on = !!S.shop[k]; total++; if (on) got++;
    const qt = qtyText(it);
    return `<li class="${on ? 'on' : ''}"><label><input type="checkbox" data-shop="${k}" ${on ? 'checked' : ''}><span class="cb"></span><span class="nm">${it.u === 'ud' ? esc(qt) : esc(it.name)}</span>${it.u === 'ud' ? '' : `<em>${esc(qt)}</em>`}</label></li>`;
  }).join('')}</ul></section>`).join('');
  return `<header class="top"><div><p class="eyebrow">Lista de la compra</p><h1>${range}</h1></div><span class="pill big">${got}/${total}</span></header>
    <div class="seg"><button class="${ui.shopWeek === 0 ? 'on' : ''}" data-act="swk" data-v="0">Esta semana</button><button class="${ui.shopWeek === 1 ? 'on' : ''}" data-act="swk" data-v="1">Próxima semana</button></div>
    <p class="sub pad">Se genera sola con los menús de la semana. Si cambias un menú, la lista se actualiza.</p>
    ${html}
    <div class="two"><button class="btn ghost" data-act="shopcopy"> Copiar lista</button><button class="btn ghost" data-act="shopclear">Desmarcar todo</button></div>`;
}

function viewAjustes() {
  const T = S.settings;
  return `<header class="top"><div><p class="eyebrow">Ajustes</p><h1>Tus objetivos</h1></div><button class="chip sm" data-act="go" data-v="hoy">← Inicio</button></header>
  <section class="card"><label class="fld">Tu nombre (para saludarte)<input id="sName" type="text" value="${esc(T.name || '')}" placeholder="Opcional"></label>
    <button class="btn ghost wide" data-act="savename">Guardar nombre</button></section>
  <section class="card">
    <label class="fld">Calorías al día<input id="sKcal" type="number" inputmode="numeric" value="${T.kcal}"></label>
    <label class="fld">Proteína al día (g)<input id="sProt" type="number" inputmode="numeric" value="${T.prot}"></label>
    <p class="sub">Los menús nuevos se montan con estos objetivos.</p>
    <button class="btn main wide" data-act="savesettings">Guardar objetivos</button>
  </section>
  <section class="card"><h2>Aspecto</h2>
    <div class="seg"><button class="${T.theme === 'auto' ? 'on' : ''}" data-act="theme" data-v="auto">Auto</button><button class="${T.theme === 'light' ? 'on' : ''}" data-act="theme" data-v="light">Claro</button><button class="${T.theme === 'dark' ? 'on' : ''}" data-act="theme" data-v="dark">Oscuro</button></div>
  </section>
  <section class="card"><h2>Tus datos</h2>
    <p class="sub">Todo se guarda solo en este navegador. Haz una copia de vez en cuando por si cambias de móvil.</p>
    <div class="two"><button class="btn ghost" data-act="export"> Guardar copia</button><button class="btn ghost" data-act="import"> Recuperar copia</button></div>
    <input type="file" id="importFile" accept="application/json" hidden>
    <button class="btn link danger" data-act="reset">Borrar todos los datos</button>
  </section>`;
}

/* ---------- tema ---------- */
function applyTheme() {
  const t = S.settings.theme;
  const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const m = $('meta[name=theme-color]'); if (m) m.content = dark ? '#150d11' : '#f6e9e6';
}

/* ---------- toast ---------- */
let toastT;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2400);
}

function go(tab, sub) {
  ui.tab = tab; if (sub) Object.assign(ui, sub);
  render(); window.scrollTo(0, 0);
}

/* =========================================================
   EVENTOS (delegación)
   ========================================================= */
document.addEventListener('click', e => {
  const tabBtn = e.target.closest('.tabbar button');
  if (tabBtn) { go(tabBtn.dataset.tab); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, v = b.dataset.v, date = ui.date;
  if (ACT[act]) { ACT[act](v, b, e); return; }
  switch (act) {
    case 'dview': ui.dietView = v; render(); break;
    case 'date': ui.date = v; ui.openMeal = null; ui.pending = null; render(); break;
    case 'done': toggleDone(date, v); break;
    case 'surprise': surprise(date, v); break;
    case 'ings': ui.openMeal = ui.openMeal === date + v ? null : date + v; render(); break;
    case 'newday': newDayMenu(date); break;
    case 'addfree': addFree(date); break;
    case 'addmanual': addManual(date); break;
    case 'quick': { const i = $('#freeInput'); i.value = v; i.focus(); break; }
    case 'delfree': { const d = dayData(date); d.free = d.free.filter(f => f.id !== v); save(); render(); break; }
    case 'gday': ui.gymDay = v; render(); break;
    case 'gview': ui.gymView = v; render(); break;
    case 'chartof': ui.chart = v; ui.gymView = 'progreso'; render(); window.scrollTo(0, 0); break;
    case 'chartsel': ui.chart = v; render(); break;
    case 'wminus': case 'wplus': {
      const inp = $(`[data-wi="${v}"]`), s = parseFloat(b.dataset.s) || 2.5;
      const cur = parseFloat(inp.value) || 0;
      inp.value = Math.max(0, Math.round((cur + (act === 'wplus' ? s : -s)) * 100) / 100);
      const sv = $(`[data-act="wsave"][data-v="${v}"]`); sv.textContent = 'Guardar'; sv.className = 'btn main'; sv.closest('.ex').classList.remove('saved');
      break;
    }
    case 'wsave': {
      const inp = $(`[data-wi="${v}"]`), w = parseFloat(inp.value.replace(',', '.'));
      if (!(w >= 0) || inp.value === '') { inp.focus(); toast('Pon el peso primero'); break; }
      saveWeight(v, w); render(); toast(`${kgText(w)} guardados ✓`); break;
    }
    case 'bwdone': { const t = iso(new Date()), arr = S.logs[v] = S.logs[v] || []; const i = arr.findIndex(l => l.d === t); if (i >= 0) arr.splice(i, 1); else arr.push({ d: t, w: 0 }); save(); render(); break; }
    case 'swk': ui.shopWeek = +v; render(); break;
    case 'shopclear': { const wk = addDays(weekStart(iso(new Date())), ui.shopWeek * 7); for (const k of Object.keys(S.shop)) if (k.startsWith(wk + '|')) delete S.shop[k]; save(); render(); break; }
    case 'shopcopy': {
      const wk = addDays(weekStart(iso(new Date())), ui.shopWeek * 7), g = shoppingList(wk);
      const txt = Object.keys(CAT).filter(c => g[c]).map(c => `${CAT[c].toUpperCase()}\n` + g[c].map(it => `- ${it.u === 'ud' ? qtyText(it) : it.name + ': ' + qtyText(it)}`).join('\n')).join('\n\n');
      if (navigator.share) navigator.share({ title: 'Lista de la compra', text: txt }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast('Lista copiada '));
      break;
    }
    case 'savesettings': {
      const k = parseInt($('#sKcal').value), p = parseInt($('#sProt').value);
      if (k >= 1200 && k <= 4500 && p >= 40 && p <= 250) { S.settings.kcal = k; S.settings.prot = p; save(); toast('Objetivos guardados'); render(); }
      else toast('Revisa los números');
      break;
    }
    case 'theme': S.settings.theme = v; save(); applyTheme(); render(); break;
    case 'export': {
      const blob = new Blob([JSON.stringify(S)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `mi-plan-copia-${iso(new Date())}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000); break;
    }
    case 'import': $('#importFile').click(); break;
    case 'reset': if (confirm('¿Seguro? Se borrarán menús, pesos y ajustes de este navegador.')) { S = DEFAULTS(); save(); ui.gymDay = null; ui.chart = null; applyTheme(); render(); toast('Datos borrados'); } break;
  }
});

document.addEventListener('change', e => {
  const sh = e.target.dataset && e.target.dataset.shop;
  if (sh) { if (e.target.checked) S.shop[sh] = true; else delete S.shop[sh]; save(); render(); return; }
  if (e.target.id === 'importFile' && e.target.files[0]) {
    const r = new FileReader();
    r.onload = () => { try { const d = JSON.parse(r.result); S = mergeState(d); save(); applyTheme(); render(); toast('Copia recuperada ✓'); } catch (er) { toast('Ese archivo no es válido'); } };
    r.readAsText(e.target.files[0]);
  }
});

document.addEventListener('input', e => {
  if (e.target.dataset && e.target.dataset.keep) ui.keep[e.target.dataset.keep] = e.target.value;
  // si cambias el peso a mano, el botón vuelve a “Guardar”
  const id = e.target.dataset && e.target.dataset.wi;
  if (id) { const sv = $(`[data-act="wsave"][data-v="${id}"]`); if (sv) { sv.textContent = 'Guardar'; sv.className = 'btn main'; sv.closest('.ex').classList.remove('saved'); } }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'freeInput') { e.preventDefault(); addFree(ui.date); }
  if (e.key === 'Enter' && (e.target.id === 'pendK' || e.target.id === 'pendP')) { e.preventDefault(); addManual(ui.date); }
});

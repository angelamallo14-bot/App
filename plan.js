/* =========================================================
   PLAN: calendario, tareas, cuenta atrás de Bali y tablero
   ========================================================= */
'use strict';

const CATS = { gym: ['💪', 'Gym'], cli: ['💼', 'Clientes'], bali: ['✈️', 'Bali'], yo: ['🌸', 'Yo'], food: ['🍽️', 'Comida'] };

function BOARD_SEED() {
  return [
    { id: 'b1', type: 'text', t: 'Bali · 12 de enero ✈️', c: 1 },
    { id: 'b2', type: 'text', t: 'Glúteo de acero 🍑', c: 2 },
    { id: 'b3', type: 'text', t: 'Un cliente nuevo cada semana', c: 3 },
    { id: 'b4', type: 'text', t: 'Despertar a las 8:30 y que me guste 🌅', c: 4 },
    { id: 'b5', type: 'text', t: 'Poquito a poco, pero todos los días', c: 5 }
  ];
}

/* ---------- Bali: lista de tareas con fechas límite relativas al viaje ---------- */
const BALI_LIST = [
  ['Documentos y dinero', [
    ['Vuelos y alojamiento de las primeras noches confirmados', 30],
    ['Pasaporte en vigor (con margen de validez para el viaje)', 28],
    ['Mirar los requisitos de entrada actuales de Indonesia (visado, formulario online y tasa turística)', 21],
    ['Seguro de viaje contratado', 21],
    ['Permiso de conducir internacional si vas a alquilar moto', 21],
    ['Avisar al banco y llevar una tarjeta sin comisiones + algo de efectivo', 7],
    ['Copias digitales de pasaporte, billetes y seguro', 7],
    ['eSIM o plan de datos para el móvil', 7]
  ]],
  ['Salud', [
    ['Mirar con tu médico o un centro de vacunación internacional qué necesitas', 30],
    ['Botiquín: protector solar, repelente, rehidratación, antidiarreico', 7]
  ]],
  ['Trabajo y clientes (RUNMODE)', [
    ['Avisar de tus fechas fuera y dejar un plan de contacto', 14],
    ['Programar seguimientos de leads para antes de irte', 10],
    ['Respuesta automática de correo y mensajes preparada', 3]
  ]],
  ['Cuerpo y rutina', [
    ['Plan de entreno para Bali (bandas, cuerpo libre o gimnasio de allí)', 7],
    ['Descargar mapas sin conexión y apps de transporte', 5]
  ]],
  ['Última semana', [
    ['Maleta hecha', 2],
    ['Cargadores, powerbank y documentos en la mochila de mano', 1]
  ]]
];
const BALI_PACK = ['Ropa ligera y bañadores', 'Chanclas y calzado cómodo', 'Impermeable ligero (enero es temporada de lluvias)', 'Protector solar y repelente', 'Bandas de resistencia', 'Cargador, powerbank y auriculares', 'Bolsa estanca para el móvil', 'Botiquín básico'];

function baliDays() { return Math.ceil((fromIso(S.bali.date) - fromIso(iso(new Date()))) / 86400000); }
function baliItems() {
  const out = [];
  BALI_LIST.forEach(([g, list], gi) => list.forEach(([t, off], i) => out.push({ id: `${gi}.${i}`, g, t, d: addDays(S.bali.date, -off) })));
  for (const x of S.bali.extra) out.push({ id: x.id, g: 'Mis cosas', t: x.t, d: x.d || null, custom: true });
  return out;
}
function baliProgress() { const it = baliItems(); const done = it.filter(i => S.bali.checks[i.id]).length; return { done, total: it.length, pct: it.length ? Math.round(done / it.length * 100) : 0 }; }

/* ---------- agenda ---------- */
function autoItems(date) {
  const out = [], dow = (fromIso(date).getDay() + 6) % 7 + 1;
  const r = ROUTINE.find(x => x.dow === dow);
  if (r) out.push({ icon: '💪', t: `Gym · ${r.short}`, go: ['gym', { gymDay: r.id, gymView: 'rutina' }] });
  if (date === S.bali.date) out.push({ icon: '✈️', t: '¡Día de Bali!', go: ['plan', { planView: 'bali' }] });
  for (const i of baliItems()) if (i.d === date && !S.bali.checks[i.id]) out.push({ icon: '🌴', t: i.t, go: ['plan', { planView: 'bali' }] });
  for (const l of S.leads) if (l.next === date && !['ganado', 'perdido'].includes(l.stage)) out.push({ icon: '💼', t: `Seguimiento: ${l.name}`, go: ['clientes'] });
  return out;
}
function userItems(date) { return S.items.filter(i => i.d === date).sort((a, b) => (a.time || '99').localeCompare(b.time || '99')); }

function itemRow(i) {
  const c = CATS[i.cat] || CATS.yo;
  return `<li class="it ${i.done ? 'on' : ''}"><label><input type="checkbox" data-itm="${i.id}" ${i.done ? 'checked' : ''}><span class="cb"></span>
    <span class="nm">${c[0]} ${esc(i.t)}${i.time ? `<small class="when">${i.time}</small>` : ''}</span></label>
    <button class="x" data-act="delitem" data-v="${i.id}" aria-label="Borrar">✕</button></li>`;
}

function calendarHTML() {
  const today = iso(new Date());
  if (!ui.calMonth) ui.calMonth = today.slice(0, 8) + '01';
  if (!ui.selDay) ui.selDay = today;
  const first = fromIso(ui.calMonth), start = weekStart(ui.calMonth);
  const title = `${MESES[first.getMonth()]} ${first.getFullYear()}`;
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = addDays(start, i), inM = fromIso(d).getMonth() === first.getMonth();
    if (i >= 35 && !inM) break;
    const u = userItems(d), a = autoItems(d), dots = [];
    if (u.length) dots.push('u'); if (a.some(x => x.icon === '💪')) dots.push('g'); if (a.some(x => ['✈️', '🌴'].includes(x.icon))) dots.push('b'); if (a.some(x => x.icon === '💼')) dots.push('c');
    cells += `<button class="cell ${inM ? '' : 'out'} ${d === today ? 'today' : ''} ${d === ui.selDay ? 'sel' : ''}" data-act="selday" data-v="${d}"><span>${fromIso(d).getDate()}</span><i>${d === S.bali.date ? '✈️' : dots.slice(0, 3).map(k => `<b class="dot ${k}"></b>`).join('')}</i></button>`;
  }
  return `<section class="card cal"><div class="calh"><button class="chip sm" data-act="calprev" aria-label="Mes anterior">‹</button><h2>${title}</h2><button class="chip sm" data-act="calnext" aria-label="Mes siguiente">›</button></div>
    <div class="dow">${DIAS.map(d => `<small>${d[0]}</small>`).join('')}</div><div class="grid">${cells}</div>
    <p class="legend"><b class="dot u"></b> tus cosas <b class="dot g"></b> gym <b class="dot c"></b> clientes <b class="dot b"></b> Bali</p></section>`;
}

function viewAgenda() {
  const today = iso(new Date());
  const sel = ui.selDay || today;
  const u = userItems(sel), a = autoItems(sel);
  const autoHtml = a.map((x, i) => `<li class="it auto"><button class="nm" data-act="autogo" data-v="${i}">${x.icon} ${esc(x.t)} <small class="when">ver →</small></button></li>`).join('');
  const cats = Object.entries(CATS).map(([k, [e, n]]) => `<button class="chip sm ${ui.formCat === k ? 'on' : ''}" data-act="fcat" data-v="${k}">${e} ${n}</button>`).join('');
  const over = S.items.filter(i => i.kind === 'task' && !i.done && i.d && i.d < today);
  const inbox = S.items.filter(i => i.kind === 'task' && !i.done && !i.d);
  return `${calendarHTML()}
  <section class="card"><h2>${sel === today ? 'Hoy' : fechaLarga(sel)}</h2>
    <ul class="shop its">${autoHtml}${u.map(itemRow).join('')}</ul>${!a.length && !u.length ? '<p class="sub">Nada apuntado. Un día libre 🌸</p>' : ''}</section>
  <section class="card"><h2>Añadir</h2>
    <div class="seg slim"><button class="${ui.formKind === 'ev' ? 'on' : ''}" data-act="fkind" data-v="ev">📅 Evento</button><button class="${ui.formKind === 'task' ? 'on' : ''}" data-act="fkind" data-v="task">✅ Tarea</button></div>
    <input id="fTitle" data-keep="fTitle" type="text" placeholder="${ui.formKind === 'ev' ? 'Ej: Dentista' : 'Ej: Mandar presupuesto'}" enterkeyhint="done">
    <div class="row"><input id="fDate" data-keep="fDate" type="date" value="${sel}">${ui.formKind === 'ev' ? '<input id="fTime" data-keep="fTime" type="time">' : ''}</div>
    <div class="chips">${cats}</div>
    <button class="btn main wide" data-act="additem">Añadir</button>
    ${ui.formKind === 'task' ? '<p class="sub">Si dejas la fecha vacía va a «Pendientes sin fecha».</p>' : ''}</section>
  ${over.length ? `<section class="card warncard"><h2>⏰ Atrasadas</h2><ul class="shop its">${over.map(itemRow).join('')}</ul></section>` : ''}
  ${inbox.length ? `<section class="card"><h2>📝 Pendientes sin fecha</h2><ul class="shop its">${inbox.map(itemRow).join('')}</ul></section>` : ''}`;
}

function viewBali() {
  const n = baliDays(), p = baliProgress(), today = iso(new Date());
  const d = fromIso(S.bali.date);
  const count = n > 0 ? `<b class="big">${n}</b><span>días para Bali</span>` : n === 0 ? `<b class="big">🌴</b><span>¡Hoy sales a Bali!</span>` : `<b class="big">🌺</b><span>¡Disfrútalo! Llevas ${-n} días allí o de vuelta</span>`;
  const groups = {};
  for (const i of baliItems()) (groups[i.g] = groups[i.g] || []).push(i);
  const html = Object.entries(groups).map(([g, list]) => `<section class="card"><h2>${esc(g)}</h2><ul class="shop its">${list.map(i => {
    const on = !!S.bali.checks[i.id], late = !on && i.d && i.d < today;
    return `<li class="it ${on ? 'on' : ''}"><label><input type="checkbox" data-bali="${i.id}" ${on ? 'checked' : ''}><span class="cb"></span><span class="nm">${esc(i.t)}${i.d ? `<small class="when ${late ? 'late' : ''}">${late ? 'atrasada · ' : 'antes del '}${fromIso(i.d).getDate()} ${MESES[fromIso(i.d).getMonth()].slice(0, 3)}</small>` : ''}</span></label>${i.custom ? `<button class="x" data-act="delbali" data-v="${i.id}">✕</button>` : ''}</li>`;
  }).join('')}</ul></section>`).join('');
  const pack = BALI_PACK.map((t, i) => `<li class="it ${S.bali.pack[i] ? 'on' : ''}"><label><input type="checkbox" data-pack="${i}" ${S.bali.pack[i] ? 'checked' : ''}><span class="cb"></span><span class="nm">${esc(t)}</span></label></li>`).join('');
  return `<section class="card hero bali"><div class="cnt">${count}</div>
      <p class="hsub">${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}</p>
      <div class="track light"><i style="width:${p.pct}%"></i></div><p class="hsub">${p.done} de ${p.total} cosas listas · ${p.pct} %</p>
      <label class="datepick">Cambiar fecha<input type="date" data-act="balidate" value="${S.bali.date}"></label></section>
    ${html}
    <section class="card"><h2>➕ Añadir cosa a la lista</h2><div class="row"><input id="bNew" data-keep="bNew" type="text" placeholder="Ej: Reservar masaje" enterkeyhint="done"><button class="btn main" data-act="addbali">Añadir</button></div></section>
    <section class="card"><h2>🧳 Maleta</h2><ul class="shop its">${pack}</ul><p class="sub">Los enchufes de Indonesia son del mismo tipo que los de España, no necesitas adaptador.</p></section>
    <section class="card tipcard"><h2>💪 Gym en Bali</h2><p class="sub">Haz la última semana antes de viajar con pesos moderados para llegar fresca. Allí, 3 días de cuerpo libre o bandas (puentes de glúteo, zancadas, hip thrust con mochila) mantienen lo que has ganado. Y come proteína en cada comida.</p></section>`;
}

/* ---------- tablero tipo Pinterest ---------- */
function viewBoard() {
  const tiles = S.board.map(b => b.type === 'img'
    ? `<figure class="tile img" data-act="delpin" data-v="${b.id}"><img src="${b.src}" alt="" loading="lazy"></figure>`
    : `<figure class="tile txt c${b.c || 1}" data-act="delpin" data-v="${b.id}"><p>${esc(b.t)}</p></figure>`).join('');
  return `<section class="card"><h2>Mi tablero ✨</h2><p class="sub">Fotos y frases que te motivan. Toca una para borrarla.</p>
    <div class="row"><label class="btn ghost filebtn">📷 Añadir foto<input type="file" accept="image/*" id="pinFile" hidden></label></div>
    <div class="row"><input id="pinText" data-keep="pinText" type="text" placeholder="Escribe una meta o frase…" enterkeyhint="done"><button class="btn main" data-act="addpin">Añadir</button></div></section>
    <div class="masonry">${tiles}</div>`;
}

function viewPlan() {
  const seg = `<div class="seg"><button class="${ui.planView === 'agenda' ? 'on' : ''}" data-act="pview" data-v="agenda">Agenda</button><button class="${ui.planView === 'bali' ? 'on' : ''}" data-act="pview" data-v="bali">Bali ✈️</button><button class="${ui.planView === 'tablero' ? 'on' : ''}" data-act="pview" data-v="tablero">Tablero</button></div>`;
  const body = ui.planView === 'bali' ? viewBali() : ui.planView === 'tablero' ? viewBoard() : viewAgenda();
  const t = { agenda: 'Mi agenda', bali: 'Operación Bali', tablero: 'Mi tablero' }[ui.planView];
  return `<header class="top"><div><p class="eyebrow">Plan</p><h1>${t}</h1></div></header>${seg}${body}`;
}

/* ---------- acciones ---------- */
Object.assign(ACT, {
  pview: v => { ui.planView = v; render(); },
  selday: v => { ui.selDay = v; delete ui.keep.fDate; render(); },
  calprev: () => { const d = fromIso(ui.calMonth); d.setMonth(d.getMonth() - 1); ui.calMonth = iso(d); render(); },
  calnext: () => { const d = fromIso(ui.calMonth); d.setMonth(d.getMonth() + 1); ui.calMonth = iso(d); render(); },
  fkind: v => { ui.formKind = v; render(); },
  fcat: v => { ui.formCat = v; render(); },
  autogo: v => { const x = autoItems(ui.selDay || iso(new Date()))[+v]; if (x && x.go) go(x.go[0], x.go[1]); },
  additem: () => {
    const t = ($('#fTitle').value || '').trim(); if (!t) { $('#fTitle').focus(); return; }
    const d = $('#fDate').value || '';
    if (ui.formKind === 'ev' && !d) { toast('Pon una fecha'); return; }
    S.items.push({ id: uid(), kind: ui.formKind, t, d, time: ($('#fTime') || {}).value || '', cat: ui.formCat, done: false });
    delete ui.keep.fTitle; delete ui.keep.fTime; delete ui.keep.fDate;
    if (d) ui.selDay = d;
    save(); render(); toast('Apuntado ✔');
  },
  delitem: v => { S.items = S.items.filter(i => i.id !== v); save(); render(); },
  addbali: () => { const t = ($('#bNew').value || '').trim(); if (!t) return; S.bali.extra.push({ id: 'x' + uid(), t }); delete ui.keep.bNew; save(); render(); },
  delbali: v => { S.bali.extra = S.bali.extra.filter(x => x.id !== v); delete S.bali.checks[v]; save(); render(); },
  addpin: () => { const t = ($('#pinText').value || '').trim(); if (!t) return; S.board.unshift({ id: uid(), type: 'text', t, c: 1 + Math.floor(Math.random() * 5) }); delete ui.keep.pinText; save(); render(); },
  delpin: v => { if (confirm('¿Quitar esta del tablero?')) { S.board = S.board.filter(b => b.id !== v); save(); render(); } }
});

document.addEventListener('change', e => {
  const t = e.target, ds = t.dataset || {};
  if (ds.itm) { const it = S.items.find(i => i.id === ds.itm); if (it) { it.done = t.checked; save(); render(); } }
  if (ds.bali) { if (t.checked) S.bali.checks[ds.bali] = true; else delete S.bali.checks[ds.bali]; save(); render(); }
  if (ds.pack !== undefined) { if (t.checked) S.bali.pack[ds.pack] = true; else delete S.bali.pack[ds.pack]; save(); render(); }
  if (ds.act === 'balidate' && t.value) { S.bali.date = t.value; save(); render(); toast('Fecha cambiada'); }
  if (t.id === 'pinFile' && t.files[0]) addPhoto(t.files[0]);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const m = { fTitle: 'additem', bNew: 'addbali', pinText: 'addpin' }[e.target.id];
  if (m) { e.preventDefault(); ACT[m](); }
});

/* Reduce la foto antes de guardarla (así cabe en el móvil) */
function addPhoto(file) {
  if (S.board.filter(b => b.type === 'img').length >= 24) { toast('Máximo 24 fotos'); return; }
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const m = 560, k = Math.min(1, m / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    S.board.unshift({ id: uid(), type: 'img', src: c.toDataURL('image/jpeg', 0.72) });
    save(); render(); toast('Foto añadida 📷');
  };
  img.onerror = () => toast('No pude leer esa foto');
  img.src = url;
}

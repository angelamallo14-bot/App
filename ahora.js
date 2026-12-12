/* =========================================================
   AHORA TOCA · VACIAR LA CABEZA · SUPLEMENTOS
   ========================================================= */
'use strict';

/* ---------- suplementos ---------- */
const SUPPS = [
  ['hierro', '💊', 'Hierro', 'mañana', 'Mejor con vitamina C (naranja, kiwi) y lejos del café o el té (1 hora). Pregunta a tu médico por la dosis.'],
  ['magnesio', '🌙', 'Magnesio', 'noche', 'Tómalo por la noche, antes de dormir. Pregunta a tu médico por la dosis.']
];
const suppsToday = () => (S.supps = S.supps || {}, S.supps[iso(new Date())] = S.supps[iso(new Date())] || {});
function suppDue() {
  const h = new Date().getHours(), t = suppsToday(), out = [];
  if (h < 14 && !t.hierro) out.push('hierro');
  if (h >= 19 && !t.magnesio) out.push('magnesio');
  return out.map(k => SUPPS.find(s => s[0] === k));
}
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.supp;
  if (k) { const t = suppsToday(); if (e.target.checked) t[k] = true; else delete t[k]; save(); render(); }
});

/* ---------- qué hago ahora ---------- */
function nextActions() {
  const h = new Date().getHours(), today = iso(new Date()), out = [], t = suppsToday();
  const add = (e, title, sub, a, btn = 'Hecho ✓') => out.push({ e, title, sub, a, btn });
  if (h < 14 && !t.hierro) add('💊', 'Tómate el hierro', SUPPS[0][4], { type: 'supp', k: 'hierro' });
  if (h >= 19 && !t.magnesio) add('🌙', 'Tómate el magnesio', SUPPS[1][4], { type: 'supp', k: 'magnesio' });
  const tasks = S.items.filter(i => !i.done && i.d && i.d <= today).sort((a, b) => a.d.localeCompare(b.d));
  if (tasks[0]) add((CATS[tasks[0].cat] || CATS.yo)[0], tasks[0].t, tasks[0].d < today ? 'Está atrasada. Quítatela de encima.' : 'Es para hoy.', { type: 'task', id: tasks[0].id });
  const lead = dueLeads()[0];
  if (lead) add('💼', `Escribe a ${lead.name}`, `${lead.biz ? lead.biz + ' · ' : ''}Toca seguimiento. Un mensaje corto vale.`, { type: 'lead', id: lead.id }, 'Contactada ✓');
  const win = { desayuno: [6, 11], comida: [13, 16], merienda: [17, 19], cena: [20, 23] };
  const dd = dayData(today), plan = planFor(today);
  for (const s of SLOTS) { const [a, b] = win[s.id]; if (h >= a && h <= b && !dd.done[s.id]) { add(s.e, `Toca ${s.n.toLowerCase()}: ${MEALS[plan[s.id]].name}`, `${MEALS[plan[s.id]].k} kcal · ${MEALS[plan[s.id]].p} g de proteína`, { type: 'meal', slot: s.id }, 'Ya comida ✓'); break; } }
  const r = ROUTINE.find(x => x.dow === (new Date().getDay() + 6) % 7 + 1);
  if (r && r.ex.some(e => !logToday(e.id))) add('💪', `Hoy toca gym: ${r.short}`, `${r.ex.length} ejercicios. Empieza por el primero y ya está.`, { type: 'go', tab: 'gym' }, 'Ir al gym →');
  const bi = baliItems().filter(i => !S.bali.checks[i.id] && i.d).sort((a, b) => a.d.localeCompare(b.d))[0];
  if (bi) add('🌴', bi.t, `Bali · antes del ${fromIso(bi.d).getDate()} de ${MESES[fromIso(bi.d).getMonth()]}`, { type: 'bali', id: bi.id });
  const due = iaDue().length, nl = iaNextLesson();
  if (due >= 3) add('🔁', `Repasa ${due} tarjetas de IA`, 'Cinco minutos de repaso espaciado y no se te olvida nada.', { type: 'go', tab: 'ia', sub: { iaView: 'review' } }, 'Repasar →');
  if (!iaStudiedToday() && nl) add('🎓', `10 minutos de IA: ${nl.t}`, 'Una lección al día te hace experta. Solo una.', { type: 'go', tab: 'ia', sub: { iaView: 'lesson', iaLesson: nl.id } }, 'Estudiar →');
  const hd = S.habits[today] || {}, hp = HABITS.find(([k]) => !hd[k]);
  if (hp) add(hp[1].split(' ')[0], hp[1].replace(/^\S+\s/, ''), 'Un hábito pequeño que suma al día.', { type: 'habit', k: hp[0] });
  if (h >= 22 || h < 5) add('😴', 'Ve cerrando el día', 'Móvil a cargar lejos de la cama y modo sueño activado.', { type: 'go', tab: 'sueno' }, 'Ver mi noche →');
  if (!out.length) add('🎉', 'Estás al día', 'No te queda nada urgente. Abre «Para ti» y haz un reto rápido.', { type: 'go', tab: 'feed' }, 'Ir a Para ti →');
  return out;
}

/* Hace la acción sin repintar nada. Devuelve true si cuenta como completada. */
function applyNext(a) {
  const today = iso(new Date());
  switch (a.type) {
    case 'supp': suppsToday()[a.k] = true; break;
    case 'task': { const i = S.items.find(x => x.id === a.id); if (i) i.done = true; break; }
    case 'lead': { const l = S.leads.find(x => x.id === a.id); if (l) { S.crm.contacts[today] = (S.crm.contacts[today] || 0) + 1; if (l.stage === 'nuevo') l.stage = 'contactado'; l.next = addDays(today, 3); } break; }
    case 'meal': { const c = computeDay(today), m = c.meals.find(x => x.slot.id === a.slot); dayData(today).done[a.slot] = { k: m.k, p: m.p, f: m.f }; break; }
    case 'bali': S.bali.checks[a.id] = true; break;
    case 'habit': (S.habits[today] = S.habits[today] || {})[a.k] = true; break;
    case 'go': go(a.tab, a.sub); return false;
  }
  save(); return true;
}

function ahoraHero() {
  const list = nextActions(), i = (ui.ahoraIdx || 0) % list.length, n = list[i];
  return `<section class="ahora"><div class="ahora-mesh"></div><p class="eyebrow">Ahora toca</p>
    <div class="ah-row"><span class="ah-e">${n.e}</span><div><h2>${esc(n.title)}</h2><p>${esc(n.sub)}</p></div></div>
    <div class="row"><button class="btn white" data-act="ahdo">${n.btn}</button>${list.length > 1 ? '<button class="btn glass2" data-act="ahnext">Otra cosa ›</button>' : ''}</div></section>`;
}

Object.assign(ACT, {
  ahdo: () => { const l = nextActions(), n = l[(ui.ahoraIdx || 0) % l.length]; if (applyNext(n.a)) { ui.ahoraIdx = 0; if (typeof xpGain === 'function') xpGain(n.a.type === 'supp' ? 8 : 15, true); render(); toast('¡Hecho! Siguiente 👇'); } },
  ahnext: () => { ui.ahoraIdx = (ui.ahoraIdx || 0) + 1; render(); }
});

/* ---------- vaciar la cabeza: texto desordenado → agenda ---------- */
const WD = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
function parseDump(text) {
  const today = iso(new Date()), tdow = (new Date().getDay() + 6) % 7;
  return text.split(/\n|;|,|\.(?=\s|$)|\by luego\b|\by despues\b/i).map(s => s.trim()).filter(s => s.length > 2).map(line => {
    let n = ' ' + norm(line) + ' ', d = '', time = '', t = line;
    const strip = re => { t = t.replace(new RegExp(re.source.replace(/[áéíóúñ]/g, c => ({ 'á': '[aá]', 'é': '[eé]', 'í': '[ií]', 'ó': '[oó]', 'ú': '[uú]', 'ñ': '[nñ]' }[c])), 'i'), ' '); };
    if (/\bpasado manana\b/.test(n)) { d = addDays(today, 2); strip(/pasado mañana/); }
    else if (/\bmanana\b/.test(n)) { d = addDays(today, 1); strip(/mañana/); }
    else if (/\bhoy\b|\besta noche\b|\besta tarde\b/.test(n)) { d = today; strip(/hoy|esta noche|esta tarde/); }
    else { const wi = WD.findIndex(w => new RegExp('\\b' + w + '\\b').test(n)); if (wi >= 0) { let diff = (wi - tdow + 7) % 7; if (diff === 0) diff = 7; d = addDays(today, diff); strip(new RegExp('(el |este )?' + WD[wi].replace('miercoles', 'miércoles').replace('sabado', 'sábado'))); }
      else { const m = n.match(/\b(?:el |dia )(\d{1,2})\b/); if (m) { const day = +m[1]; let dt = fromIso(today); dt.setDate(day); if (iso(dt) <= today) { dt = fromIso(today); dt.setMonth(dt.getMonth() + 1, day); } d = iso(dt); t = t.replace(/(el |d[ií]a )\d{1,2}/i, ' '); } } }
    const tm = n.match(/\ba las (\d{1,2})(?:[:.](\d{2}))?\b/);
    if (tm) { let hh = +tm[1]; if (hh <= 7) hh += 12; time = String(hh).padStart(2, '0') + ':' + (tm[2] || '00'); t = t.replace(/a las \d{1,2}([:.]\d{2})?( h(oras)?)?/i, ' '); if (!d) d = today; }
    else if (/esta noche/.test(n)) time = '21:00';
    t = t.replace(/^\s*(tengo que|tengo q|hay que|debo|necesito|acordarme de|recordar|y|que)\s+/i, '').replace(/\s+/g, ' ').replace(/^[\s,.\-–]+|[\s,.\-–]+$/g, '');
    if (!t) return null; t = t[0].toUpperCase() + t.slice(1);
    const cat = /gym|entren|pesas|gimnasio|correr/.test(n) ? 'gym' : /cliente|escrib|llamar|presupuesto|runmode|reunion|propuesta|email|correo/.test(n) ? 'cli' : /compr|super|cocin|comida|cena|desayun/.test(n) ? 'food' : /bali|maleta|vuelo|seguro|pasaporte|visado/.test(n) ? 'bali' : 'yo';
    return { id: uid(), t, d, time, cat, kind: time ? 'ev' : 'task' };
  }).filter(Boolean);
}
function dumpSheet(items) {
  let s = $('#sheet'); if (!s) { s = document.createElement('div'); s.id = 'sheet'; document.body.appendChild(s); }
  const preview = items ? `<ul class="dumplist">${items.map(i => `<li><span>${(CATS[i.cat] || CATS.yo)[0]}</span><div><b>${esc(i.t)}</b><small>${i.d ? fechaLarga(i.d) : 'Sin fecha'}${i.time ? ' · ' + i.time : ''}</small></div><button class="x" data-act="dumprm" data-v="${i.id}">✕</button></li>`).join('')}</ul>
    <button class="btn white wide" data-act="dumpadd">Añadir ${items.length} a mi agenda</button>` : '';
  s.className = 'sheet show';
  s.innerHTML = `<div class="sheetin"><div class="grab"></div><div class="top"><h2>🧠 Vaciar la cabeza</h2><button class="x" data-act="dumpclose">✕</button></div>
    <p class="sub">Escribe todo lo que tienes en la cabeza, tal cual, separado por comas o en líneas. Yo lo ordeno: fechas, horas y categorías.</p>
    <textarea id="dumpText" rows="5" placeholder="Ej: llamar al dentista mañana, comprar proteína, escribir a Marta el viernes, entrenar a las 6">${esc(ui.dumpRaw || '')}</textarea>
    <button class="btn main wide" data-act="dumpgo">✨ Ordenar</button>${preview}</div>`;
}
Object.assign(ACT, {
  dump: () => { ui.dumpRaw = ''; ui.dumpItems = null; dumpSheet(null); },
  dumpgo: () => { const raw = $('#dumpText').value; ui.dumpRaw = raw; ui.dumpItems = parseDump(raw); if (!ui.dumpItems.length) { toast('Escribe algo primero'); return; } dumpSheet(ui.dumpItems); },
  dumprm: v => { ui.dumpItems = ui.dumpItems.filter(i => i.id !== v); dumpSheet(ui.dumpItems.length ? ui.dumpItems : null); },
  dumpadd: () => { ui.dumpItems.forEach(i => S.items.push({ ...i, done: false })); const n = ui.dumpItems.length; save(); ACT.dumpclose(); render(); if (typeof xpGain === 'function') xpGain(5 * n, true); toast(`${n} cosas en tu agenda ✔ Ya puedes soltarlas`); },
  dumpclose: () => { const s = $('#sheet'); if (s) s.remove(); ui.dumpItems = null; }
});

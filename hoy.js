/* =========================================================
   HOY: pantalla de inicio tipo tablero con todo lo importante
   ========================================================= */
'use strict';

const HABITS = [['agua', '💧 Beber 2 litros de agua'], ['luz', '☀️ Luz natural al despertar'], ['mov', '🚶 Moverme o pasear'], ['orden', '🧹 10 minutos de orden'], ['pantalla', '📵 Sin redes 30 min antes de dormir']];
const QUOTES = [
  'Poquito a poco, pero todos los días.', 'No hace falta ganas: hace falta empezar.', 'Tu yo del futuro te está mirando. Hazle un favor.',
  'La disciplina es quererte a largo plazo.', 'Hoy solo toca el siguiente paso pequeño.', 'No tienes que ser perfecta, tienes que volver.',
  'Cada repetición es un voto por la mujer que quieres ser.', 'Primero se cumple, luego se siente.', 'Lo difícil es empezar. Lo demás es inercia.',
  'Un día mal no rompe una racha de buenos.', 'Duerme, come, entrena, repite. Eso es todo el secreto.', 'Bali te está esperando. Ve a por él.',
  'Orden fuera, calma dentro.', 'Lo que haces cada día pesa más que lo que haces de vez en cuando.'
];

function greeting() {
  const h = new Date().getHours(), n = (S.settings.name || '').trim();
  const g = h < 6 ? 'Buenas noches' : h < 13 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches';
  return n ? `${g}, ${esc(n)}` : g;
}
function ringMini(pct, txt, cls = '') {
  const r = 26, c = 2 * Math.PI * r, o = c * (1 - clamp(pct, 0, 1));
  return `<div class="ringmini ${cls}"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" class="rbg"/><circle cx="32" cy="32" r="${r}" class="rfg" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${o.toFixed(1)}" transform="rotate(-90 32 32)"/></svg><b>${txt}</b></div>`;
}

function viewHoy() {
  const today = iso(new Date()), qi = Math.floor(fromIso(today) / 86400000) % QUOTES.length;
  const bd = baliDays(), bp = baliProgress();
  const r = ROUTINE.find(x => x.dow === (new Date().getDay() + 6) % 7 + 1);
  const gdone = r ? r.ex.filter(e => logToday(e.id)).length : 0;
  const c = computeDay(today);
  const plan = sleepPlan();
  const agenda = [...autoItems(today).map(a => ({ t: a.icon + ' ' + a.t, go: a.go })), ...userItems(today).filter(i => !i.done).map(i => ({ t: (CATS[i.cat] || CATS.yo)[0] + ' ' + i.t + (i.time ? ' · ' + i.time : '') }))];
  const over = S.items.filter(i => i.kind === 'task' && !i.done && i.d && i.d < today).length;
  const hd = S.habits[today] || {}, hcount = HABITS.filter(([k]) => hd[k]).length;
  const nextMeal = c.meals.find(m => !m.done);
  const due = dueLeads().length;
  const tips = insights()[0];

  const baliTile = `<div class="tile t-bali" data-act="go" data-v="plan|bali"><small>Bali · ${fromIso(S.bali.date).getDate()} ${MESES[fromIso(S.bali.date).getMonth()].slice(0, 3)}</small>
      <b class="huge">${bd > 0 ? bd : '🌴'}</b><span>${bd > 0 ? (bd === 1 ? 'día' : 'días') : bd === 0 ? '¡hoy vuelas!' : '¡disfruta!'}</span>
      <div class="track light"><i style="width:${bp.pct}%"></i></div><small>${bp.done}/${bp.total} cosas listas</small></div>`;
  const gymTile = `<div class="tile t-gym" data-act="go" data-v="gym"><small>Gym hoy</small><h3>${r ? esc(r.short) : 'Descanso'}</h3>
      ${r ? `<div class="mini"><span>${gdone}/${r.ex.length} ejercicios</span></div>` : '<p class="tsub">Día de recuperar. Estira y camina 🌿</p>'}</div>`;
  const foodTile = `<div class="tile t-food" data-act="go" data-v="dieta"><small>Comida</small><div class="ringrow">${ringMini(c.eatK / S.settings.kcal, Math.round(c.eatK / S.settings.kcal * 100) + '%')}<div><b>${fmt(c.eatK)}</b><span>de ${fmt(S.settings.kcal)} kcal</span></div></div>
      ${nextMeal ? `<p class="tsub">Siguiente: ${nextMeal.slot.e} ${esc(nextMeal.meal.name)}</p>` : '<p class="tsub">¡Todo el menú hecho! 🎉</p>'}</div>`;
  const sleepTile = `<div class="tile t-sleep" data-act="go" data-v="sueno"><small>Sueño</small><div class="two2"><div><span>Despertar</span><b>${plan.wake}</b></div><div><span>Cama</span><b>${plan.bed}</b></div></div></div>`;
  const agendaTile = `<div class="tile t-agenda"><small data-act="go" data-v="plan">Hoy en tu agenda</small>
      ${agenda.length ? `<ul>${agenda.slice(0, 5).map((a, i) => `<li ${a.go ? `data-act="agogo" data-v="${i}"` : ''}>${esc(a.t)}</li>`).join('')}</ul>` : '<p class="tsub">Nada apuntado. Día libre 🌸</p>'}
      ${over ? `<p class="late tsub">⏰ ${over} tarea${over > 1 ? 's' : ''} atrasada${over > 1 ? 's' : ''}</p>` : ''}</div>`;
  const crmTile = `<div class="tile t-crm" data-act="go" data-v="clientes"><small>Clientes · RUNMODE</small><div class="ringrow">${ringMini(contactsToday() / S.crm.goal, contactsToday() + '/' + S.crm.goal)}<div><b>${due}</b><span>seguimiento${due === 1 ? '' : 's'} hoy</span></div></div></div>`;
  const habitTile = `<div class="tile t-habits"><small>Hábitos · ${hcount}/${HABITS.length}</small><ul class="shop its">${HABITS.map(([k, t]) => `<li class="it ${hd[k] ? 'on' : ''}"><label><input type="checkbox" data-hab="${k}" ${hd[k] ? 'checked' : ''}><span class="cb"></span><span class="nm">${t}</span></label></li>`).join('')}</ul></div>`;
  const iaNl = iaNextLesson(), iaDueN = iaDue().length;
  const iaTile = `<div class="tile t-ia" data-act="go" data-v="ia"><small>Academia IA</small><h3>${iaLevel()[0]}</h3><p class="tsub">${iaNl ? 'Siguiente: ' + esc(iaNl.t) : '¡Camino completado!'}</p>${iaDueN ? `<p class="tsub">🔁 ${iaDueN} tarjeta${iaDueN > 1 ? 's' : ''} para repasar</p>` : ''}</div>`;
  const tipTile = tips ? `<div class="tile t-tip" data-act="go" data-v="gym"><small>Tu coach</small><p>${tips.e} ${esc(tips.t)}</p></div>` : '';
  const quote = `<div class="tile t-quote"><p>${esc(QUOTES[qi])}</p></div>`;

  return `<header class="top hoyh"><div><p class="eyebrow">${fechaLarga(today)}</p><h1>${greeting()} ✨</h1></div><button class="gear" data-act="go" data-v="ajustes" aria-label="Ajustes">${ICONS.gear}</button></header>
    <div class="chips scroll quick"><button class="chip sm" data-act="dump">🧠 Vaciar la cabeza</button><button class="chip sm" data-act="go" data-v="ia">🎓 Academia IA</button><button class="chip sm" data-act="go" data-v="sueno">🌙 Sueño</button><button class="chip sm" data-act="go" data-v="clientes">💼 RUNMODE</button><button class="chip sm" data-act="go" data-v="feed">✨ Para ti</button></div>
    ${ahoraHero()}
    ${suppRow()}
    ${scoreHero()}
    <button class="wrapbanner" data-act="wrapped"><span class="wb-e">🎞️</span><span><b>Tu semana, Wrapped</b><small>Toca para ver tu resumen en historias</small></span><span class="wb-a">▶</span></button>
    <div class="masonry hoy">${quote}${baliTile}${gymTile}${agendaTile}${foodTile}${habitTile}${iaTile}${sleepTile}${crmTile}${tipTile}</div>
    <button class="btn wide ghost" data-act="go" data-v="plan|tablero">🖼️ Ver mi tablero</button>`;
}

function suppRow() {
  const t = suppsToday();
  return `<div class="suppr">${SUPPS.map(([k, e, n, w]) => `<label class="supp ${t[k] ? 'on' : ''}"><input type="checkbox" data-supp="${k}" ${t[k] ? 'checked' : ''}><span class="cb"></span><span>${e} ${n}<small>${w}</small></span></label>`).join('')}</div>`;
}
ICONS.gear = '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>';

Object.assign(ACT, {
  go: v => { const [tab, sub] = v.split('|'); if (tab === 'plan' && sub) go('plan', { planView: sub }); else go(tab); },
  agogo: v => { const today = iso(new Date()), a = autoItems(today)[+v]; if (a && a.go) go(a.go[0], a.go[1]); },
  savename: () => { S.settings.name = $('#sName').value.trim(); save(); toast('Guardado ✔'); }
});
document.addEventListener('change', e => {
  const h = e.target.dataset && e.target.dataset.hab;
  if (h) { const d = iso(new Date()), o = S.habits[d] = S.habits[d] || {}; if (e.target.checked) o[h] = true; else delete o[h]; save(); render(); }
});

/* =========================================================
   EFECTO WOW: puntuación del día, confeti y animaciones
   ========================================================= */
function dayScore() {
  const today = iso(new Date()), parts = [];
  const r = ROUTINE.find(x => x.dow === (new Date().getDay() + 6) % 7 + 1);
  if (r) parts.push({ k: 'gym', n: 'Gym', e: '💪', v: r.ex.filter(e => logToday(e.id)).length / r.ex.length });
  parts.push({ k: 'food', n: 'Comida', e: '🍽️', v: SLOTS.filter(s => (dayData(today).done || {})[s.id]).length / SLOTS.length });
  const hd = S.habits[today] || {};
  parts.push({ k: 'habits', n: 'Hábitos', e: '✨', v: HABITS.filter(([k]) => hd[k]).length / HABITS.length });
  parts.push({ k: 'crm', n: 'RUNMODE', e: '💼', v: Math.min(1, contactsToday() / S.crm.goal) });
  parts.push({ k: 'ia', n: 'IA', e: '🎓', v: iaStudiedToday() ? 1 : 0 });
  const st = suppsToday(); parts.push({ k: 'supps', n: 'Suplementos', e: '💊', v: ((st.hierro ? 1 : 0) + (st.magnesio ? 1 : 0)) / 2 });
  const rt = S.sleep.routine[today] || {}, nk = Object.keys(rt).filter(k => k[0] === 'n').length;
  parts.push({ k: 'sleep', n: 'Noche', e: '🌙', v: Math.min(1, nk / NIGHT.length) });
  const pct = Math.round(parts.reduce((a, p) => a + p.v, 0) / parts.length * 100);
  return { parts, pct };
}
function scoreMsg(p) {
  return p >= 100 ? ['DÍA PERFECTO 👑', 'Eres una máquina. Hoy lo has bordado.'] : p >= 75 ? ['Casi casi 💫', 'Un último empujón y lo cierras.'] :
    p >= 40 ? ['Cogiendo ritmo 🔥', 'Vas bien. Sigue sumando.'] : p > 0 ? ['Arrancando 🌱', 'Lo difícil ya está hecho: empezar.'] : ['Un día nuevo ✨', 'Toca cualquier cosa de abajo y empieza a sumar.'];
}
function scoreHero() {
  const { parts, pct } = dayScore(), [t, s] = scoreMsg(pct);
  S.scores = S.scores || {}; const today = iso(new Date());
  if (S.scores[today] !== pct) { S.scores[today] = pct; save(); }
  let streak = 0, d = pct >= 70 ? today : addDays(today, -1);
  while ((S.scores[d] || 0) >= 70) { streak++; d = addDays(d, -1); }
  const r = 52, c = 2 * Math.PI * r, o = c * (1 - pct / 100);
  return `<section class="scorehero ${pct >= 100 ? 'gold' : ''}"><div class="aurora"></div>
    <div class="sc-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${r}" class="rbg"/><circle cx="60" cy="60" r="${r}" class="rfg" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${o.toFixed(1)}" transform="rotate(-90 60 60)"/></svg><b>${pct}<small>%</small></b></div>
    <div class="sc-txt"><p class="eyebrow">Tu día</p><h2>${t}</h2><p>${s}</p>${streak ? `<span class="streak">🔥 ${streak} día${streak > 1 ? 's' : ''} seguido${streak > 1 ? 's' : ''} por encima del 70 %</span>` : ''}</div>
    <div class="sc-parts">${parts.map(p => `<span class="${p.v >= 1 ? 'full' : ''}" title="${p.n}">${p.e}<i style="--v:${Math.round(p.v * 100)}%"></i></span>`).join('')}</div></section>`;
}

/* Confeti (canvas) */
function confetti(ms = 2600) {
  let cv = $('#confetti'); if (!cv) { cv = document.createElement('canvas'); cv.id = 'confetti'; document.body.appendChild(cv); }
  const ctx = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight;
  const cols = ['#ff7aa8', '#ffd36e', '#a98bf0', '#8fd3b0', '#8ec3f5', '#ffffff', '#ffab91'];
  const ps = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - .5) * 80, y: H * .62, vx: (Math.random() - .5) * 15, vy: -Math.random() * 17 - 6, s: 5 + Math.random() * 7, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now();
  (function frame(t) {
    const k = t - t0; ctx.clearRect(0, 0, W, H);
    for (const p of ps) { p.vy += .42; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = clamp(1 - (k - ms * .6) / (ms * .4), 0, 1); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .6); ctx.restore(); }
    if (k < ms) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
  })(t0);
  if (navigator.vibrate) navigator.vibrate([40, 40, 80]);
}

/* Celebra una sola vez al día cada logro (al abrir la app no repite los que ya estaban hechos) */
let celebInit = false;
function checkCelebrations() {
  const today = iso(new Date()); S.cel = S.cel || {};
  const r = ROUTINE.find(x => x.dow === (new Date().getDay() + 6) % 7 + 1), hd = S.habits[today] || {};
  const conds = [
    ['gym', r && r.ex.every(e => logToday(e.id)), '💪 ¡Entreno completo! Qué bestia'],
    ['food', SLOTS.every(s => (dayData(today).done || {})[s.id]), '🍽️ ¡Menú del día completado!'],
    ['habits', HABITS.every(([k]) => hd[k]), '✨ ¡Todos los hábitos hechos!'],
    ['crm', contactsToday() >= S.crm.goal, '💼 ¡Objetivo de RUNMODE cumplido!'],
    ['perfect', dayScore().pct >= 100, '👑 ¡DÍA PERFECTO!']
  ];
  let fire = null;
  for (const [k, ok, msg] of conds) { const key = today + k; if (ok && !S.cel[key]) { S.cel[key] = 1; save(); if (celebInit) fire = msg; } }
  celebInit = true;
  if (fire) { confetti(); toast(fire); }
}
function splash() {
  try { if (sessionStorage.getItem('splash')) return; sessionStorage.setItem('splash', '1'); } catch (e) { /* sin sessionStorage */ }
  const el = document.createElement('div'); el.id = 'splash';
  el.innerHTML = `<div><div class="logo">✨</div><h1>Mi Plan</h1><p>${greeting().replace(/&[a-z#0-9]+;/g, '')}</p></div>`;
  document.body.appendChild(el); setTimeout(() => el.classList.add('out'), 1100); setTimeout(() => el.remove(), 1700);
}

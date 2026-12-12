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
  const crmTile = `<div class="tile t-crm" data-act="go" data-v="clientes"><small>Clientes · Ramón</small><div class="ringrow">${ringMini(contactsToday() / S.crm.goal, contactsToday() + '/' + S.crm.goal)}<div><b>${due}</b><span>seguimiento${due === 1 ? '' : 's'} hoy</span></div></div></div>`;
  const habitTile = `<div class="tile t-habits"><small>Hábitos · ${hcount}/${HABITS.length}</small><ul class="shop its">${HABITS.map(([k, t]) => `<li class="it ${hd[k] ? 'on' : ''}"><label><input type="checkbox" data-hab="${k}" ${hd[k] ? 'checked' : ''}><span class="cb"></span><span class="nm">${t}</span></label></li>`).join('')}</ul></div>`;
  const tipTile = tips ? `<div class="tile t-tip" data-act="go" data-v="gym"><small>Tu coach</small><p>${tips.e} ${esc(tips.t)}</p></div>` : '';
  const quote = `<div class="tile t-quote"><p>${esc(QUOTES[qi])}</p></div>`;

  return `<header class="top hoyh"><div><p class="eyebrow">${fechaLarga(today)}</p><h1>${greeting()} ✨</h1></div><button class="gear" data-act="go" data-v="ajustes" aria-label="Ajustes">${ICONS.gear}</button></header>
    <div class="masonry hoy">${quote}${baliTile}${gymTile}${agendaTile}${foodTile}${habitTile}${sleepTile}${crmTile}${tipTile}</div>
    <button class="btn wide ghost" data-act="go" data-v="plan|tablero">🖼️ Ver mi tablero</button>`;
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

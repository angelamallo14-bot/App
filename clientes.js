/* =========================================================
   CLIENTES (para RUNMODE): leads, seguimientos y mensajes
   ========================================================= */
'use strict';

const STAGES = [['nuevo', '🌱 Nuevo'], ['contactado', '📨 Contactado'], ['reunion', '☕ Reunión'], ['propuesta', '📝 Propuesta'], ['ganado', '🎉 Ganado'], ['perdido', '🙈 Perdido']];
const stageName = k => (STAGES.find(s => s[0] === k) || [0, k])[1];
const isOpen = l => !['ganado', 'perdido'].includes(l.stage);

function contactsToday() { return S.crm.contacts[iso(new Date())] || 0; }
function crmStreak() {
  let n = 0, d = iso(new Date());
  if ((S.crm.contacts[d] || 0) < S.crm.goal) d = addDays(d, -1);
  while ((S.crm.contacts[d] || 0) >= S.crm.goal) { n++; d = addDays(d, -1); }
  return n;
}
function dueLeads() { const t = iso(new Date()); return S.leads.filter(l => isOpen(l) && l.next && l.next <= t); }

function fill(tpl, l) {
  const pitch = S.crm.pitch.trim() || '[qué ofrece RUNMODE]', me = (S.settings.name || '').trim();
  return tpl.replace(/\{nombre\}/g, l.name.split(' ')[0]).replace(/\{negocio\}/g, l.biz || 'vuestro negocio').replace(/\{pitch\}/g, pitch).replace(/\{yo\}/g, me ? `soy ${me}` : 'te escribo');
}
const TEMPLATES = [
  ['👋 Primer contacto', 'Hola {nombre}, {yo} de parte de RUNMODE. Ayudamos a negocios como {negocio}: {pitch}. ¿Te cuento en 2 minutos cómo podría encajar? 😊'],
  ['🔔 Seguimiento', 'Hola {nombre}, te escribí hace unos días (te contaba que {pitch}). Sé que vais con mil cosas: ¿te viene bien que te lo cuente rápido esta semana? Si no es para vosotros, sin problema 🙂'],
  ['☕ Tras la reunión', 'Gracias por el rato, {nombre}. Como hablamos, te paso un resumen y los siguientes pasos para {negocio}. ¿Lo vemos y lo dejamos cerrado?'],
  ['🤝 Cierre', '{nombre}, ¿qué te parece si arrancamos con {negocio}? Te dejo las opciones y lo cerramos esta semana.']
];
function copyText(txt) {
  const ok = () => toast('Mensaje copiado 📋');
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, () => fallbackCopy(txt, ok));
  else fallbackCopy(txt, ok);
}
function fallbackCopy(txt, ok) {
  const t = document.createElement('textarea'); t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
  try { document.execCommand('copy'); ok(); } catch (e) { prompt('Copia el mensaje:', txt); } t.remove();
}
function waLink(l, txt) {
  const digits = (l.contact || '').replace(/[^\d+]/g, '');
  if (digits.replace(/\D/g, '').length < 9) return '';
  const n = digits.startsWith('+') ? digits.slice(1) : (digits.length === 9 ? '34' + digits : digits);
  return `https://wa.me/${n}?text=${encodeURIComponent(txt)}`;
}

function ring(pct, label, sub) {
  const r = 34, c = 2 * Math.PI * r, o = c * (1 - clamp(pct, 0, 1));
  return `<div class="ringw"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="${r}" class="rbg"/><circle cx="40" cy="40" r="${r}" class="rfg" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${o.toFixed(1)}" transform="rotate(-90 40 40)"/></svg><div><b>${label}</b><small>${sub || ''}</small></div></div>`;
}

function leadCard(l) {
  const open = ui.openLead === l.id, t = iso(new Date());
  const due = isOpen(l) && l.next && l.next <= t;
  let body = '';
  if (open) {
    const wa = waLink(l, fill(TEMPLATES[0][1], l));
    body = `<div class="leadbody">
      <div class="chips">${STAGES.map(([k, n]) => `<button class="chip sm ${l.stage === k ? 'on' : ''}" data-act="lstage" data-v="${l.id}|${k}">${n}</button>`).join('')}</div>
      <label class="fld">Próximo seguimiento<input type="date" data-lnext="${l.id}" value="${l.next || ''}"></label>
      <label class="fld">Notas<textarea data-lnote="${l.id}" rows="2" placeholder="Qué le interesa, qué dijo…">${esc(l.notes || '')}</textarea></label>
      <p class="sub">Copiar mensaje:</p>
      <div class="chips">${TEMPLATES.map(([n], i) => `<button class="chip sm" data-act="lmsg" data-v="${l.id}|${i}">${n}</button>`).join('')}</div>
      ${wa ? `<a class="btn ghost wide" href="${wa}" target="_blank" rel="noopener">💬 Abrir WhatsApp con el primer mensaje</a>` : ''}
      <button class="btn link danger" data-act="ldel" data-v="${l.id}">Borrar contacto</button></div>`;
  }
  return `<article class="card lead ${due ? 'due' : ''}">
    <div class="leadh" data-act="lopen" data-v="${l.id}"><div><h3>${esc(l.name)}</h3><p class="sub">${esc(l.biz || '')}${l.contact ? ' · ' + esc(l.contact) : ''}</p></div><span class="pill">${stageName(l.stage)}</span></div>
    ${l.next && isOpen(l) ? `<p class="sub nextl ${due ? 'late' : ''}">${due ? '⏰ Toca seguimiento' : '📅 Seguimiento ' + fromIso(l.next).getDate() + ' ' + MESES[fromIso(l.next).getMonth()].slice(0, 3)}</p>` : ''}
    <div class="actions"><button class="btn main sm" data-act="lcontacted" data-v="${l.id}">✅ Contactado hoy</button><button class="btn link" data-act="lopen" data-v="${l.id}">${open ? 'Cerrar' : 'Abrir'}</button></div>${body}</article>`;
}

function viewClientes() {
  const goal = S.crm.goal, n = contactsToday(), streak = crmStreak();
  const counts = {}; S.leads.forEach(l => counts[l.stage] = (counts[l.stage] || 0) + 1);
  const filters = [['all', `Todos ${S.leads.length}`], ['due', `⏰ Toca hoy ${dueLeads().length}`], ...STAGES.map(([k, nm]) => [k, `${nm} ${counts[k] || 0}`])]
    .map(([k, nm]) => `<button class="chip sm ${ui.crmFilter === k ? 'on' : ''}" data-act="lfilter" data-v="${k}">${nm}</button>`).join('');
  let list = S.leads.slice().sort((a, b) => (a.next || '9').localeCompare(b.next || '9'));
  if (ui.crmFilter === 'due') list = dueLeads(); else if (ui.crmFilter !== 'all') list = list.filter(l => l.stage === ui.crmFilter);
  const form = ui.showLeadForm ? `<section class="card"><h2>Nuevo contacto</h2>
      <input id="lName" data-keep="lName" type="text" placeholder="Nombre *"><input id="lBiz" data-keep="lBiz" type="text" placeholder="Negocio o empresa">
      <input id="lContact" data-keep="lContact" type="text" placeholder="Teléfono, email o Instagram">
      <div class="row"><button class="btn main" data-act="ladd">Guardar</button><button class="btn ghost" data-act="lform">Cancelar</button></div></section>` : '';
  return `<header class="top"><div><p class="eyebrow">Clientes</p><h1>Para RUNMODE 💼</h1></div><button class="btn main sm" data-act="lform">+ Contacto</button></header>
  <section class="card hero crm">${ring(n / goal, `${n}/${goal}`, 'contactos hoy')}
    <p class="hsub">${n >= goal ? '¡Objetivo del día cumplido! 🎉' : `Te faltan ${goal - n} para tu objetivo de hoy.`}${streak ? ` · 🔥 ${streak} día${streak > 1 ? 's' : ''} seguidos` : ''}</p>
    <div class="row"><button class="btn glass" data-act="lquick">＋ He contactado a alguien</button></div></section>
  <section class="card"><label class="fld">En una frase, ¿qué ofrece RUNMODE? (se usa en los mensajes)<input id="pitch" type="text" value="${esc(S.crm.pitch)}" placeholder="Ej: crear páginas web para negocios locales"></label>
    <label class="fld">Objetivo de contactos al día<input id="crmGoal" type="number" inputmode="numeric" value="${goal}"></label></section>
  ${form}
  <div class="chips scroll">${filters}</div>
  ${list.length ? list.map(leadCard).join('') : `<div class="empty">${S.leads.length ? 'Nada en este filtro.' : 'Aún no hay contactos.<br>Pulsa «+ Contacto» y apunta el primero 🌱'}</div>`}
  <section class="card tipcard"><h2>🔎 Dónde buscar hoy</h2><ul class="steps plain">
    <li>Google Maps: negocios de tu zona sin web, con web antigua o con pocas reseñas.</li>
    <li>Instagram: cuentas de negocios locales que publican poco o tienen la bio sin enlace.</li>
    <li>LinkedIn: dueños y responsables de pymes de Madrid.</li>
    <li>Pregunta a tu círculo: «¿conoces a alguien que necesite…?» funciona mejor que cualquier mensaje en frío.</li></ul>
    <p class="sub">Meta fácil: apunta 5 contactos, escribe a 5. Constancia, no perfección.</p></section>`;
}

Object.assign(ACT, {
  lform: () => { ui.showLeadForm = !ui.showLeadForm; render(); },
  lfilter: v => { ui.crmFilter = v; render(); },
  lopen: v => { ui.openLead = ui.openLead === v ? null : v; render(); },
  ladd: () => {
    const name = ($('#lName').value || '').trim(); if (!name) { $('#lName').focus(); return; }
    const l = { id: uid(), name, biz: $('#lBiz').value.trim(), contact: $('#lContact').value.trim(), stage: 'nuevo', next: iso(new Date()), notes: '', created: iso(new Date()) };
    S.leads.unshift(l); ['lName', 'lBiz', 'lContact'].forEach(k => delete ui.keep[k]); ui.showLeadForm = false; ui.openLead = l.id; save(); render(); toast('Contacto guardado 🌱');
  },
  lquick: () => { const d = iso(new Date()); S.crm.contacts[d] = (S.crm.contacts[d] || 0) + 1; save(); render(); toast(S.crm.contacts[d] >= S.crm.goal ? '¡Objetivo cumplido! 🎉' : 'Sumado ✔'); },
  lcontacted: v => {
    const l = S.leads.find(x => x.id === v), d = iso(new Date()); if (!l) return;
    S.crm.contacts[d] = (S.crm.contacts[d] || 0) + 1;
    if (l.stage === 'nuevo') l.stage = 'contactado';
    l.next = isOpen(l) ? addDays(d, 3) : ''; save(); render(); toast('Contactado ✔ Seguimiento en 3 días');
  },
  lstage: v => { const [id, k] = v.split('|'), l = S.leads.find(x => x.id === id); if (l) { l.stage = k; if (!isOpen(l)) l.next = ''; save(); render(); } },
  lmsg: v => { const [id, i] = v.split('|'), l = S.leads.find(x => x.id === id); if (l) copyText(fill(TEMPLATES[+i][1], l)); },
  ldel: v => { if (confirm('¿Borrar este contacto?')) { S.leads = S.leads.filter(x => x.id !== v); ui.openLead = null; save(); render(); } }
});
document.addEventListener('change', e => {
  const t = e.target, ds = t.dataset || {};
  if (ds.lnext) { const l = S.leads.find(x => x.id === ds.lnext); if (l) { l.next = t.value; save(); render(); } }
  if (ds.lnote) { const l = S.leads.find(x => x.id === ds.lnote); if (l) { l.notes = t.value; save(); } }
  if (t.id === 'pitch') { S.crm.pitch = t.value; save(); toast('Guardado ✔'); }
  if (t.id === 'crmGoal') { const g = parseInt(t.value); if (g >= 1 && g <= 50) { S.crm.goal = g; save(); render(); } }
});

/* =========================================================
   PARA TI: feed vertical infinito, pero útil
   (tips, retos de 2 minutos, quizzes, indonesio para Bali
   y tus propias tareas). Cada toque suma XP.
   ========================================================= */
'use strict';

const LIB = {
  gym: [' Gym', [
    'En el hip thrust, haz una pausa de 1 segundo arriba y aprieta el glúteo como si quisieras partir una nuez.',
    'Para crecer, sube el peso poquito a poco: 2,5 kg más cada pocas semanas ya es un progreso enorme.',
    'Bajar lento (3 segundos) cuenta tanto como subir. Haz la fase de bajada con control.',
    'Si llevas 3 sesiones con el mismo peso, ya toca subir un poquito o añadir una repetición.',
    'Cada 6-8 semanas, una semana de descarga con el 85-90 % del peso ayuda a seguir progresando.',
    'En la sentadilla, empuja el suelo con todo el pie y sube las caderas y el pecho a la vez.',
    'Peso muerto rumano: caderas hacia atrás, barra pegada a las piernas, espalda neutra.',
    'Apunta el peso de cada ejercicio. Lo que no se mide, no se puede mejorar.',
    'Calienta con 1-2 series ligeras del primer ejercicio. Tu glúteo te lo agradece.'
  ]],
  food: [' Comida', [
    'Busca proteína en cada comida: huevos, pescado, pollo, legumbres, skyr. Reparte los gramos a lo largo del día.',
    'El hierro se absorbe mejor con vitamina C: una naranja o un kiwi junto a tu comida o tu pastilla.',
    'El café y el té justo después de comer pueden reducir la absorción del hierro. Espera una hora.',
    'Para volumen limpio no hace falta comer de todo: suma un poco de energía sana, como cacahuete o aceite de oliva.',
    'Un yogur o skyr de merienda son 10-16 g de proteína sin esfuerzo.',
    'Las lentejas y los garbanzos llevan proteína y fibra: un bote cocido es una comida resuelta.',
    'Beber agua a lo largo del día mejora la energía y el hambre falsa. Deja una botella a la vista.'
  ]],
  sleep: [' Sueño', [
    'La luz natural en los primeros 30 minutos del día pone en hora tu reloj interno.',
    'Levántate a la misma hora todos los días, incluso el fin de semana (con 1 hora de margen).',
    'Carga el móvil lejos de la cama: si no lo tienes al lado, no haces scroll a las 3.',
    'El magnesio por la noche, una ducha templada y luz baja ayudan a que el cuerpo se prepare para dormir.',
    'Adelanta tu hora de despertar 15 minutos cada pocos días. Los cambios pequeños se quedan.',
    'Dormir 7-9 horas es donde el músculo se recupera y crece. No es tiempo perdido.'
  ]],
  work: [' RUNMODE', [
    'Un mensaje corto y concreto se contesta más que uno largo. Una idea, una pregunta.',
    'El seguimiento es donde se cierra: muchas ventas llegan después del segundo o tercer mensaje.',
    'Antes de escribir, mira 30 segundos su perfil o su web y menciona algo concreto de su negocio.',
    'Apunta siempre la fecha del siguiente seguimiento en el mismo momento en que contactas.',
    'Pregunta antes de ofrecer: «¿qué es lo que más te cuesta ahora mismo?».',
    'Cinco contactos al día son 25 a la semana. La constancia gana al talento.',
    'Pídele a tus clientes contentos que te recomienden: es la forma más fácil de conseguir otros.'
  ]],
  focus: [' Foco', [
    'Si algo te lleva menos de 2 minutos, hazlo ya. Si no, apúntalo y suéltalo.',
    'Elige solo 3 cosas importantes para hoy. Lo demás es extra.',
    'Empieza por lo que más pereza te da, con un temporizador de 10 minutos. Solo 10.',
    'Tu cabeza no es una lista de tareas: vacíala en la agenda y respira.',
    'Deja el móvil en otra habitación durante 25 minutos de trabajo. Verás la diferencia.'
  ]]
};
const CHALLENGES = [
  ['', 'Bebe un vaso de agua ahora mismo.'], ['', 'Ordena tu escritorio durante 2 minutos. Solo 2.'], ['', 'Haz 15 sentadillas ahora.'],
  ['', 'Respira hondo: inhala 4 segundos, aguanta 4, suelta 6. Repite 5 veces.'], ['', 'Deja el móvil bocabajo 10 minutos.'], ['', 'Asómate a una ventana y mira lejos durante 1 minuto.'],
  ['', 'Haz 20 puentes de glúteo en el suelo.'], ['', 'Escribe 3 cosas que te han salido bien esta semana.'], ['', 'Camina 5 minutos, aunque sea por casa.'],
  ['', 'Borra 10 fotos o capturas que no necesites.'], ['', 'Escribe a alguien a quien le debas un mensaje.'], ['', 'Prepara hoy la ropa y la bolsa de gym de mañana.'],
  ['', 'Estira cadera y isquios 2 minutos.'], ['', 'Prepárate una merienda con proteína para mañana.'], ['', 'Mira tu agenda de mañana y elige tu primera tarea.']
];
const BALI_WORDS = [
  ['Selamat pagi', 'Buenos días'], ['Terima kasih', 'Gracias'], ['Sama-sama', 'De nada'], ['Permisi', 'Con permiso / perdona'], ['Berapa harganya?', '¿Cuánto cuesta?'],
  ['Enak', 'Rico (de sabor)'], ['Tolong', 'Por favor (al pedir ayuda)'], ['Air putih', 'Agua'], ['Tidak pedas', 'No picante'], ['Selamat malam', 'Buenas noches'], ['Sampai jumpa', 'Hasta luego'], ['Ya / Tidak', 'Sí / No'], ['Maaf', 'Perdón']
];
const QUIZ = [
  ['¿Qué tiene más proteína por cada 100 g?', ['Pechuga de pollo', 'Lentejas cocidas'], 0, 'La pechuga tiene unos 23 g; las lentejas cocidas, unos 8 g.'],
  ['¿Con qué se absorbe mejor el hierro?', ['Con vitamina C', 'Con café'], 0, 'La vitamina C ayuda; el café y el té lo reducen.'],
  ['¿Cuándo se construye el músculo?', ['Mientras entrenas', 'Mientras descansas y duermes'], 1, 'Entrenar es el estímulo; el músculo crece al recuperarte.'],
  ['Llevas 3 sesiones con el mismo peso en un ejercicio. ¿Qué haces?', ['Subo un poquito o una rep más', 'Bajo el peso'], 0, 'La sobrecarga progresiva es la base de crecer.'],
  ['¿Qué ayuda a regular tu reloj interno?', ['Luz natural por la mañana', 'Pantalla en la cama'], 0, 'La luz de la mañana te pone en hora.'],
  ['¿Cuándo se cierran muchas ventas?', ['Tras varios seguimientos', 'Solo con el primer mensaje'], 0, 'La constancia en el seguimiento es lo que más suma.'],
  ['«Terima kasih» en Bali significa…', ['Gracias', 'Buenos días'], 0, 'Terima kasih = gracias. Buenos días es «selamat pagi».'],
  ['¿Cuál es mejor merienda para ganar músculo?', ['Skyr con nueces y fruta', 'Un paquete de gominolas'], 0, 'Proteína + algo de grasa sana y fruta sacian y construyen.']
];

/* ---------- XP y niveles ---------- */
const LEVELS = ['Novata', 'Constante', 'Imparable', 'Máquina', 'Leyenda'];
const lvlOf = xp => 1 + Math.floor(Math.sqrt((xp || 0) / 40));
function xpGain(n, silent) {
  const before = lvlOf(S.xp); S.xp = (S.xp || 0) + n;
  const f = S.feed = S.feed || { saved: [], days: {} }, t = iso(new Date()); f.days[t] = (f.days[t] || 0) + 1;
  save();
  if (lvlOf(S.xp) > before) { confetti(); toast(`¡Nivel ${lvlOf(S.xp)}! ${LEVELS[Math.min(lvlOf(S.xp) - 1, 4)]} `); }
  else if (f.days[t] === 20) toast('20 microcosas útiles hoy  Eso sí que es un buen scroll');
  else if (!silent) toast(`+${n} XP`);
  const hd = $('#xpbar'); if (hd) paintXp();
}
function feedStreak() { const f = (S.feed || {}).days || {}; let n = 0, d = iso(new Date()); if ((f[d] || 0) < 3) d = addDays(d, -1); while ((f[d] || 0) >= 3) { n++; d = addDays(d, -1); } return n; }
function xpInfo() { const xp = S.xp || 0, l = lvlOf(xp), a = (l - 1) ** 2 * 40, b = l ** 2 * 40; return { xp, l, pct: clamp((xp - a) / (b - a), 0, 1) * 100, to: b - xp }; }
function paintXp() {
  const i = xpInfo(), el = $('#xpbar'); if (!el) return;
  el.innerHTML = `<div><b>Nivel ${i.l}</b> · ${LEVELS[Math.min(i.l - 1, 4)]}</div><div class="xtr"><i style="width:${i.pct}%"></i></div><small>${i.xp} XP · ${feedStreak() ? ' ' + feedStreak() + ' d' : 'haz 3 para empezar racha'}</small>`;
}

/* ---------- generación del feed ---------- */
const FEED = { n: 0, q: [], seen: new Set(), mesh: 0 };
const pick = a => a[Math.floor(Math.random() * a.length)];
function personalCards() {
  const out = [];
  nextActions().slice(0, 4).forEach((n, i) => out.push({ id: 'p' + Date.now() + i, kind: 'personal', chip: ' Para ti ahora', e: n.e, big: n.title, small: n.sub, a: n.a, btn: n.btn, xp: 15 }));
  return out;
}
function randomCard() {
  const r = Math.random(), id = 'c' + (++FEED.n) + Math.random().toString(36).slice(2, 5);
  if (r < .22) { const [e, t] = pick(CHALLENGES); return { id, kind: 'challenge', chip: ' Reto de 2 minutos', e, big: t, btn: 'Hecho ✓', xp: 10 }; }
  if (r < .40) { const [q, o, c, ex] = pick(QUIZ); return { id, kind: 'quiz', chip: ' Quiz rápido', e: '', big: q, opts: o, ok: c, small: ex, xp: 15 }; }
  if (r < .52) { const [w, m] = pick(BALI_WORDS); return { id, kind: 'word', chip: ' Indonesio para Bali', e: '', big: w, small: m, btn: 'Lo he dicho en alto ✓', xp: 8 }; }
  if (r < .60) { const q = pick(QUOTES); return { id, kind: 'quote', chip: ' Para ti', e: '', big: q, xp: 0 }; }
  const k = pick(Object.keys(LIB)), [chip, arr] = LIB[k], t = pick(arr);
  return { id: 'l' + k + arr.indexOf(t), kind: 'tip', chip, e: chip.split(' ')[0], big: t, btn: 'Me sirve ✓', xp: 5 };
}
function nextCards(n) {
  const out = [];
  if (!FEED.started) { FEED.started = true; out.push(...personalCards()); }
  let guard = 0;
  while (out.length < n && guard++ < 80) { const c = randomCard(); const key = c.kind + c.big; if (FEED.seen.has(key)) continue; FEED.seen.add(key); out.push(c); }
  while (out.length < n) out.push(randomCard());
  return out;
}
function cardHTML(c) {
  const saved = ((S.feed || {}).saved || []).some(s => s.big === c.big);
  const m = 1 + (FEED.mesh++ % 6);
  let body = `<p class="fbig ${c.kind === 'word' ? 'dotf' : ''}">${esc(c.big)}</p>${c.small && c.kind !== 'quiz' ? `<p class="fsmall">${esc(c.small)}</p>` : ''}`;
  if (c.kind === 'quiz') body += `<div class="fopts">${c.opts.map((o, i) => `<button class="fopt" data-act="fq" data-v="${c.id}|${i}">${esc(o)}</button>`).join('')}</div><p class="fsmall fexp" hidden>${esc(c.small)}</p>`;
  const btn = c.btn ? `<button class="btn white fdo" data-act="fdo" data-v="${c.id}">${esc(c.btn)}</button>` : '';
  return `<section class="fcard m${m}" id="${c.id}"><div class="fmesh"></div>
    <div class="ftop"><span class="fchip">${esc(c.chip)}</span></div>
    <div class="fbody"><div class="fe">${c.e}</div>${body}${btn}</div>
    <div class="frail"><button class="${saved ? 'on' : ''}" data-act="fsave" data-v="${c.id}" aria-label="Guardar">${saved ? 'Guardado' : 'Guardar'}</button><button data-act="fshare" data-v="${c.id}" aria-label="Compartir">Compartir</button><button data-act="fnext" data-v="${c.id}" aria-label="Siguiente">Siguiente</button></div>
    <p class="fhint">desliza ↑</p></section>`;
}
const CARDS = {};
function appendCards(n) { const box = $('#feedbox'); if (!box) return; nextCards(n).forEach(c => { CARDS[c.id] = c; box.insertAdjacentHTML('beforeend', cardHTML(c)); }); }

function viewFeed() {
  FEED.started = false; FEED.seen = new Set();
  return `<div class="fhead"><div id="xpbar"></div><button class="chip sm" data-act="fsaved"> Guardados</button></div><div class="feed" id="feedbox"></div>`;
}
function feedInit() {
  paintXp(); appendCards(6);
  const box = $('#feedbox'); if (!box) return;
  box.addEventListener('scroll', () => { if (box.scrollTop + box.clientHeight * 2.2 > box.scrollHeight) appendCards(4); }, { passive: true });
}

function finishCard(id, extra) {
  const el = document.getElementById(id); if (!el) return;
  el.classList.add('done'); const b = el.querySelector('.fdo'); if (b) { b.textContent = '¡Hecho! ✓'; b.disabled = true; }
}
Object.assign(ACT, {
  fdo: v => {
    const c = CARDS[v]; if (!c || (document.getElementById(v) || {}).classList?.contains('done')) return;
    if (c.kind === 'personal') { const ok = applyNext(c.a); if (!ok) return; }
    xpGain(c.xp); finishCard(v);
  },
  fq: v => {
    const [id, i] = v.split('|'), c = CARDS[id], el = document.getElementById(id); if (!c || el.classList.contains('done')) return;
    el.classList.add('done'); const ok = +i === c.ok;
    el.querySelectorAll('.fopt').forEach((b, k) => b.classList.add(k === c.ok ? 'right' : (k === +i ? 'wrong' : 'dim')));
    el.querySelector('.fexp').hidden = false;
    if (ok) { xpGain(c.xp); if (navigator.vibrate) navigator.vibrate(30); } else toast('Casi. Mira la explicación ');
  },
  fsave: v => {
    const c = CARDS[v]; if (!c) return; const f = S.feed = S.feed || { saved: [], days: {} };
    const k = f.saved.findIndex(s => s.big === c.big); if (k >= 0) f.saved.splice(k, 1); else f.saved.unshift({ big: c.big, chip: c.chip, e: c.e });
    save(); document.querySelector(`#${v} [data-act=fsave]`).classList.toggle('on', k < 0); toast(k < 0 ? 'Guardado ' : 'Quitado de guardados');
  },
  fshare: v => { const c = CARDS[v]; if (!c) return; const t = `${c.e} ${c.big}${c.small && c.kind !== 'quiz' ? '\n' + c.small : ''}`; if (navigator.share) navigator.share({ text: t }).catch(() => {}); else copyText(t); },
  fnext: v => { const el = document.getElementById(v), nx = el && el.nextElementSibling; if (nx) nx.scrollIntoView({ behavior: 'smooth' }); },
  fsaved: () => {
    const l = (S.feed || {}).saved || []; let s = $('#sheet'); if (!s) { s = document.createElement('div'); s.id = 'sheet'; document.body.appendChild(s); }
    s.className = 'sheet show';
    s.innerHTML = `<div class="sheetin"><div class="grab"></div><div class="top"><h2> Guardados</h2><button class="x" data-act="dumpclose">✕</button></div>${l.length ? `<ul class="dumplist">${l.map(x => `<li><span>${x.e}</span><div><b>${esc(x.big)}</b><small>${esc(x.chip)}</small></div></li>`).join('')}</ul>` : '<p class="sub">Aún no has guardado nada. Toca el corazón en cualquier tarjeta.</p>'}</div>`;
  }
});

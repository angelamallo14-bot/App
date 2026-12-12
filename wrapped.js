/* =========================================================
   WRAPPED: tu semana en formato historias, con tus datos
   ========================================================= */
'use strict';

function weekDates() { const t = iso(new Date()); return Array.from({ length: 7 }, (_, i) => addDays(t, i - 6)); }
const dname = d => DIAS_LARGO[(fromIso(d).getDay() + 6) % 7];

function wrapData() {
  const days = weekDates(), set = new Set(days), w = { days };
  // gym
  const gymDays = new Set(); let top = null, best = null;
  for (const [id, arr] of Object.entries(S.logs)) {
    const e = findEx(id); if (!e) continue;
    const inWeek = arr.filter(l => set.has(l.d)); inWeek.forEach(l => gymDays.add(l.d));
    const lw = inWeek.filter(l => l.w > 0).pop(); if (!lw) continue;
    const before = arr.filter(l => l.d < days[0] && l.w > 0).pop();
    if (before && lw.w > before.w && (!best || lw.w - before.w > best.diff)) best = { e, diff: lw.w - before.w, w: lw.w };
    if (!top || lw.w > top.w) top = { e, w: lw.w };
  }
  w.gymDays = gymDays.size; w.gymTop = top; w.gymBest = best;
  w.gymEx = Object.values(S.logs).reduce((a, arr) => a + arr.filter(l => set.has(l.d)).length, 0);
  // comida
  let meals = 0, kc = 0, kd = 0;
  for (const d of days) { const x = S.day[d]; if (!x) continue; const n = Object.keys(x.done || {}).length; meals += n; if (n) { kd++; kc += Object.values(x.done).reduce((a, v) => a + v.k, 0) + (x.free || []).reduce((a, v) => a + v.k, 0); } }
  w.meals = meals; w.kcalAvg = kd ? Math.round(kc / kd) : 0;
  // sueño
  const wk = days.map(d => S.sleep.log[d]).filter(v => v && v.wake).map(v => tmin(v.wake));
  w.wakeAvg = wk.length ? mtime(wk.reduce((a, b) => a + b, 0) / wk.length) : null; w.wakeN = wk.length;
  const durs = days.map(d => S.sleep.log[d]).filter(v => v && v.wake && v.bed).map(v => (tmin(v.wake) - tmin(v.bed) + 1440) % 1440);
  w.sleepAvg = durs.length ? durs.reduce((a, b) => a + b, 0) / durs.length : null;
  // clientes
  w.contacts = days.reduce((a, d) => a + (S.crm.contacts[d] || 0), 0);
  w.leadsNew = S.leads.filter(l => set.has(l.created)).length; w.won = S.leads.filter(l => l.stage === 'ganado').length;
  // hábitos
  const hc = {}; let ht = 0; for (const d of days) for (const k of Object.keys(S.habits[d] || {})) { hc[k] = (hc[k] || 0) + 1; ht++; }
  w.habits = ht; const hb = Object.entries(hc).sort((a, b) => b[1] - a[1])[0]; w.habitBest = hb ? HABITS.find(h => h[0] === hb[0]) : null;
  // puntuación
  const sc = days.map(d => [d, (S.scores || {})[d] || 0]); w.avgScore = Math.round(sc.reduce((a, x) => a + x[1], 0) / 7);
  w.bestDay = sc.slice().sort((a, b) => b[1] - a[1])[0]; w.bestDay = w.bestDay && w.bestDay[1] > 0 ? w.bestDay : null;
  w.total = w.gymEx + w.meals + w.habits + w.contacts + w.wakeN;
  return w;
}

function wrapTitle(w) {
  const c = [[w.gymDays * 3, 'La reina del glúteo 🍑'], [w.contacts / 2, 'Cazaclientes imparable 🎯'], [w.wakeN * 2 + (w.wakeAvg && tmin(w.wakeAvg) < 600 ? 4 : 0), 'Dormilona reformada 🌅'], [w.habits / 2, 'Zen total 🧘‍♀️'], [w.meals / 2, 'Chef de su propia vida 🍳']].sort((a, b) => b[0] - a[0]);
  return c[0][0] > 0 ? c[0][1] : 'La que empieza hoy 🌱';
}

function wrapSlides() {
  const w = wrapData(), a = fromIso(w.days[0]), b = fromIso(w.days[6]);
  const S_ = [];
  const slide = (bg, eyebrow, big, text, count) => S_.push({ bg, eyebrow, big, text, count });
  slide('g1', 'Tu semana', '✨', `Del ${a.getDate()} de ${MESES[a.getMonth()]} al ${b.getDate()} de ${MESES[b.getMonth()]}. Vamos a ver cómo te ha ido…`);
  if (!w.total) {
    slide('g5', 'Semana en blanco', '🌱', 'Todavía no hay datos de esta semana. Marca una comida, apunta un peso o suma un contacto y mañana esto se llena de cosas.');
  } else {
    if (w.gymDays) slide('g2', 'Gimnasio', w.gymDays, `${w.gymDays === 1 ? 'día' : 'días'} de entreno y ${w.gymEx} ejercicios apuntados.${w.gymBest ? ` Lo que más has subido: ${w.gymBest.e.n.split(' (')[0]}, +${String(w.gymBest.diff).replace('.', ',')} kg.` : w.gymTop ? ` Tu peso más alto: ${w.gymTop.e.n.split(' (')[0]}, ${String(w.gymTop.w).replace('.', ',')} kg.` : ''}`, true);
    if (w.meals) slide('g3', 'Comida', w.meals, `comidas del menú marcadas.${w.kcalAvg ? ` Media de ${fmt(w.kcalAvg)} kcal en los días que lo apuntaste.` : ''}`, true);
    if (w.wakeAvg) slide('g4', 'Sueño', w.wakeAvg, `de media al despertarte${w.sleepAvg ? ` · durmiendo ${durText(w.sleepAvg)}` : ''}. ${tmin(w.wakeAvg) <= tmin(S.sleep.iw || S.sleep.tWake) + 20 ? 'Vas en tu hora, ¡qué nivel!' : 'Cada día un poquito antes, vas bien.'}`);
    if (w.contacts) slide('g6', 'RUNMODE', w.contacts, `contactos esta semana${w.leadsNew ? `, ${w.leadsNew} nuevos` : ''}${w.won ? `, ${w.won} cliente${w.won > 1 ? 's' : ''} ganado${w.won > 1 ? 's' : ''} 🎉` : ''}. Cada mensaje es una semilla.`, true);
    if (w.habits) slide('g7', 'Hábitos', w.habits, `hábitos cumplidos${w.habitBest ? `. Tu favorito: ${w.habitBest[1]}` : ''}.`, true);
    if (w.bestDay) slide('g8', 'Tu mejor día', dname(w.bestDay[0]), `con un ${w.bestDay[1]} % de tu día. Media de la semana: ${w.avgScore} %.`);
  }
  const ia = Object.entries(iaS().days).filter(([k]) => w.days.includes(k)).reduce((a, [, v]) => [a[0] + v.l, a[1] + v.c], [0, 0]);
  if (ia[0] + ia[1]) slide('g7', 'Academia IA', ia[0], `lecciones de IA y ${ia[1]} tarjetas repasadas. Así se hace una experta.`, true);
  const bd = baliDays(), bp = baliProgress();
  slide('g9', 'Y ahora…', bd > 0 ? bd : '🌴', bd > 0 ? `días para Bali, con el ${bp.pct} % de la lista hecha. ${bp.pct < 50 ? 'Hay tiempo, pero toca ir tachando.' : 'Vas genial.'}` : '¡Disfruta Bali!');
  S_.push({ bg: 'g10', eyebrow: 'Tu título de la semana', big: '👑', text: wrapTitle(w), title: true });
  return S_;
}

const WRAP = { i: 0, slides: [], timer: null };
function wrapShow() {
  const s = WRAP.slides[WRAP.i]; if (!s) return wrapClose();
  let o = $('#wrap'); if (!o) { o = document.createElement('div'); o.id = 'wrap'; document.body.appendChild(o); }
  o.className = 'wrap ' + s.bg;
  o.innerHTML = `<div class="wbars">${WRAP.slides.map((_, k) => `<i class="${k < WRAP.i ? 'done' : k === WRAP.i ? 'now' : ''}"></i>`).join('')}</div>
    <button class="wx" data-act="wclose" aria-label="Cerrar">✕</button>
    <div class="wbody" key="${WRAP.i}"><p class="eyebrow">${esc(s.eyebrow)}</p>
      <div class="wbig ${s.title ? 'ttl' : ''}">${s.title ? s.big : (s.count ? `<span data-count="${s.big}">0</span>` : esc(String(s.big)))}</div>
      <p class="wtext ${s.title ? 'wt' : ''}">${esc(s.text)}</p>
      ${s.title ? '<button class="btn glass" data-act="wshare">📤 Compartir</button>' : ''}</div>`;
  const c = o.querySelector('[data-count]');
  if (c) { const to = +c.dataset.count, t0 = performance.now(); (function f(t) { const k = clamp((t - t0) / 900, 0, 1); c.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0); }
  clearTimeout(WRAP.timer);
  if (s.title) { setTimeout(() => confetti(3200), 250); } else WRAP.timer = setTimeout(wrapNext, 5200);
}
function wrapNext() { if (WRAP.i < WRAP.slides.length - 1) { WRAP.i++; wrapShow(); } }
function wrapPrev() { if (WRAP.i > 0) { WRAP.i--; wrapShow(); } }
function wrapClose() { clearTimeout(WRAP.timer); const o = $('#wrap'); if (o) o.remove(); }

Object.assign(ACT, {
  wrapped: () => { WRAP.slides = wrapSlides(); WRAP.i = 0; wrapShow(); },
  wclose: () => wrapClose(),
  wshare: () => {
    const w = wrapData(), txt = `Mi semana ✨\n💪 ${w.gymDays} días de gym\n🍽️ ${w.meals} comidas del menú\n💼 ${w.contacts} contactos\n🌱 ${w.habits} hábitos\nTítulo: ${wrapTitle(w)}`;
    if (navigator.share) navigator.share({ text: txt }).catch(() => {}); else copyText(txt);
  }
});
document.addEventListener('click', e => {
  const o = $('#wrap'); if (!o || !o.contains(e.target) || e.target.closest('[data-act]')) return;
  const x = e.clientX / innerWidth; if (x < 0.33) wrapPrev(); else wrapNext();
});

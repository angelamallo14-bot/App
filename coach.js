/* =========================================================
   COACH: aprende de tus pesos, tu peso corporal y tu sueño
   y te dice qué hacer la semana que viene
   ========================================================= */
'use strict';

const sessionsOf = id => (S.logs[id] || []).filter(l => l.w > 0);
function findEx(id) { for (const r of ROUTINE) for (const e of r.ex) if (e.id === id) return e; return null; }

/* Consejo para un ejercicio a partir de su historial y de cómo te sentó */
function advice(e) {
  const ss = sessionsOf(e.id); if (!ss.length) return null;
  const last = ss[ss.length - 1], step = e.step || 2.5, up = Math.round((last.w + step) * 100) / 100;
  let streak = 0; for (let i = ss.length - 1; i >= 0 && ss[i].w === last.w; i--) streak++;
  if (last.r === 'hard') return { t: 'hold', txt: `Fue pesado: repite ${kgText(last.w)} y busca control en cada rep. Cuida el sueño y la comida.` };
  if (last.r === 'easy') return { t: 'up', txt: `Te sobró: la próxima vez prueba ${kgText(up)}.` };
  if (streak >= 3) return { t: 'up', txt: `Llevas ${streak} sesiones con ${kgText(last.w)}: toca subir a ${kgText(up)} (o una rep más por serie).` };
  if (streak === 2) return { t: 'hold', txt: `2 sesiones con ${kgText(last.w)}. Intenta sacar 1 rep extra por serie y a la siguiente subes.` };
  if (ss.length > 1 && last.w > ss[ss.length - 2].w) return { t: 'hold', txt: `Acabas de subir a ${kgText(last.w)}. Mantén 1-2 semanas para asentarlo.` };
  return { t: 'up', txt: `Si te fue bien, la próxima semana sube un poquito: ${kgText(up)}.` };
}

function coachBlock(e, hasToday) {
  const ad = advice(e); if (!ad) return '';
  const t = logToday(e.id), r = t && t.r;
  const chips = hasToday ? `<div class="rpe"><small>¿Cómo ha ido?</small>${[['hard', '😮‍💨 Pesado'], ['ok', '👌 Justo'], ['easy', '💪 Sobrado']].map(([k, n]) => `<button class="chip sm ${r === k ? 'on' : ''}" data-act="rpe" data-v="${e.id}|${k}">${n}</button>`).join('')}</div>` : '';
  return `${chips}<p class="coach ${ad.t}">💡 ${hasToday ? 'Próxima vez: ' : 'Hoy: '}${esc(ad.txt)}</p>`;
}

/* ---- peso corporal → calorías ---- */
function bwAdvice() {
  const arr = S.bw.slice(-8);
  if (arr.length < 2) return { txt: 'Pésate una vez por semana, en ayunas y a la misma hora. Con 3 pesadas empiezo a ajustarte las calorías.' };
  const a = arr[0], b = arr[arr.length - 1], days = (fromIso(b.d) - fromIso(a.d)) / 86400000;
  if (days < 14) return { txt: 'Sigue pesándote cada semana; necesito al menos dos semanas de datos para decirte algo fiable.' };
  const rate = (b.w - a.w) / (days / 7);
  const r = Math.round(rate * 100) / 100, rt = String(r).replace('.', ',');
  if (rate < 0.05) return { txt: `Tu peso lleva estable (${rt} kg/sem). Para coger volumen, sube unas 150 kcal al día (por ejemplo, una tostada con crema de cacahuete).`, btn: ['kcal', '+150', 'Subir 150 kcal'] };
  if (rate > 0.25) return { txt: `Subes rápido (${rt} kg/sem). Para que sea volumen limpio, baja unas 100 kcal al día.`, btn: ['kcal', '-100', 'Bajar 100 kcal'] };
  return { txt: `Ritmo perfecto (${rt} kg/sem): estás cogiendo volumen despacito y limpio. No cambies nada 💛` };
}

function insights() {
  const out = [], today = iso(new Date());
  const mains = mainExercises();
  const plateau = mains.filter(e => { const ss = sessionsOf(e.id); if (ss.length < 3) return false; const l = ss[ss.length - 1].w; return ss.slice(-3).every(x => x.w === l); });
  if (plateau.length) out.push({ e: '📈', t: `${plateau.map(e => e.n.split(' (')[0]).join(', ')}: 3 sesiones seguidas con el mismo peso. Esta semana sube un poquito o añade una rep.` });
  const grew = mains.filter(e => { const ss = sessionsOf(e.id).slice(-4); return ss.length >= 2 && ss[ss.length - 1].w > ss[0].w; });
  if (grew.length) out.push({ e: '🎉', t: `Has subido peso en ${grew.length} ejercicio${grew.length > 1 ? 's' : ''} principal${grew.length > 1 ? 'es' : ''} últimamente. Sigue así.` });
  const first = Object.values(S.logs).flat().map(l => l.d).sort()[0];
  if (first) {
    if (!S.settings.blockStart) S.settings.blockStart = first;
    const wk = Math.floor((fromIso(today) - fromIso(S.settings.blockStart)) / 86400000 / 7);
    if (wk >= 6) out.push({ e: '🛌', t: `Llevas ${wk} semanas seguidas apretando. Esta semana de descarga: mismos ejercicios con el 85-90 % del peso.`, btn: ['deload', '', 'Hecho, nuevo bloque'] });
  }
  const bd = baliDays();
  if (bd > 0 && bd <= 10) out.push({ e: '✈️', t: `Faltan ${bd} días para Bali: mantén los pesos, no busques récords y duerme bien para llegar fresca.` });
  const avg = avgSleepMin();
  if (avg && avg < 420) out.push({ e: '😴', t: `Duermes de media ${durText(avg)}. Para ganar músculo, apunta a 7-9 h: es donde se construye.` });
  const bw = bwAdvice(); out.push({ e: '⚖️', t: bw.txt, btn: bw.btn });
  return out;
}

function coachCard(compact) {
  const list = insights().slice(0, compact ? 3 : 6);
  if (!list.length) return '';
  return `<section class="card coachcard"><h2>🧠 Tu coach</h2>${list.map(i => `<div class="ins"><span>${i.e}</span><p>${esc(i.t)}</p>${i.btn ? `<button class="btn ghost sm" data-act="coachbtn" data-v="${i.btn[0]}|${i.btn[1]}">${i.btn[2]}</button>` : ''}</div>`).join('')}</section>`;
}

function bodyWeightCard() {
  const bw = bwAdvice(), last = S.bw[S.bw.length - 1];
  return `<section class="card"><h2>⚖️ Mi peso corporal</h2>
    <div class="row"><label class="wbox"><input id="bwIn" type="number" inputmode="decimal" step="0.1" placeholder="${last ? last.w : '54'}"><span>kg</span></label><button class="btn main" data-act="addbw">Apuntar hoy</button></div>
    ${S.bw.length ? chartSVG('bw', S.bw, 'kg') : ''}
    <p class="desc">${esc(bw.txt)}</p>${bw.btn ? `<button class="btn ghost wide" data-act="coachbtn" data-v="${bw.btn[0]}|${bw.btn[1]}">${bw.btn[2]}</button>` : ''}</section>`;
}

Object.assign(ACT, {
  rpe: v => { const [id, r] = v.split('|'), t = logToday(id); if (t) { t.r = t.r === r ? '' : r; save(); render(); } },
  addbw: () => {
    const w = parseFloat(($('#bwIn').value || '').replace(',', '.'));
    if (!(w > 25 && w < 200)) { toast('Pon tu peso en kg'); return; }
    const t = iso(new Date()), e = S.bw.find(x => x.d === t); if (e) e.w = w; else S.bw.push({ d: t, w });
    S.bw.sort((a, b) => a.d.localeCompare(b.d)); save(); render(); toast('Peso apuntado ✔');
  },
  coachbtn: v => {
    const [k, p] = v.split('|');
    if (k === 'kcal') { S.settings.kcal += parseInt(p); S.plan = Object.fromEntries(Object.entries(S.plan).filter(([d]) => d < iso(new Date()))); save(); render(); toast(`Objetivo: ${S.settings.kcal} kcal. Menús nuevos adaptados`); }
    if (k === 'deload') { S.settings.blockStart = iso(new Date()); save(); render(); toast('Nuevo bloque empezado 💪'); }
  }
});

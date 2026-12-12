/* =========================================================
   SUEÑO: horario que se va adelantando solo, registro,
   alarma de mesita (respaldo) y guía para bloquear apps
   ========================================================= */
'use strict';

const tmin = s => { const [h, m] = (s || '00:00').split(':').map(Number); return h * 60 + m; };
const mtime = n => { n = ((Math.round(n) % 1440) + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };
const nowHM = () => { const d = new Date(); return mtime(d.getHours() * 60 + d.getMinutes()); };
function durText(min) { const h = Math.floor(min / 60), m = Math.round(min % 60); return `${h} h${m ? ' ' + m + ' min' : ''}`; }

/* Hora a la que toca despertarse ahora (va bajando hacia tu objetivo) */
function sleepPlan() {
  const sl = S.sleep;
  if (!sl.iw) sl.iw = sl.curWake;
  if (tmin(sl.iw) < tmin(sl.tWake)) sl.iw = sl.tWake;
  return { wake: sl.iw, bed: mtime(tmin(sl.iw) - sl.need * 60) };
}
function wakeLogs() { return Object.entries(S.sleep.log).filter(([, v]) => v.wake).sort((a, b) => b[0].localeCompare(a[0])); }

/* "Aprende": 3 días seguidos cumpliendo → adelanta 15 min; si va mal, te lo dice */
function evalSleep(quiet) {
  const sl = S.sleep, plan = sleepPlan(), logs = wakeLogs();
  let msg = '';
  if (logs.length >= 3 && tmin(sl.iw) > tmin(sl.tWake)) {
    const last3 = logs.slice(0, 3);
    const okAll = last3.every(([, v]) => tmin(v.wake) <= tmin(sl.iw) + 20);
    if (okAll && sl.lastAdv !== last3[0][0]) {
      sl.iw = mtime(Math.max(tmin(sl.tWake), tmin(sl.iw) - 15)); sl.lastAdv = last3[0][0]; save();
      msg = `¡Subes de nivel! Nueva hora de despertar: ${sl.iw}`;
      if (!quiet) toast(msg);
    }
  }
  return msg;
}
function sleepAdvice() {
  const sl = S.sleep, logs = wakeLogs().slice(0, 4);
  if (logs.length < 3) return 'Apunta tu hora de despertar unos días y me adapto a ti: cada vez que cumplas 3 días seguidos, adelanto 15 minutos.';
  const late = logs.filter(([, v]) => tmin(v.wake) > tmin(sl.iw) + 60).length;
  if (late >= 3) return 'Te está costando. No pasa nada: mantén esta hora unos días más antes de adelantar. Si te acuestas más pronto, el despertar llega solo.';
  if (tmin(sl.iw) <= tmin(sl.tWake)) return '¡Ya estás en tu hora objetivo! Ahora toca mantenerla, también los fines de semana (±1 h).';
  return 'Vas bien. Con 3 días seguidos a esta hora, adelanto otros 15 minutos.';
}
function nightKey(d = new Date()) { const t = iso(d); return d.getHours() >= 12 ? addDays(t, 1) : t; }
function sleepStats() {
  const rows = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(iso(new Date()), -i), v = S.sleep.log[d];
    if (v && (v.wake || v.bed)) rows.push({ d, ...v, dur: v.wake && v.bed ? ((tmin(v.wake) - tmin(v.bed) + 1440) % 1440) : null });
  }
  return rows;
}
function avgSleepMin() { const r = sleepStats().filter(x => x.dur); return r.length >= 3 ? r.reduce((a, x) => a + x.dur, 0) / r.length : null; }

const NIGHT = [['reloj', 'Alarma del Reloj puesta, volumen al máximo'], ['cargador', ' Móvil cargando lejos de la cama'], ['modo', ' Modo sueño activado (apps sociales bloqueadas)'], ['agua', ' Agua en la mesita'], ['bolsa', ' Bolsa del gym / ropa preparada'], ['agenda', ' He mirado la agenda de mañana']];
const MORNING = [['luz', ' Luz natural nada más levantarme'], ['agua', ' Vaso de agua'], ['desayuno', ' Desayuno del menú']];

/* ---------- vista ---------- */
function viewSueno() {
  const sl = S.sleep, plan = sleepPlan(), today = iso(new Date()), key = nightKey(), cur = sl.log[key] || {};
  const rt = sl.routine[today] || {};
  const rows = sleepStats().map(r => {
    const ok = r.wake && tmin(r.wake) <= tmin(plan.wake) + 20;
    return `<li><span>${DIAS[(fromIso(r.d).getDay() + 6) % 7]} ${fromIso(r.d).getDate()}</span><span>${r.bed ? ' ' + r.bed : ''}</span><span class="${r.wake ? (ok ? 'okc' : 'late') : ''}">${r.wake ? ' ' + r.wake : ''}</span><em>${r.dur ? durText(r.dur) : ''}</em></li>`;
  }).join('');
  const avg = avgSleepMin();
  const chk = (list, kind) => list.map(([k, t]) => `<li class="it ${rt[kind + k] ? 'on' : ''}"><label><input type="checkbox" data-rt="${kind}${k}" ${rt[kind + k] ? 'checked' : ''}><span class="cb"></span><span class="nm">${t}</span></label></li>`).join('');
  const suppItem = k => { const sp = SUPPS.find(x => x[0] === k), on = suppsToday()[k]; return `<li class="it ${on ? 'on' : ''}"><label><input type="checkbox" data-supp="${k}" ${on ? 'checked' : ''}><span class="cb"></span><span class="nm">${sp[1]} ${sp[2]}<small class="when">${esc(sp[4])}</small></span></label></li>`; };
  const hour = new Date().getHours();
  const hello = hour >= 21 || hour < 5 ? 'Ya es hora de ir bajando el ritmo ' : 'Tu horario de hoy';
  return `<header class="top"><div><p class="eyebrow">Sueño</p><h1>Mi descanso</h1></div></header>
  <section class="card hero night">
    <p class="hsub">${hello}</p>
    <div class="two big2"><div><small>Despertar</small><b>${plan.wake}</b></div><div><small>A la cama</small><b>${plan.bed}</b></div></div>
    <p class="hsub">Objetivo final: despertar a las ${sl.tWake}. Voy adelantando 15 min cada vez que cumples 3 días seguidos.</p>
    <div class="row two2"><button class="btn glass" data-act="sbed"> Me voy a dormir</button><button class="btn glass" data-act="swake"> Me he levantado</button></div>
  </section>
  <section class="card"><h2> Lo que he aprendido de ti</h2><p class="desc">${esc(sleepAdvice())}</p>
    ${avg ? `<p class="sub">Media de sueño (última semana): <b>${durText(avg)}</b>${avg < 420 ? ' · duermes poco: te frena el músculo y el ánimo' : ''}</p>` : ''}</section>
  <section class="card"><h2>Esta noche</h2>
    <div class="row"><label class="fld half">Me acosté<input type="time" id="lBed" value="${cur.bed || ''}"></label><label class="fld half">Me levanté<input type="time" id="lWake" value="${cur.wake || ''}"></label></div>
    <button class="btn ghost wide" data-act="slog">Guardar horas</button>
    ${rows ? `<ul class="sleeplog">${rows}</ul>` : ''}</section>
  <section class="card"><h2> Rutina de noche</h2><ul class="shop its">${chk(NIGHT, 'n')}${suppItem('magnesio')}</ul>
    <h2 style="margin-top:14px"> Rutina de mañana</h2><ul class="shop its">${suppItem('hierro')}${chk(MORNING, 'm')}</ul></section>
  <section class="card"><h2>Tu alarma de verdad</h2>
    <p class="sub awhy"><b>iPhone:</b> en la app Reloj, pestaña Alarma, crea la alarma y ponle el sonido más fuerte. Esa suena aunque el móvil esté en silencio o en modo Concentración. Los avisos del calendario, en cambio, el modo Sueño o No molestar los silencia.</p>
    <p class="sub">Una web no puede sonar con el móvil bloqueado. Para despertarte usa la app <b>Reloj</b> del móvil: ponla a las <b>${plan.wake}</b>, con el volumen de alarma al máximo y una segunda alarma 10 minutos después de respaldo.</p></section>
  <section class="card"><h2>Recordatorio de mesita (extra)</h2>
    <p class="sub">Solo funciona si la pantalla se queda encendida y esta página abierta. No sustituye al Reloj.</p>
    <p class="sub awstat">${alarmEnvNote()}</p>
    <div class="row"><input type="time" id="aTime" value="${S.alarm.time}"><button class="btn main" data-act="aarm">Activar</button></div>
    <button class="btn link" data-act="atest">Probar el sonido</button></section>
  <section class="card tipcard"><h2> Bloquear redes y subir la alarma</h2>
    <p class="sub">Una web no puede tocar otras apps ni el volumen del sistema (lo prohíbe el móvil por seguridad). Pero tu móvil ya lo trae, y se activa en 2 minutos:</p>
    <div class="seg slim"><button class="${ui.os === 'ios' ? 'on' : ''}" data-act="os" data-v="ios">iPhone</button><button class="${ui.os !== 'ios' ? 'on' : ''}" data-act="os" data-v="android">Android</button></div>
    ${ui.os === 'ios' ? `<ol class="steps">
      <li><b>Bloquear redes de noche:</b> Ajustes → Concentración → Reposo (o crea una nueva) → Apps → «Silenciar apps» y elige Instagram, TikTok, etc. Activa «Programar» con tu hora de dormir.</li>
      <li><b>Límite de uso:</b> Ajustes → Tiempo de uso → Límites de apps → Añadir límite (por ejemplo 30 min al día en redes).</li>
      <li><b>Que no puedas saltártelo:</b> Tiempo de uso → «Usar código de Tiempo de uso» y pídele a alguien de confianza que lo ponga sin decírtelo.</li>
      <li><b>Volumen de la alarma:</b> en la app Reloj, la alarma suena con el volumen de «Timbre y alertas». Ajustes → Sonidos y vibración → sube ese deslizador. Desactiva «Cambiar con botones».</li>
      <li><b>Alarma sin botón de posponer:</b> en Reloj → Alarma → Editar → quita «Posponer».</li></ol>`
    : `<ol class="steps">
      <li><b>Bloquear redes de noche:</b> Ajustes → Bienestar digital y control parental → Modo descanso (o «Modo concentración») → elige las apps y programa el horario.</li>
      <li><b>Límite de uso:</b> en Bienestar digital, toca el gráfico → temporizador de la app → pon un límite diario a cada red.</li>
      <li><b>Volumen de la alarma:</b> app Reloj → Ajustes → Volumen de la alarma, súbelo al máximo. Activa «Aumentar volumen gradualmente» si lo tienes.</li>
      <li><b>Que no puedas saltártelo:</b> pide a alguien que ponga el PIN del control parental y no te lo diga.</li></ol>`}
    <p class="sub">Los nombres pueden variar un poco según el modelo y la versión.</p></section>`;
}

/* ---------- acciones ---------- */
Object.assign(ACT, {
  os: v => { ui.os = v; render(); },
  sbed: () => { const d = new Date(), k = nightKey(d); (S.sleep.log[k] = S.sleep.log[k] || {}).bed = nowHM(); save(); render(); toast('Buenas noches  Apunto tu hora'); },
  swake: () => {
    const k = iso(new Date()); (S.sleep.log[k] = S.sleep.log[k] || {}).wake = nowHM(); save();
    const m = evalSleep(true); render(); toast(m || 'Buenos días  Apunto tu hora');
  },
  slog: () => {
    const k = nightKey(), bed = $('#lBed').value, wake = $('#lWake').value, e = S.sleep.log[k] = S.sleep.log[k] || {};
    if (bed) e.bed = bed; if (wake) e.wake = wake; save();
    const m = evalSleep(true); render(); toast(m || 'Guardado ✓');
  },
  aarm: () => { const t = $('#aTime').value; if (!t) return; S.alarm.time = t; save(); armAlarm(); },
  atest: () => { audioUnlock(); startRing(true); }
});
document.addEventListener('change', e => {
  const r = e.target.dataset && e.target.dataset.rt;
  if (r) { const d = iso(new Date()), o = S.sleep.routine[d] = S.sleep.routine[d] || {}; if (e.target.checked) o[r] = true; else delete o[r]; save(); render(); }
});

/* =========================================================
   ALARMA DE MESITA
   ========================================================= */
let actx = null, armed = null, ringTimer = null, wlock = null, tick = null, ringState = null;

function audioUnlock() {
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { /* sin audio */ }
}
function beep() {
  if (!actx) return;
  const t = actx.currentTime, g = actx.createGain(); g.connect(actx.destination);
  [0, 0.18, 0.36].forEach(off => {
    const o = actx.createOscillator(); o.type = 'square'; o.frequency.value = off === 0.18 ? 1320 : 990; o.connect(g);
    g.gain.setValueAtTime(0.0001, t + off); g.gain.exponentialRampToValueAtTime(1, t + off + 0.01); g.gain.setValueAtTime(1, t + off + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.16);
    o.start(t + off); o.stop(t + off + 0.17);
  });
}
async function keepAwake() {
  try { if ('wakeLock' in navigator) { wlock = await navigator.wakeLock.request('screen'); wlock.addEventListener('release', () => { wlock = null; lostAt = lostAt || nowHM(); }); } } catch (e) { wlock = null; }
  return !!wlock;
}
let lostAt = null;
function inFrame() { try { return window.self !== window.top; } catch (e) { return true; } }
function alarmEnvNote() {
  if (!('wakeLock' in navigator)) return 'Aviso: este navegador no permite mantener la pantalla encendida. La alarma de mesita no es fiable aquí.';
  if (inFrame()) return 'Aviso: abierta dentro de otra página el móvil suele impedir mantener la pantalla encendida. Mejor úsala desde la app instalada.';
  return 'Si bloqueas la pantalla a mano, no sonará.';
}
document.addEventListener('visibilitychange', () => {
  if (!armed) return;
  if (document.visibilityState === 'hidden') { lostAt = lostAt || nowHM(); return; }
  keepAwake().then(() => {
    const w = $('#awarn');
    if (lostAt) { const t = lostAt; lostAt = null; if (w) w.textContent = 'La pantalla se bloqueó a las ' + t + ': mientras tanto la alarma no puede sonar. Usa la del Reloj.'; if (nowHM() >= armed && !ringState) startRing(false); }
  });
});

function overlay(html) {
  let o = $('#ov'); if (!o) { o = document.createElement('div'); o.id = 'ov'; document.body.appendChild(o); }
  o.innerHTML = html; o.className = 'ov show'; return o;
}
function closeOverlay() { const o = $('#ov'); if (o) o.className = 'ov'; }

async function armAlarm() {
  audioUnlock(); armed = S.alarm.time; clearInterval(tick); lostAt = null;
  const ok = await keepAwake();
  const clock = () => { const el = $('#aclock'); if (el) el.textContent = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }); };
  overlay(`<div class="ovin dark"><p class="eyebrow">Recordatorio activado</p><div id="aclock" class="bigclock"></div><p class="hsub">Sonará a las <b>${armed}</b> si la pantalla sigue encendida.<br>Deja el móvil cargando y no cierres esta pantalla.</p>
    <p class="hsub" id="awarn">${ok ? 'Pantalla protegida: no se apagará sola.' : 'Aviso: no puedo mantener la pantalla encendida. Si se bloquea, NO sonará. Pon también la alarma del Reloj.'}</p>
    <button class="btn glass" data-act="adisarm">Cancelar</button></div>`);
  clock();
  tick = setInterval(() => { clock(); if (armed && nowHM() === armed && !ringState) { startRing(false); } }, 1000);
}
ACT.adisarm = () => { armed = null; clearInterval(tick); if (wlock) { wlock.release().catch(() => {}); wlock = null; } closeOverlay(); };

function newSum() { const a = 12 + Math.floor(Math.random() * 78), b = 12 + Math.floor(Math.random() * 78); return { a, b }; }
function startRing(test) {
  audioUnlock(); ringState = { need: test ? 1 : 3, sum: newSum(), test };
  clearInterval(ringTimer); beep(); ringTimer = setInterval(() => { beep(); if (navigator.vibrate) navigator.vibrate([300, 150, 300]); }, 700);
  paintRing();
}
function paintRing(wrong) {
  const r = ringState;
  overlay(`<div class="ovin ring"><p class="eyebrow">${r.test ? 'Prueba de sonido' : ' ¡Arriba!'}</p><div class="bigclock">${nowHM()}</div>
    <p class="hsub">Resuelve ${r.need > 1 ? r.need + ' sumas' : 'la suma'} para parar la alarma</p>
    <div class="sum">${r.sum.a} + ${r.sum.b} = ?</div>
    <input id="ans" type="number" inputmode="numeric" placeholder="Resultado" autocomplete="off">
    ${wrong ? '<p class="late">Esa no era  Prueba otra vez</p>' : ''}
    <button class="btn glass" data-act="aans">Comprobar</button></div>`);
  const inp = $('#ans'); if (inp) inp.focus();
}
ACT.aans = () => {
  const r = ringState; if (!r) return;
  if (parseInt($('#ans').value) === r.sum.a + r.sum.b) {
    r.need--; r.sum = newSum();
    if (r.need <= 0) {
      clearInterval(ringTimer); if (navigator.vibrate) navigator.vibrate(0);
      const test = r.test; ringState = null;
      if (!test) { armed = null; clearInterval(tick); const k = iso(new Date()); (S.sleep.log[k] = S.sleep.log[k] || {}).wake = nowHM(); save(); evalSleep(true); }
      closeOverlay(); render(); toast(test ? 'Sonido probado ✓' : 'Buenos días  Ya estás despierta');
      return;
    }
    paintRing(false);
  } else paintRing(true);
};
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'ans') ACT.aans(); });

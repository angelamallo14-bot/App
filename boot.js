/* Arranque de la app (se carga el último) */
'use strict';
$('.tabbar').innerHTML = [['hoy', 'Hoy'], ['dieta', 'Dieta'], ['feed', 'Para ti'], ['gym', 'Gym'], ['plan', 'Plan']]
  .map(([k, n]) => `<button data-tab="${k}" class="${k === 'feed' ? 'fab' : ''}">${ICONS[k]}<span>${n}</span></button>`).join('');
if (!S.settings.lux) { S.settings.lux = 1; S.settings.theme = 'light'; save(); }
if (!S.sleep.w9) { S.sleep.w9 = 1; S.sleep.iw = '09:00'; S.sleep.curWake = '09:00'; S.alarm.time = '09:00'; save(); }
applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
evalSleep(true);
render();
splash();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

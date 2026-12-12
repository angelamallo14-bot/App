/* Arranque de la app (se carga el último) */
'use strict';
$('.tabbar').innerHTML = [['hoy', 'Hoy'], ['dieta', 'Dieta'], ['feed', 'Para ti'], ['gym', 'Gym'], ['plan', 'Plan']]
  .map(([k, n]) => `<button data-tab="${k}" class="${k === 'feed' ? 'fab' : ''}">${ICONS[k]}<span>${n}</span></button>`).join('');
if (!S.settings.lux) { S.settings.lux = 1; S.settings.theme = 'light'; save(); }
applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
evalSleep(true);
render();
splash();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

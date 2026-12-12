/* Arranque de la app (se carga el último) */
'use strict';
$('.tabbar').innerHTML = [['hoy', 'Hoy'], ['dieta', 'Dieta'], ['gym', 'Gym'], ['plan', 'Plan'], ['sueno', 'Sueño'], ['clientes', 'Clientes']]
  .map(([k, n]) => `<button data-tab="${k}">${ICONS[k]}<span>${n}</span></button>`).join('');
applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
evalSleep(true);
render();
splash();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

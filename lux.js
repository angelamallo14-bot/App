/* Capa editorial: frases, titulares gigantes y contraste de tamaños */
'use strict';
const PQ = {
  hoy: [['Hoy', 'brillas', 'sin pedir permiso'], ['Tu futuro yo', 'ya te lo agradece', ''], ['No vas tarde', 'te estás construyendo', ''], ['Disciplina', 'es quererte a largo plazo', ''], ['Hazlo', 'con miedo', 'pero hazlo'], ['Eres la prueba', 'de que se puede', ''], ['Pequeños pasos', 'vida enorme', '']],
  dieta: [['Come para rendir', 'no para castigarte', ''], ['Nutrirte', 'es un acto de amor propio', ''], ['Constancia', 'no perfección', '']],
  gym: [['Más fuerte', 'que ayer', ''], ['El cuerpo que quieres', 'se hace los días que no te apetece', ''], ['Cada serie', 'cuenta', ''], ['Pesa menos la excusa', 'que la barra', '']],
  plan: [['Lo que no se agenda', 'no pasa', ''], ['Bali', 'no se va a ganar sola', ''], ['Tu tiempo', 'es tu mayor lujo', '']],
  sueno: [['Dormir también', 'es productivo', ''], ['Descansar', 'no es rendirse', ''], ['Mañana', 'te lo agradece', '']],
  clientes: [['Cada no', 'te acerca a un sí', ''], ['Cobra', 'lo que vales', ''], ['Constancia', 'convierte a desconocidos en clientes', ''], ['RUNMODE', 'se construye mensaje a mensaje', '']],
  ia: [['Aprende lo que', 'otros no se atreven', ''], ['Experta no es quien lo sabe todo', 'sino quien lo mide', ''], ['Hoy una lección', 'mañana una ventaja', '']]
};
const MARQ = {
  hoy: ['Fuerte', 'Constante', 'Imparable', 'Radiante', 'Disciplinada', 'Libre'],
  dieta: ['Nutrida', 'Ligera', 'Con energía', 'Sin culpa', 'Constante'],
  gym: ['Más fuerte', 'Un set más', 'Glúteo', 'Progreso', 'Sin excusas'],
  plan: ['Bali 12 enero', 'Organizada', 'Con plan', 'Imparable'],
  sueno: ['Descansa', 'Recarga', 'Duerme', 'Despierta temprano'],
  clientes: ['RUNMODE', 'Cada mensaje cuenta', 'Constancia', 'Cobra lo que vales'],
  ia: ['Experta en IA', 'Aprende', 'Construye', 'Evalúa', 'Domina']
};
function marq(tab) {
  const w = MARQ[tab]; if (!w) return '';
  const row = w.map(x => `<span>${esc(x)}</span><i></i>`).join('');
  return `<div class="marq" aria-hidden="true"><div class="marq-in">${row}${row}${row}${row}</div></div>`;
}
const PQ_STYLE = ['inv', 'big', 'line', 'big', 'inv'];
function pqPick(tab, slot) {
  const l = PQ[tab]; if (!l) return '';
  const d = new Date(), seed = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate() + (ui.pqn || 0) + slot * 3 + tab.length;
  const [a, b, c] = l[seed % l.length];
  const style = PQ_STYLE[(seed + slot) % PQ_STYLE.length];
  return `<div class="pq pq-${style}" data-act="pqn" role="button">${a ? `<p class="pq-s">${esc(a)}</p>` : ''}<p class="pq-b">${esc(b)}</p>${c ? `<p class="pq-e">${esc(c)}</p>` : ''}</div>`;
}
function luxeInject() {
  const main = $('#main'), tab = ui.tab;
  if (!main || !PQ[tab]) return;
  if (tab === 'ia' && ui.iaView && ui.iaView !== 'home') return;
  const top = main.querySelector('header.top');
  if (tab === 'hoy') {
    const wb = main.querySelector('.wrapbanner');
    if (top) top.insertAdjacentHTML('afterend', marq('hoy') + pqPick('hoy', 0));
    if (wb) wb.insertAdjacentHTML('beforebegin', pqPick('hoy', 2));
    main.insertAdjacentHTML('beforeend', pqPick('hoy', 4));
    luxeReveal(main);
    return;
  }
  if (top) top.insertAdjacentHTML('afterend', marq(tab));
  main.insertAdjacentHTML('beforeend', pqPick(tab, 1));
  luxeReveal(main);
}
ACT.pqn = () => { ui.pqn = (ui.pqn || 0) + 1; render(); };
const _renderBase = render;
render = function () { _renderBase(); luxeInject(); };

let rvObs = null;
function luxeReveal(main) {
  if (!('IntersectionObserver' in window)) return;
  rvObs = rvObs || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rvObs.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  main.querySelectorAll('.card, .tile, .pq, .scorehero, .ahora, .wrapbanner').forEach((el, i) => {
    if (el.getBoundingClientRect().top < innerHeight * 0.95) return;
    el.classList.add('rv'); rvObs.observe(el);
  });
}

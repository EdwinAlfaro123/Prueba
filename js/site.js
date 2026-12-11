// Menú móvil: aria-expanded, Escape cierra, bloquea el scroll.
const btn = document.querySelector('.nav-btn');
const menu = document.getElementById('menu');
const ancho = matchMedia('(min-width: 760px)');

function abrir(si) {
  btn.setAttribute('aria-expanded', String(si));
  document.documentElement.classList.toggle('menu-abierto', si);
}

btn.addEventListener('click', () => abrir(btn.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
    abrir(false);
    btn.focus();
  }
});
ancho.addEventListener('change', e => { if (e.matches) abrir(false); });

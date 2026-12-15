import { h } from '../core/dom.js';
import { NavBar } from '../components/nav-bar.js';

const TITLES = { lista: 'Lista', favoritos: 'Favoritos', menu: 'Menu' };

// Telas dos ícones do rodapé que ainda serão definidas.
export function SoonView({ nome }) {
  return h(
    'div',
    { class: 'screen screen--home' },
    h('main', { class: 'content soon soon--full' }, h('h1', {}, TITLES[nome] ?? 'Em breve'), h('p', {}, 'Esta área será definida nas próximas etapas.')),
    NavBar({ active: nome })
  );
}

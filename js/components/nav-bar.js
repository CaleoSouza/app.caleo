import { h } from '../core/dom.js';
import { icon } from './icons.js';
import { navigate } from '../core/router.js';

const ITEMS = [
  { id: 'home', icon: 'home', label: 'Início', path: '/' },
  { id: 'lista', icon: 'list', label: 'Lista', path: '/em-breve/lista' },
  { id: 'favoritos', icon: 'heart', label: 'Favoritos', path: '/em-breve/favoritos' },
  { id: 'menu', icon: 'grid', label: 'Menu', path: '/em-breve/menu' },
];

export function NavBar({ active = 'home' }) {
  const el = h('nav', { class: 'navbar', 'aria-label': 'Navegação principal' });
  for (const item of ITEMS) {
    el.append(
      h(
        'button',
        {
          class: 'navbar__item' + (item.id === active ? ' is-active' : ''),
          'aria-label': item.label,
          'aria-current': item.id === active ? 'page' : null,
          onclick: () => navigate(item.path),
        },
        icon(item.icon)
      )
    );
  }
  return el;
}

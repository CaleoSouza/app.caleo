import { h } from '../core/dom.js';
import { icon } from './icons.js';
import { openSheet } from './sheet.js';

export const SCOPES = [
  { id: 'eventos', label: 'Eventos' },
  { id: 'locais', label: 'Locais' },
  { id: 'orcamentos', label: 'Orçamentos' },
  { id: 'loja', label: 'Loja' },
];

// Barra de busca + botão de filtro por categoria. Estado em `state.scopes`.
export function SearchBar({ state, onChange }) {
  const input = h('input', {
    class: 'search__input',
    type: 'search',
    placeholder: 'Pesquisar',
    'aria-label': 'Pesquisar',
    autocomplete: 'off',
    enterkeyhint: 'search',
  });
  input.addEventListener('input', () => onChange(input.value));

  const filterBtn = h('button', { class: 'search__filter', 'aria-label': 'Filtrar por categoria', onclick: openFilter }, icon('sliders'));
  const badge = h('span', { class: 'search__badge', hidden: true });
  filterBtn.append(badge);

  function refreshBadge() {
    const active = state.scopes.length < SCOPES.length;
    badge.hidden = !active;
    badge.textContent = state.scopes.length;
  }

  function openFilter() {
    openSheet({
      title: 'Buscar em',
      onClose: () => onChange(input.value),
      content: () => {
        const list = h('div', { class: 'filter-list' });
        for (const scope of SCOPES) {
          const on = () => state.scopes.includes(scope.id);
          const row = h('button', { class: 'filter-row', role: 'checkbox' });
          const paint = () => {
            row.setAttribute('aria-checked', on());
            row.classList.toggle('is-on', on());
          };
          row.append(h('span', {}, scope.label), h('span', { class: 'filter-row__box' }, icon('check')));
          row.addEventListener('click', () => {
            state.scopes = on() ? state.scopes.filter((s) => s !== scope.id) : [...state.scopes, scope.id];
            paint();
            refreshBadge();
          });
          paint();
          list.append(row);
        }
        return list;
      },
    });
  }

  refreshBadge();
  const el = h('div', { class: 'search' }, h('span', { class: 'search__icon' }, icon('search')), input, filterBtn);
  return { el, input };
}

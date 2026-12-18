import { h } from '../core/dom.js';
import { icon } from './icons.js';

export const SECTIONS = [
  { id: 'calendario', label: 'Calendário' },
  { id: 'eventos', label: 'Eventos' },
  { id: 'orcamentos', label: 'Orçamentos' },
  { id: 'loja', label: 'Loja' },
  { id: 'outros', label: 'Outros' },
];

// Botões de seção. Clicar na seção ativa volta para a Home.
export function SectionChips({ active, onSelect }) {
  const el = h('div', { class: 'chips', role: 'tablist' });
  for (const s of SECTIONS) {
    el.append(
      h(
        'button',
        {
          class: 'chip' + (s.id === active ? ' is-active' : ''),
          role: 'tab',
          'aria-selected': s.id === active,
          onclick: () => onSelect(s.id === active ? null : s.id),
        },
        s.label
      )
    );
  }
  return el;
}

// Chip com ícone de fechar usado nos filtros (calendário).
export function FilterChip({ label, active, onToggle }) {
  return h(
    'button',
    { class: 'chip chip--filter' + (active ? ' is-active' : ''), 'aria-pressed': active, onclick: onToggle },
    active ? icon('close') : null,
    label
  );
}

import { h } from '../core/dom.js';
import { icon } from './icons.js';

// Bottom sheet genérico. Retorna { close } e remove-se do DOM ao fechar.
export function openSheet({ title, content, onClose }) {
  const close = () => {
    root.classList.remove('is-open');
    setTimeout(() => root.remove(), 200);
    onClose?.();
  };
  const root = h(
    'div',
    { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div', { class: 'sheet__backdrop', onclick: close }),
    h(
      'div',
      { class: 'sheet__panel' },
      h('div', { class: 'sheet__grip' }),
      h(
        'div',
        { class: 'sheet__head' },
        h('h2', { class: 'sheet__title' }, title),
        h('button', { class: 'icon-btn', 'aria-label': 'Fechar', onclick: close }, icon('close'))
      ),
      content(close)
    )
  );
  document.body.append(root);
  requestAnimationFrame(() => root.classList.add('is-open'));
  return { close };
}

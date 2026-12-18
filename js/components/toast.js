import { h } from '../core/dom.js';

let timer;

// Aviso curto na parte de baixo da tela.
export function toast(text) {
  document.querySelector('.toast')?.remove();
  clearTimeout(timer);
  const el = h('div', { class: 'toast', role: 'status' }, text);
  document.body.append(el);
  timer = setTimeout(() => el.remove(), 2600);
}

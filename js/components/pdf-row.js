import { h } from '../core/dom.js';
import { icon } from './icons.js';
import { tamanho } from '../data/assets.js';

// Linha de um PDF de orçamento: abrir (nova aba) e baixar.
export function PdfRow(o, { showYear = false } = {}) {
  return h(
    'div',
    { class: 'pdf' },
    h('span', { class: 'pdf__icon' }, icon('file')),
    h(
      'span',
      { class: 'pdf__main' },
      h('span', { class: 'pdf__title' }, o.titulo),
      h('span', { class: 'pdf__sub' }, `${showYear ? `${o.ano} · ` : ''}PDF · ${tamanho(o.bytes)}`)
    ),
    h('a', { class: 'icon-btn pdf__btn', href: o.url, target: '_blank', rel: 'noopener', 'aria-label': `Abrir ${o.titulo} ${o.ano}` }, icon('external')),
    h('a', { class: 'icon-btn pdf__btn pdf__btn--dark', href: o.url, download: o.arquivo, 'aria-label': `Baixar ${o.titulo} ${o.ano}` }, icon('download'))
  );
}

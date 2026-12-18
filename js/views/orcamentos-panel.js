import { h } from '../core/dom.js';
import { anosOrcamentos, orcamentos } from '../data/assets.js';
import { PdfRow } from '../components/pdf-row.js';

// Seleção de ano + catálogo de PDFs daquele ano.
export function OrcamentosPanel() {
  const anos = anosOrcamentos();
  if (!anos.length) return h('p', { class: 'empty' }, 'Nenhum orçamento publicado ainda.');

  const atual = String(new Date().getFullYear());
  let ano = anos.includes(atual) ? atual : anos.find((a) => a > atual) ?? anos[anos.length - 1];

  const el = h('section', { class: 'orcamentos' });
  const render = () => {
    const tabs = h('div', { class: 'chips', role: 'tablist', 'aria-label': 'Ano dos orçamentos' });
    for (const a of anos) {
      tabs.append(
        h(
          'button',
          {
            class: 'chip' + (a === ano ? ' is-active' : ''),
            role: 'tab',
            'aria-selected': a === ano,
            onclick: () => {
              ano = a;
              render();
            },
          },
          a
        )
      );
    }
    const lista = orcamentos(ano);
    el.replaceChildren(
      tabs,
      h('p', { class: 'list__month' }, `${lista.length} orçamento${lista.length === 1 ? '' : 's'} em ${ano}`),
      h('div', { class: 'list' }, lista.map((o) => PdfRow(o)))
    );
  };
  render();
  return el;
}

import { h } from '../core/dom.js';
import { loja } from '../data/assets.js';
import { openImageViewer } from '../components/image-viewer.js';

const empty = (text) => h('p', { class: 'empty' }, text);

// Grade de imagens; tocar abre a visualização com Baixar/Compartilhar.
export function LojaGrid(items) {
  return h(
    'div',
    { class: 'grid' },
    items.map((item) =>
      h(
        'button',
        { class: 'tile', onclick: () => openImageViewer(item) },
        h('img', { class: 'tile__img', src: item.url, alt: item.nome, loading: 'lazy', decoding: 'async' }),
        h('span', { class: 'tile__name' }, item.nome)
      )
    )
  );
}

export function LojaPanel() {
  const items = loja();
  return items.length ? LojaGrid(items) : empty('Nenhuma imagem na loja ainda.');
}

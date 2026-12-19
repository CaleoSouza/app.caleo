import { h } from '../core/dom.js';
import { icon } from '../components/icons.js';
import { NavBar } from '../components/nav-bar.js';
import { openImageViewer } from '../components/image-viewer.js';
import { capas, albuns } from '../data/assets.js';
import { EMPRESA, mapaEmbed, mapaLink, whatsappLink } from '../data/empresa.js';

const section = (title, ...children) =>
  h('section', { class: 'menu__section' }, h('h2', { class: 'menu__label' }, title), ...children);

// Linha de contato: ícone, rótulo/valor e seta. Abre o app correspondente (WhatsApp, e-mail, redes).
function ContactRow({ iconName, title, sub, href, external = true }) {
  return h(
    'a',
    { class: 'contact', href, target: external ? '_blank' : null, rel: external ? 'noopener' : null },
    h('span', { class: 'contact__icon' }, icon(iconName)),
    h('span', { class: 'contact__main' }, h('span', { class: 'contact__title' }, title), h('span', { class: 'contact__sub' }, sub)),
    h('span', { class: 'contact__go' }, icon('chevronRight'))
  );
}

function Hero() {
  return h(
    'header',
    { class: 'hero' },
    h('img', { class: 'hero__avatar', src: 'img/perfil.jpg', alt: '' }),
    h('h1', { class: 'hero__title' }, EMPRESA.nome),
    h('div', { class: 'hero__chips' }, h('span', { class: 'hero__chip' }, `Desde ${EMPRESA.desde}`), h('span', { class: 'hero__chip' }, `CNPJ ${EMPRESA.cnpj}`))
  );
}

// Mapa decorativo (sem interação) com um link por cima que abre o Google Maps.
function Local() {
  const { linha1, linha2, consulta } = EMPRESA.endereco;
  return h(
    'div',
    { class: 'card card--flush' },
    h(
      'a',
      { class: 'map', href: mapaLink(consulta), target: '_blank', rel: 'noopener', 'aria-label': 'Abrir endereço no Google Maps' },
      h('iframe', { class: 'map__frame', src: mapaEmbed(consulta), title: 'Mapa', loading: 'lazy', tabindex: '-1', 'aria-hidden': 'true', referrerpolicy: 'no-referrer-when-downgrade' }),
      h('span', { class: 'map__cta' }, icon('pin'), 'Abrir no Google Maps')
    ),
    h(
      'div',
      { class: 'address' },
      h('span', { class: 'contact__icon' }, icon('building')),
      h('span', { class: 'contact__main' }, h('span', { class: 'contact__title' }, linha1), h('span', { class: 'contact__sub' }, linha2))
    )
  );
}

// Faixa horizontal de miniaturas; tocar abre a imagem (Baixar/Compartilhar).
function Strip(items, className) {
  if (!items.length) return h('p', { class: 'empty empty--small' }, 'Em breve.');
  return h(
    'div',
    { class: 'strip ' + className },
    items.map((item) =>
      h(
        'button',
        { class: 'strip__item', 'aria-label': `Abrir ${item.nome}`, onclick: () => openImageViewer(item) },
        h('img', { src: item.url, alt: item.nome, loading: 'lazy', decoding: 'async' })
      )
    )
  );
}

export function MenuView() {
  return h(
    'div',
    { class: 'screen screen--menu' },
    h(
      'main',
      { class: 'menu' },
      Hero(),
      section('Onde estamos', Local()),
      section(
        'WhatsApp',
        h(
          'div',
          { class: 'card card--list' },
          EMPRESA.whatsapp.map((c) => ContactRow({ iconName: 'whatsapp', title: c.setor, sub: `${c.pessoa} · ${c.numero}`, href: whatsappLink(c.numero) }))
        )
      ),
      section(
        'Contato',
        h(
          'div',
          { class: 'card card--list' },
          ContactRow({ iconName: 'mail', title: 'E-mail', sub: EMPRESA.email, href: `mailto:${EMPRESA.email}`, external: false }),
          ContactRow({ iconName: 'instagram', title: 'Instagram', sub: EMPRESA.instagram.usuario, href: EMPRESA.instagram.url }),
          ContactRow({ iconName: 'facebook', title: 'Facebook', sub: EMPRESA.facebook.usuario, href: EMPRESA.facebook.url })
        )
      ),
      section('Portfólio · Capas', Strip(capas(), 'strip--square')),
      section('Portfólio · Álbuns', Strip(albuns(), 'strip--wide'))
    ),
    NavBar({ active: 'menu' })
  );
}

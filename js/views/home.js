import { h } from '../core/dom.js';
import { SearchBar } from '../components/search-bar.js';
import { SectionChips, SECTIONS } from '../components/chips.js';
import { NavBar } from '../components/nav-bar.js';
import { EventBanner, EventRow } from '../components/event-cards.js';
import { CalendarPanel } from './calendar-panel.js';
import { LojaPanel, LojaGrid } from './loja-panel.js';
import { OrcamentosPanel } from './orcamentos-panel.js';
import { PdfRow } from '../components/pdf-row.js';
import { buscarOrcamentos, buscarLoja } from '../data/assets.js';
import { listAll, upcoming, search } from '../data/events-repo.js';
import { hojeISO, mesNome } from '../core/format.js';
import { navigate } from '../core/router.js';

// Estado que sobrevive à navegação entre telas (ex.: voltar do detalhe).
const state = { scopes: ['eventos', 'locais', 'orcamentos', 'loja'], query: '' };

// Categorias que não aparecem nos banners da Home (continuam no calendário e na lista).
const SEM_BANNER = ['férias', 'ferias'];

// Seções que também existem como atalho no rodapé.
const NAV_DA_SECAO = { orcamentos: 'orcamentos', loja: 'loja' };

const empty = (text) => h('p', { class: 'empty' }, text);

function Home() {
  return h(
    'div',
    { class: 'carousel', tabindex: 0, 'aria-label': 'Próximos eventos' },
    ...(() => {
      const list = upcoming(hojeISO(), 12, SEM_BANNER);
      return list.length ? list.map(EventBanner) : [empty('Nenhum evento futuro.')];
    })()
  );
}

function EventsList() {
  const today = hojeISO();
  const events = listAll().filter((e) => e.data_inicio >= today);
  if (!events.length) return empty('Nenhum evento futuro.');
  const el = h('div', { class: 'list' });
  let lastMonth = '';
  for (const e of events) {
    const month = e.data_inicio.slice(0, 7);
    if (month !== lastMonth) {
      lastMonth = month;
      el.append(h('h3', { class: 'list__month' }, `${mesNome(Number(month.slice(5)) - 1)} ${month.slice(0, 4)}`));
    }
    el.append(EventRow(e));
  }
  return el;
}

function Soon(label) {
  return h('div', { class: 'soon' }, h('h3', {}, label), h('p', {}, 'Esta área será construída nas próximas etapas.'));
}

function Results() {
  if (!state.scopes.length) return empty('Selecione ao menos uma categoria no filtro.');
  const events = search(state.query, state.scopes);
  const pdfs = state.scopes.includes('orcamentos') ? buscarOrcamentos(state.query) : [];
  const imgs = state.scopes.includes('loja') ? buscarLoja(state.query) : [];
  if (!events.length && !pdfs.length && !imgs.length) return empty('Nada encontrado.');

  const heading = (title, n) => h('h3', { class: 'list__month' }, `${title} (${n}${n === 100 ? '+' : ''})`);
  return h(
    'div',
    { class: 'results' },
    events.length ? [heading('Eventos', events.length), h('div', { class: 'list' }, events.map(EventRow))] : null,
    pdfs.length ? [heading('Orçamentos', pdfs.length), h('div', { class: 'list' }, pdfs.map((o) => PdfRow(o, { showYear: true })))] : null,
    imgs.length ? [heading('Loja', imgs.length), LojaGrid(imgs)] : null
  );
}

function sectionContent(id) {
  if (id === 'calendario') return CalendarPanel();
  if (id === 'eventos') return EventsList();
  if (id === 'orcamentos') return OrcamentosPanel();
  if (id === 'loja') return LojaPanel();
  if (!id) return Home();
  return Soon(SECTIONS.find((s) => s.id === id)?.label ?? id);
}

export function HomeView({ section = null } = {}) {
  const content = h('main', { class: 'content' });
  const paint = () => {
    content.replaceChildren(state.query.trim() ? Results() : sectionContent(section));
    content.classList.toggle('content--flush', !state.query.trim() && section === 'calendario');
  };

  const searchBar = SearchBar({
    state,
    onChange: (q) => {
      state.query = q;
      paint();
    },
  });
  searchBar.input.value = state.query;

  const el = h(
    'div',
    { class: 'screen screen--home' },
    h(
      'header',
      { class: 'topbar' },
      h(
        'div',
        { class: 'topbar__text' },
        h('h1', { class: 'topbar__name' }, 'Souza Foto Art'),
        h('p', { class: 'topbar__sub' }, 'Welcome Workspace')
      ),
      h('img', { class: 'avatar', src: 'img/perfil.jpg', alt: 'Souza Foto Art' })
    ),
    searchBar.el,
    h('h2', { class: 'heading' }, 'Explore seu Workspace'),
    SectionChips({ active: section, onSelect: (id) => navigate(id ? `/secao/${id}` : '/') }),
    content,
    NavBar({ active: NAV_DA_SECAO[section] ?? 'home' })
  );
  paint();
  return el;
}

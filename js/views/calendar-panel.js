import { h } from '../core/dom.js';
import { icon } from '../components/icons.js';
import { FilterChip } from '../components/chips.js';
import { openSheet } from '../components/sheet.js';
import { categoriaNome } from '../data/event-model.js';
import { categories, inMonth, yearRange } from '../data/events-repo.js';
import { hojeISO, toISO, mesNome, dataCurta } from '../core/format.js';
import { navigate } from '../core/router.js';
import { feriados } from '../core/holidays.js';
import { TIPOS, aneis, corDe } from '../core/category-colors.js';
import { detailPath } from '../components/event-cards.js';

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']; // calendário brasileiro: semana começa no domingo

// Calendário mensal (estilo 03): mês, filtros por categoria, grade, horários e barra de ação.
export function CalendarPanel() {
  const hoje = hojeISO();
  const now = new Date();
  const s = { year: now.getFullYear(), month: now.getMonth(), cats: [], day: null, eventId: null, dir: 0 };
  const el = h('section', { class: 'calendar-wrap' });

  function render() {
    const events = inMonth(s.year, s.month, s.cats);
    const byDay = new Map();
    for (const e of events) {
      const d = Number(e.data_inicio.slice(8, 10));
      if (!byDay.has(d)) byDay.set(d, []);
      byDay.get(d).push(e);
    }
    if (!byDay.has(s.day)) s.day = pickDay(byDay);
    const dayEvents = byDay.get(s.day) ?? [];
    if (!dayEvents.some((e) => e.uuid === s.eventId)) s.eventId = dayEvents[0]?.uuid ?? null;
    const selected = dayEvents.find((e) => e.uuid === s.eventId);

    el.replaceChildren(
      h('div', { class: 'calendar' + (s.dir ? (s.dir > 0 ? ' slide-next' : ' slide-prev') : '') }, topBar(), grid(byDay), slots(dayEvents)),
      actionBar(selected)
    );
    s.dir = 0;
    el.querySelector('.calendar__filters .is-active')?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }

  // Dia de hoje (se for o mês atual e houver evento), senão o primeiro dia com evento.
  function pickDay(byDay) {
    const today = Number(hoje.slice(8, 10));
    if (hoje.startsWith(toISO(s.year, s.month, 1).slice(0, 8)) && byDay.has(today)) return today;
    const next = [...byDay.keys()].sort((a, b) => a - b).find((d) => toISO(s.year, s.month, d) >= hoje);
    return next ?? [...byDay.keys()].sort((a, b) => a - b)[0] ?? null;
  }

  function topBar() {
    const filters = h('div', { class: 'calendar__filters' });
    for (const { categoria } of categories()) {
      filters.append(
        FilterChip({
          label: categoriaNome(categoria),
          active: s.cats.includes(categoria),
          onToggle: () => {
            s.cats = s.cats.includes(categoria) ? s.cats.filter((c) => c !== categoria) : [...s.cats, categoria];
            render();
          },
        })
      );
    }
    return h(
      'div',
      { class: 'calendar__top' },
      h('button', { class: 'month-pill', 'aria-label': `Ano ${s.year}. Trocar ano`, onclick: openYearPicker }, icon('calendar'), s.year),
      filters
    );
  }

  function grid(byDay) {
    const first = new Date(s.year, s.month, 1);
    const offset = first.getDay();
    const holidays = feriados(s.year);
    const total = new Date(s.year, s.month + 1, 0).getDate();
    const g = h('div', { class: 'calendar__grid', role: 'grid' }, WEEKDAYS.map((d, i) => h('span', { class: 'calendar__wd' + (i === 0 ? ' is-red' : '') }, d)));
    for (let i = 0; i < offset; i++) g.append(h('span'));
    for (let d = 1; d <= total; d++) {
      const iso = toISO(s.year, s.month, d);
      const has = byDay.has(d);
      const holiday = holidays.get(iso);
      const red = holiday || (offset + d - 1) % 7 === 0;
      g.append(
        h(
          'button',
          {
            class: 'day' + (has ? ' has-events' : '') + (d === s.day ? ' is-selected' : '') + (iso === hoje ? ' is-today' : '') + (red ? ' is-red' : ''),
            title: holiday,
            style: has ? `--ring: ${aneis(byDay.get(d))}` : null,
            disabled: !has,
            'aria-label': `${d} de ${mesNome(s.month)}${holiday ? `, ${holiday}` : ''}${has ? `, ${byDay.get(d).length} evento(s)` : ''}`,
            'aria-pressed': d === s.day,
            onclick: () => {
              s.day = d;
              render();
            },
          },
          d
        )
      );
    }
    return h('div', { class: 'calendar__body' }, monthHead(), g, holidayList(holidays), legend());
  }

  // Mês atual com setas; também se troca arrastando o calendário para os lados.
  function monthHead() {
    return h(
      'div',
      { class: 'calendar__month' },
      h('button', { class: 'icon-btn', 'aria-label': 'Mês anterior', onclick: () => changeMonth(-1) }, icon('chevronLeft')),
      h('strong', { 'aria-live': 'polite' }, mesNome(s.month)),
      h('button', { class: 'icon-btn', 'aria-label': 'Próximo mês', onclick: () => changeMonth(1) }, icon('chevronRight'))
    );
  }

  function changeMonth(delta) {
    const d = new Date(s.year, s.month + delta, 1);
    s.year = d.getFullYear();
    s.month = d.getMonth();
    s.day = null;
    s.dir = delta;
    render();
  }

  // Legenda dos feriados do mês, em vermelho.
  function holidayList(holidays) {
    const prefix = toISO(s.year, s.month, 1).slice(0, 8);
    const items = [...holidays].filter(([date]) => date.startsWith(prefix));
    if (!items.length) return null;
    return h(
      'ul',
      { class: 'holidays' },
      items.map(([date, name]) => h('li', {}, h('strong', {}, Number(date.slice(8))), ' ', name))
    );
  }

  function legend() {
    return h(
      'ul',
      { class: 'legend', 'aria-label': 'Legenda de cores' },
      TIPOS.map((t) => h('li', { style: `--cat: ${t.cor}` }, t.nome))
    );
  }

  function slots(dayEvents) {
    const box = h('div', { class: 'slots' });
    if (!dayEvents.length) {
      box.append(h('p', { class: 'slots__title' }, 'Nenhum evento neste mês'));
      return box;
    }
    box.append(h('p', { class: 'slots__title' }, 'Selecione um horário'));
    const list = h('div', { class: 'slots__list' });
    for (const e of dayEvents) {
      list.append(
        h(
          'button',
          {
            class: 'slot' + (e.uuid === s.eventId ? ' is-selected' : ''),
            style: `--cat: ${corDe(e.categoria)}`,
            'aria-pressed': e.uuid === s.eventId,
            onclick: () => {
              s.eventId = e.uuid;
              render();
            },
          },
          h('strong', {}, e.hora || 'Dia todo'),
          h('small', {}, e.cliente)
        )
      );
    }
    box.append(list);
    return box;
  }

  function actionBar(e) {
    return h(
      'div',
      { class: 'booking' },
      h(
        'div',
        { class: 'booking__info' },
        h('strong', {}, e ? dataCurta(e.data_inicio) : '—'),
        h('small', {}, e ? `${e.hora || 'Dia todo'} · ${categoriaNome(e.categoria)}` : 'Sem eventos')
      ),
      h(
        'button',
        { class: 'booking__btn', disabled: !e, onclick: () => e && navigate(detailPath(e)) },
        'Mais detalhes'
      )
    );
  }

  function openYearPicker() {
    openSheet({
      title: 'Escolher ano',
      content: (close) => {
        const { min, max } = yearRange();
        const from = Math.min(min ?? s.year, now.getFullYear(), s.year);
        const to = Math.max(max ?? s.year, now.getFullYear(), s.year) + 1;
        const grid = h('div', { class: 'year-picker__grid' });
        for (let y = from; y <= to; y++) {
          grid.append(
            h(
              'button',
              {
                class: 'year-picker__item' + (y === s.year ? ' is-on' : ''),
                onclick: () => {
                  s.year = y;
                  s.day = null;
                  close();
                  render();
                },
              },
              y
            )
          );
        }
        return grid;
      },
    });
  }

  // Arrastar para os lados troca o mês (toque ou mouse). Ignora a faixa de filtros, que rola sozinha.
  let drag = null;
  el.addEventListener('pointerdown', (ev) => {
    drag = ev.target.closest('.calendar__filters, .booking') ? null : { x: ev.clientX, y: ev.clientY };
  });
  el.addEventListener('pointerup', (ev) => {
    if (!drag) return;
    const dx = ev.clientX - drag.x;
    const dy = ev.clientY - drag.y;
    drag = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) changeMonth(dx < 0 ? 1 : -1);
  });
  el.addEventListener('pointercancel', () => (drag = null));

  render();
  return el;
}

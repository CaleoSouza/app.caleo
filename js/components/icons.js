// Ícones de traço (24x24, currentColor) como strings SVG.
const svg = (body, extra = '') =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${body}</svg>`;

export const icons = {
  search: svg('<circle cx="11" cy="11" r="7.5"/><path d="m20 20-3.6-3.6"/>'),
  sliders: svg('<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>'),
  home: svg('<path d="M4 11.2 12 4l8 7.2V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>'),
  list: svg('<rect x="5" y="4.5" width="14" height="15" rx="3"/><path d="M9 10h6M9 14h4"/>'),
  heart: svg('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/>'),
  grid: svg('<circle cx="7" cy="7" r="1.4"/><circle cx="17" cy="7" r="1.4"/><circle cx="7" cy="17" r="1.4"/><circle cx="17" cy="17" r="1.4"/>'),
  chevronRight: svg('<path d="m9.5 6 6 6-6 6"/>'),
  chevronLeft: svg('<path d="m14.5 6-6 6 6 6"/>'),
  calendar: svg('<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/>'),
  close: svg('<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>'),
  pin: svg('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
  clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  store: svg('<path d="M4.5 9.5 6 4.5h12l1.5 5"/><path d="M4.5 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0"/><path d="M5.5 12v7.5h13V12M10 19.5v-4h4v4"/>'),
  file: svg('<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 13h5M9.5 16.5h5"/>'),
  download: svg('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>'),
  share: svg('<path d="M12 15V4M8 7.5 12 3.5l4 4M6 11H5.5a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-7a1 1 0 0 0-1-1H18"/>'),
  external: svg('<path d="M14 4.5h5.5V10M19.5 4.5 11 13M17.5 14v4.5a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1H10"/>'),
  whatsapp: svg('<path d="M4 20l1.2-4.2A8.2 8.2 0 1 1 8.3 19L4 20z"/><path d="M9.4 8.9c.1 2.5 3.1 5.4 5.7 5.7l1.2-1.3-2-1.2-.9.7c-.9-.4-1.8-1.3-2.3-2.3l.7-.9-1.2-1.9z"/>'),
  mail: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="m4.5 8 7.5 5.5L19.5 8"/>'),
  instagram: svg('<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.9" cy="7.1" r=".6"/>'),
  facebook: svg('<path d="M14.5 20.5v-8h2.6l.5-3h-3.1V7.8c0-.9.4-1.3 1.3-1.3h1.8V3.9a15 15 0 0 0-2.3-.2c-2.2 0-3.5 1.3-3.5 3.6v2.2H9v3h2.5v8"/>'),
  building: svg('<path d="M5 20V5.5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1V20M15 10h3a1 1 0 0 1 1 1v9M3.5 20h17M8.5 8.5h3M8.5 12h3M8.5 15.5h3"/>'),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
};

export function icon(name) {
  const t = document.createElement('template');
  t.innerHTML = icons[name];
  return t.content.firstElementChild;
}

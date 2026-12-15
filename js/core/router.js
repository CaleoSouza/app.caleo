// Roteador por hash: #/  #/secao/calendario  #/evento/:uuid
const routes = [];

export function route(pattern, handler) {
  const keys = [];
  const regex = new RegExp(
    '^' + pattern.replace(/:([a-z]+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '$'
  );
  routes.push({ regex, keys, handler });
}

export function navigate(path) {
  if (location.hash === '#' + path) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = path;
}

export function start(onChange) {
  const run = () => {
    const path = location.hash.slice(1) || '/';
    for (const { regex, keys, handler } of routes) {
      const m = path.match(regex);
      if (!m) continue;
      const params = Object.fromEntries(keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      return onChange(handler, params);
    }
    navigate('/');
  };
  window.addEventListener('hashchange', run);
  run();
}

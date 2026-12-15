// Base local para abrir la demo sin servidor: guarda todo en localStorage («acuotas-demo-db»)
// e imita la API de datos que usa app.js (collection/doc con onSnapshot, get, set y delete).
// Para conectar el backend real, reemplaza este archivo por uno que llame a la API (ver LEEME.md).
(() => { const KEY = 'acuotas-demo-db', subs = [];
  let store = JSON.parse(localStorage.getItem(KEY) || '{}');
  if (!store['semilla/v1']) store['semilla/v1'] = window.ACUOTAS_SEMILLA;
  const save = () => { localStorage.setItem(KEY, JSON.stringify(store)); setTimeout(() => subs.forEach(f => f()), 0); };
  window.addEventListener('storage', e => { if (e.key === KEY) { store = JSON.parse(e.newValue || '{}'); subs.forEach(f => f()); } });
  const snap = (id, v) => ({id, exists: v !== undefined, data: () => v === undefined ? undefined : JSON.parse(JSON.stringify(v)), metadata: {fromCache: false, hasPendingWrites: false}});
  const db = {
    collection: c => ({ onSnapshot(cb) { let last = null; const f = () => { const docs = Object.keys(store).filter(k => k.split('/').length === 2 && k.startsWith(c + '/')).sort().map(k => snap(k.split('/')[1], store[k])); const s = JSON.stringify(docs.map(d => [d.id, d.data()])); if (s === last) return; last = s; cb({docs, size: docs.length, empty: !docs.length, metadata: {fromCache: false}}); }; subs.push(f); setTimeout(f, 30); return () => {}; } }),
    doc: path => ({ path,
      async get() { return snap(path.split('/')[1], store[path]); },
      async set(data) { store[path] = JSON.parse(JSON.stringify(data)); save(); },
      async delete() { delete store[path]; save(); },
      onSnapshot(cb) { let last = null; const f = () => { const s = JSON.stringify(store[path]); if (s === last) return; last = s; cb(snap(path.split('/')[1], store[path])); }; subs.push(f); setTimeout(f, 30); return () => {}; } }) };
  window.claude = {use: async n => n === 'db' ? db : n === 'user' ? {can: async () => true, canEdit: async () => true} : null};
})();

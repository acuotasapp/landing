// Base de datos de la demo contra el servidor de aCuotas (reemplaza a local-db.js).
// Misma API que usa app.js: claude.use('db') con collection/doc, onSnapshot, get, set y delete.
//  - Al iniciar pide GET /v1/demo/estado (forma de semilla: comercios, eventos, productos, planes, enlaces, estado + version).
//  - Cada ~2 s (y al volver la pestaña a primer plano) pide GET /v1/demo/version; si cambió, vuelve a pedir el estado.
//  - Los documentos de negocio NO se escriben desde el navegador: set/delete fallan con código «solo_servidor».
//    Las acciones van por db.api(...) a las rutas /v1/... y la respuesta trae el estado nuevo, que se aplica aquí.
// Base URL: window.ACUOTAS_API (por omisión, el mismo origen).
(() => {
  const BASE = String(window.ACUOTAS_API || '').replace(/\/$/, '');
  const COLS = ['comercios', 'eventos', 'productos', 'planes', 'enlaces'];
  const subsCol = {}, subsDoc = {}, subsCon = [];
  let store = null, version = null, conexion = 'cargando', pidiendo = false, timer = null, gen = 0;
  const clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));

  const setConexion = c => { if (c === conexion) return; conexion = c; subsCon.forEach(f => { try { f(c); } catch (e) { console.error(e); } }); };
  const snapDoc = (id, v) => ({id, exists: v !== undefined, data: () => clone(v), metadata: {fromCache: false, hasPendingWrites: false}});
  const docVal = path => { if (!store) return undefined; const [c, id] = path.split('/');
    if (c === 'estado' && id === 'general') return store.estado;
    return (store[c] || []).find(x => x.id === id); };

  // Acepta el snapshot en forma de semilla (comercios, ...) o en forma S (merchants, ...).
  const normal = e => { if (!e || typeof e !== 'object') return null;
    const s = e.comercios || e.planes ? e : {comercios: e.merchants, eventos: e.events, productos: e.productos, planes: e.plans, enlaces: e.links, estado: {facturas: e.facturas, tarea: e.tarea, hoy: e.hoy, config: e.config}};
    const out = {}; COLS.forEach(c => { out[c] = Array.isArray(s[c]) ? s[c] : []; }); out.estado = s.estado || {}; return out; };

  const notificar = () => {
    Object.keys(subsCol).forEach(c => subsCol[c].forEach(f => f()));
    Object.keys(subsDoc).forEach(p => subsDoc[p].forEach(f => f())); };
  const aplicar = (estado, v) => { const s = normal(estado); if (!s) return; store = s;
    if (v != null) version = v; else if (estado.version != null) version = estado.version;
    notificar(); };

  class ErrorApi extends Error { constructor(codigo, mensaje, http) { super(mensaje); this.code = codigo; this.codigo = codigo; this.mensaje = mensaje; this.http = http; } }
  const pedir = async (metodo, ruta, cuerpo, cab) => {
    let res;
    try { res = await fetch(BASE + ruta, {method: metodo, headers: Object.assign({'Accept': 'application/json'}, cuerpo !== undefined ? {'Content-Type': 'application/json'} : {}, cab || {}), body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined, cache: 'no-store'}); }
    catch (e) { setConexion('sin-conexion'); throw new ErrorApi('sin_conexion', 'No hay conexión con el servidor. Revisa que esté encendido e inténtalo otra vez.', 0); }
    let j = null; try { j = await res.json(); } catch (e) {}
    if (!res.ok) { if (res.status >= 500) setConexion('sin-conexion'); else setConexion('ok');
      const er = (j && j.error) || {}; throw new ErrorApi(er.codigo || 'http_' + res.status, er.mensaje || 'El servidor respondió con un error (' + res.status + ').', res.status); }
    setConexion('ok'); return j || {}; };

  const cargar = async (forzar) => { if (pidiendo && !forzar) return; pidiendo = true;
    const g = gen;
    try { const j = await pedir('GET', '/v1/demo/estado'); if (g === gen) aplicar(j, j.version); else version = null; /* llegó una acción mientras tanto: se pide de nuevo en el próximo sondeo */ }
    catch (e) { /* el indicador ya dice que no hay conexión; se reintenta en el próximo sondeo */ }
    finally { pidiendo = false; } };
  const sondear = async () => {
    if (document.hidden) return;
    if (!store) return cargar();
    try { const j = await pedir('GET', '/v1/demo/version'); if (j.version !== version) await cargar(); } catch (e) {} };
  const iniciar = () => { if (timer) return; cargar(); timer = setInterval(sondear, 2000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) sondear(); });
    window.addEventListener('focus', () => sondear());
    window.addEventListener('online', () => sondear()); };

  const noEscribir = async () => { throw new ErrorApi('solo_servidor', 'Los datos de negocio solo cambian con las acciones del servidor.', 0); };
  const db = {
    collection: c => ({ onSnapshot(cb, err) { let last = null;
      const f = () => { if (!store) return; const arr = store[c] || []; const s = JSON.stringify(arr); if (s === last) return; last = s;
        const docs = arr.map(x => snapDoc(x.id, x)); cb({docs, size: docs.length, empty: !docs.length, metadata: {fromCache: false}}); };
      (subsCol[c] = subsCol[c] || []).push(f); iniciar(); setTimeout(f, 0); return () => { subsCol[c] = subsCol[c].filter(x => x !== f); }; } }),
    doc: path => ({ path,
      async get() { if (!store) await cargar(); return snapDoc(path.split('/')[1], docVal(path)); },
      set: noEscribir, delete: noEscribir,
      onSnapshot(cb) { let last = null;
        const f = () => { if (!store) return; const v = docVal(path), s = JSON.stringify(v); if (s === last) return; last = s; cb(snapDoc(path.split('/')[1], v)); };
        (subsDoc[path] = subsDoc[path] || []).push(f); iniciar(); setTimeout(f, 0); return () => { subsDoc[path] = subsDoc[path].filter(x => x !== f); }; } }),
    // Acción en el servidor. La respuesta trae «estado» con la vista del rol que llama: si es operación (estado completo)
    // se aplica tal cual; si es la vista del comprador o del comercio (parcial), se vuelve a pedir el estado completo
    // de la demo antes de devolver, para que las tres vistas de la interfaz sigan viendo todo.
    async api(metodo, ruta, cuerpo, cab) { gen++; const j = await pedir(metodo, ruta, cuerpo, cab); gen++;
      const rol = String((cab && cab['X-Acuotas-Rol']) || 'operacion');
      if (j && j.estado && rol === 'operacion') aplicar(j.estado, j.estado.version != null ? j.estado.version : j.version);
      else if (j && (j.estado || j.ok)) await cargar(true);
      return j; },
    recargar: () => cargar(),
    conexion: () => conexion,
    alCambiarConexion: f => { subsCon.push(f); },
    base: BASE
  };
  window.ACUOTAS_DB = db;
  window.claude = {use: async n => n === 'db' ? db : n === 'user' ? {can: async () => true, canEdit: async () => true} : null};
})();

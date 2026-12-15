/* aCuotas en el navegador: corre el mismo motor y la misma API (/v1) del servidor, en Python (Pyodide),
   sin servidor. Responde las llamadas a /v1/... que hace la interfaz y guarda los datos en este navegador. */
(() => {
  const PY = new URL('py/', document.currentScript.src).href;
  const CLAVE = 'acuotas-demo-py-v1';
  const fetchReal = window.fetch.bind(window);

  const capa = document.createElement('div');
  capa.className = 'py-carga'; capa.setAttribute('role', 'status'); capa.setAttribute('aria-live', 'polite');
  capa.innerHTML = '<div class="py-carga__in"><img src="assets/sonrisaAzul.svg" alt="" width="72" height="72"><b>Preparando la demo…</b><span>La primera vez tarda unos segundos. Todo corre en tu navegador: los datos y los cobros son de prueba, y nada se cobra de verdad.</span><i aria-hidden="true"></i></div>';
  const est = document.createElement('style');
  est.textContent = '.py-carga{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:24px;background:color-mix(in srgb,var(--bg,#fffdf7) 94%,transparent);font-family:var(--font-sans,system-ui,sans-serif)}.py-carga__in{display:grid;justify-items:center;gap:10px;max-width:340px;text-align:center;color:var(--ink,#182058)}.py-carga b{font-size:20px}.py-carga span{font-size:15px;line-height:22px;color:var(--ink-secondary,#454b6f)}.py-carga i{width:160px;height:6px;border-radius:3px;background:var(--border,#e4e3dc);overflow:hidden;position:relative}.py-carga i:after{content:"";position:absolute;inset:0;width:40%;border-radius:3px;background:var(--primary,#006ff9);animation:pyc 1.1s ease-in-out infinite}@keyframes pyc{0%{left:-40%}100%{left:100%}}@media (prefers-reduced-motion:reduce){.py-carga i:after{animation:none;width:100%}}.py-carga.is-error i{display:none}.py-carga__re{margin:10px 8px 0 0;min-height:44px;padding:0 18px;border:0;border-radius:12px;background:var(--primary,#006ff9);color:#fff;font:700 15px/1 var(--font-sans,system-ui,sans-serif);cursor:pointer}.py-carga a{color:var(--link,#0060db)}';
  const poner = () => { document.head.appendChild(est); [].forEach.call(document.body.children, x => { if (!x.inert) { x.inert = true; x.setAttribute('data-py-inert', ''); } }); document.body.appendChild(capa); };
  if (document.body) poner(); else document.addEventListener('DOMContentLoaded', poner);

  /* Los datos viven en /datos (archivos del motor) y se copian a localStorage tras cada cambio.
     Otra pestaña con la demo abierta ve el sello nuevo y recarga los archivos antes de su próxima llamada. */
  let miSello = null;
  const sello = () => { try { return localStorage.getItem(CLAVE + ':sello'); } catch (e) { return null; } };
  const guardar = py => { try { const out = {};
      for (const n of py.FS.readdir('/datos')) if (n[0] !== '.' && !n.endsWith('.lock')) out[n] = py.FS.readFile('/datos/' + n, {encoding: 'utf8'});
      localStorage.setItem(CLAVE, JSON.stringify(out)); miSello = Date.now() + '-' + Math.random().toString(36).slice(2); localStorage.setItem(CLAVE + ':sello', miSello);
    } catch (e) { console.warn('No se pudo guardar la demo en este navegador', e); } };
  const cargarGuardado = py => { try { const g = JSON.parse(localStorage.getItem(CLAVE) || 'null');
      for (const n of py.FS.readdir('/datos')) if (n[0] !== '.' && !n.endsWith('.lock') && !(g && n in g)) py.FS.unlink('/datos/' + n);
      if (g) Object.keys(g).forEach(n => py.FS.writeFile('/datos/' + n, g[n])); } catch (e) {} miSello = sello(); };

  const listo = (async () => {
    if (typeof WebAssembly !== 'object') { const e = new Error('sin WebAssembly'); e.tipo = 'navegador'; throw e; }
    const rw = await fetchReal(PY + 'pyodide.asm.wasm', {method: 'HEAD'}).catch(() => null); if (!rw || !rw.ok) throw new Error('pyodide.asm.wasm no disponible');
    const {loadPyodide} = await import(PY + 'pyodide.mjs');
    const py = await loadPyodide({indexURL: PY});
    const rz = await fetchReal(PY + 'acuotas.zip'); if (!rz.ok) throw new Error('acuotas.zip ' + rz.status);
    const zip = await rz.arrayBuffer();
    py.unpackArchive(zip, 'zip', {extractDir: '/app'});
    py.FS.mkdirTree('/datos');
    cargarGuardado(py);
    py.runPython(`
import sys, json
sys.path.insert(0, '/app')
from acuotas.servicio import sesion, repositorio
_repo = repositorio.RepositorioJSON('/datos/estado.json')
def llamar(metodo, ruta, query, cuerpo, enc):
    s, c, t, h = sesion.atender(metodo, ruta, query, cuerpo, json.loads(enc), _repo, 'demo')
    if isinstance(c, (bytes, bytearray)): c = c.decode('utf-8')
    elif not isinstance(c, str): c = json.dumps(c, ensure_ascii=False)
    return json.dumps([s, c, t or 'application/json; charset=utf-8'])
`);
    const llamar = py.globals.get('llamar');
    capa.remove();
    return {py, llamar};
  })();
  /* Si algo no llega (red lenta o cortada) no se queda cargando para siempre: a los 60 s, o al fallar, se ofrece reintentar. */
  const tope = new Promise((_, no) => setTimeout(() => { const e = new Error('tiempo'); e.tipo = 'tiempo'; no(e); }, 60000));
  const fallo = e => { console.error(e); capa.classList.add('is-error');
    const nav = e && e.tipo === 'navegador';
    capa.querySelector('b').textContent = nav ? 'Este navegador no puede abrir la demo' : 'La demo no terminó de cargar';
    capa.querySelector('span').innerHTML = nav ? 'Prueba con la versión más reciente de Chrome, Safari, Edge o Firefox. <a href="/">Volver a acuotasapp.com</a>'
      : 'Revisa tu conexión a internet e inténtalo otra vez. <br><button type="button" class="py-carga__re">Reintentar</button> <a href="/">Volver a acuotasapp.com</a>';
    const re = capa.querySelector('.py-carga__re'); if (re) { re.addEventListener('click', () => location.reload()); re.focus(); } };
  /* Pyodide a veces no rechaza su promesa si se corta la descarga del wasm: se escucha el error suelto mientras carga. */
  let cargado = false, ya = false; const fallo1 = e => { if (ya || cargado) return; ya = true; fallo(e); };
  listo.then(() => { cargado = true; document.querySelectorAll('[data-py-inert]').forEach(x => { x.inert = false; x.removeAttribute('data-py-inert'); }); }, () => {});
  const suelto = ev => { if (cargado) return; const m = String((ev.reason && ev.reason.message) || ev.message || ''); if (/fetch|wasm|WebAssembly|network/i.test(m)) fallo1(ev.reason || new Error(m)); };
  window.addEventListener('unhandledrejection', suelto); window.addEventListener('error', suelto);
  Promise.race([listo, tope]).catch(fallo1);

  window.fetch = async (input, init) => {
    const req = typeof input === 'string' || input instanceof URL ? null : input;
    const u = new URL(req ? req.url : String(input), location.href);
    if (u.origin !== location.origin || !u.pathname.startsWith('/v1/')) return fetchReal(input, init);
    const {py, llamar} = await listo;
    if (sello() !== miSello) { cargarGuardado(py); py.runPython('_repo._cache = None'); }
    const metodo = ((init && init.method) || (req && req.method) || 'GET').toUpperCase();
    const h = new Headers((init && init.headers) || (req && req.headers) || {}), enc = {};
    h.forEach((v, k) => { enc[k] = v; });
    let cuerpo = init && init.body != null ? init.body : (req && metodo !== 'GET' ? await req.text() : '');
    if (typeof cuerpo !== 'string') cuerpo = cuerpo == null ? '' : String(cuerpo);
    const [status, texto, tipo] = JSON.parse(llamar(metodo, u.pathname, u.search.replace(/^\?/, ''), cuerpo, JSON.stringify(enc)));
    if (metodo !== 'GET' && metodo !== 'HEAD') guardar(py);
    return new Response(status === 204 ? null : texto, {status, headers: {'Content-Type': tipo}});
  };
})();

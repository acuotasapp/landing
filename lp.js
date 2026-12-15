{
const M = window.MOODS || {};
const MAX = 8;
/* Condiciones públicas. Respaldo local: las mismas que da GET /v1/publico/condiciones (solo lo del comprador). */
const C = {cargo: 0.04, cuotas: {evento: [2, 3, 4], producto: [2, 3, 4, 5, 6], servicio: [2, 3, 4, 5, 6], suscripcion: []}, precio: {min: 5, max: 5000},
  aviso: [7, 2], reint: [2, 5], ultima: 37, corte: 30, gracia: 7, devol: 3, reemb: 3, fuente: 'local'};

const $ = id => document.getElementById(id);
const on = (id, f) => { const e = $(id); if (e) f(e); };
const usd = c => '$' + (c / 100).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const ic = (n, cls) => `<svg class="ac-icon${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
/* Servidor de aCuotas: window.ACUOTAS_API o el mismo origen. Si no responde, la página calcula sola (respaldo local). */
const API = String(window.ACUOTAS_API || '').replace(/\/$/, '');
const pedir = (metodo, ruta, cuerpo, cab) => { if (window.ACUOTAS_ESTATICO) return Promise.reject(new Error('sin servidor')); const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, t = ctl && setTimeout(() => ctl.abort(), 4000);
  const h = Object.assign({'Accept': 'application/json'}, cuerpo ? {'Content-Type': 'application/json'} : {}, cab || {});
  return fetch(API + ruta, {method: metodo, headers: h, body: cuerpo ? JSON.stringify(cuerpo) : undefined, signal: ctl ? ctl.signal : undefined})
    .then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error((j.error && j.error.mensaje) || 'Error ' + r.status); e.http = r.status; e.codigo = j.error && j.error.codigo; throw e; } return j; })
    .finally(() => { if (t) clearTimeout(t); }); };
const post = (ruta, cuerpo, cab) => pedir('POST', ruta, cuerpo, cab);
const num = v => typeof v === 'number' && isFinite(v) ? v : null;
const cents = v => num(v) == null ? null : Math.round(v * 100);
const pc = x => String(Math.round(x * 1000) / 10).replace('.', ',');
const yLista = xs => xs.length > 1 ? xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1] : String(xs[0]);
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const corta = f => { const [y, m, d] = String(f).split('-').map(Number); return d + ' ' + MESES[m - 1] + ' ' + y; };
/* Textos que dependen de las condiciones: <span data-c="clave"> en el HTML. */
const TXT = {cargo: () => pc(C.cargo) + ' %', aviso: () => 'por lo general ' + yLista(C.aviso) + (C.aviso.length > 1 || C.aviso[0] !== 1 ? ' días antes' : ' día antes'),
  reint: () => 'a los ' + C.reint.join(' y a los ') + ' días', corte: () => C.corte + ' días', ultima: () => C.ultima + ' días', devol: () => C.devol + ' días hábiles',
  reemb: () => C.reemb + ' días hábiles', gracia: () => C.gracia + ' días'};

const llenar = () => document.querySelectorAll('[data-c]').forEach(e => { const f = TXT[e.dataset.c]; if (f) e.textContent = f(); });
const repintar = [];
const dl = rows => rows.map(r => `<div${r[2] ? ' class="t"' : ''}><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');

/* Mascotitas: una por cuota; cara según estado (pagada sonríe, próxima guiña, vencida triste, programada en gris; con el plan completo, la última se asombra). */
const face = (s, last) => s === 'next' ? 'guino' : s === 'late' ? 'triste' : s === 'paid' && last ? 'asombro' : 'principal';
const mood = (s, last) => `<svg viewBox="0 0 879.17 505.25" data-s="${s}" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="${M[face(s, last)] || ''}"/></svg>`;
const moods = (st, label) => {
  const n = st.length, done = st.every(s => s === 'paid'); let cur = st.findIndex(s => s !== 'paid'); if (cur < 0) cur = n - 1;
  const keep = n <= MAX ? st.map((_, k) => k) : [...new Set([0, cur - 1, cur, cur + 1, n - 1])].filter(k => k >= 0 && k < n).sort((a, b) => a - b);
  let out = '';
  keep.forEach((k, j) => {
    if (j) { const prev = keep[j - 1], hid = k - prev - 1, paid = st[prev] === 'paid';
      out += `<i class="ac-moods__link${hid ? ' ac-moods__link--more' : ''}"${paid ? ' data-s="paid"' : ''}>${hid ? `<span>+${hid}</span>` : ''}</i>`; }
    out += mood(st[k], done && k === n - 1);
  });
  return `<div class="ac-moods" role="img" aria-label="${label}">${out}</div>`;
};
const states = (n, paid, late) => Array.from({length: n}, (_, k) => k < paid ? 'paid' : k === paid ? (late ? 'late' : 'next') : 'todo');

on('hero-moods', e => e.innerHTML = moods(states(3, 1), '1 de 3 cuotas pagadas'));
on('legend', e => e.innerHTML = [['paid', 'Pagada', 'Ya se cobró'], ['next', 'Próxima', 'La que sigue'], ['late', 'Vencida', 'No pasó el cobro'], ['todo', 'Programada', 'Aún no toca']]
  .map(([s, t, d]) => e.classList.contains('plan2__leg') ? `<li>${mood(s)}<span>${t}</span></li>` : `<li>${mood(s)}<span><b>${t}</b>${d}</span></li>`).join(''));
on('line-demo', e => e.innerHTML = [
  ['Noche de Salsa en Vivo · VIP', '1 de 3 pagadas', states(3, 1)],
  ['Laptop 14 pulgadas', '2 de 6 · una vencida', states(6, 2, true)],
  ['Curso de Inglés', '3 de 3 · completo', ['paid', 'paid', 'paid']],
  ['Moto eléctrica', '3 de 6 pagadas', states(6, 3)]
].map(([t, s, st]) => `<div class="ldrow"><div class="ldrow__h"><b>${t}</b><span>${s}</span></div>${moods(st, t + ': ' + s)}</div>`).join(''));

/* Los cuatro tipos: mismo catálogo, distinto texto para comprador (b) y comercio (m). Función de C: se rehace al llegar las condiciones. */
const TYPES = () => [
  {k: 'evento', ic: 'event', t: 'Eventos', ex: 'Conciertos, teatro, deportes, festivales', m: states(4, 1), mt: '1 de 4 cuotas', mv: '$46.80 de $187.20',
    b: ['Separas tu boleto con la primera cuota', `La última cuota se cobra ${C.ultima} días antes del evento`, 'Tu boleto te llega al completar el plan'],
},
  {k: 'producto', ic: 'box', t: 'Productos', ex: 'Tecnología, electrodomésticos, muebles', m: states(6, 2), mt: '2 de 6 cuotas', mv: '$228.80 de $686.40',
    b: ['Compras en la tienda en línea o con un enlace', 'Eliges cuántas cuotas y qué día', 'El comercio entrega cuando el plan lo indica'],
},
  {k: 'servicio', ic: 'briefcase', t: 'Servicios', ex: 'Cursos, salud, talleres, viajes', m: ['paid', 'paid', 'paid'], mt: '3 de 3 · completo', mv: '$312.00',
    b: ['Pagas un curso o tratamiento por partes', 'Ves cada fecha de cobro antes de confirmar', 'Ves cuánto llevas en cada momento'],
},
  {k: 'suscripcion', ic: 'repeat', t: 'Suscripciones', ex: 'Gimnasios, membresías, clases mensuales', sub: true, mt: 'Próximo cobro 15 ene', mv: '$29.00 al mes',
    b: ['Se cobra solo, cada mes, el día que eliges', 'Pausas o cancelas cuando quieras', 'Sin cargo por servicio para ti'],
}
];
on('types', e => { const who = e.dataset.who === 'm' ? 'c' : 'b';
  const pintar = () => e.innerHTML = TYPES().map(x => `<li class="type${x.sub ? ' type--sub' : ''}"><span class="type__ic">${ic(x.ic)}</span><div><h3>${x.t}</h3><p class="type__ex">${x.ex}</p></div><ul>${x[who].map(l => `<li>${ic('check')}<span>${l}</span></li>`).join('')}</ul>
 <div class="type__m">${x.sub ? `<div class="subdots" role="img" aria-label="6 meses cobrados"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i></i></div>` : moods(x.m, x.mt)}<span>${x.mt} · <b>${x.mv}</b></span></div></li>`).join('');
  pintar(); repintar.push(pintar); });

/* Calculadora: data-mode="b" muestra solo lo del comprador; "m" lo del comercio.
   Pinta al instante con el cálculo local y luego con la respuesta del servidor (data-fuente="servidor"):
   el comprador usa POST /v1/publico/simulacion, con las cuotas y fechas reales del plan. */

on('calc', form => {
  const mode = form.dataset.mode, st = {type: 'evento', n: 3, p: 180};
  const NOTE = () => ({
    evento: `Hasta ${Math.max.apply(null, C.cuotas.evento || [4])} cuotas: la última se cobra ${C.ultima} días antes del evento, así que si falta poco caben menos. Lo ves antes de confirmar, y tu boleto te llega al completar el plan.`,
    producto: 'El comercio entrega cuando el plan lo indica. Puedes adelantar cuotas o pagar el saldo cuando quieras.',
    servicio: 'Ves todas las fechas de cobro antes de confirmar.',
    suscripcion: 'Las suscripciones no llevan cargo por servicio. Se cobran cada mes y las cancelas cuando quieras.'
  });
  const typeSeg = $('c-type'), nSeg = $('c-n');
  typeSeg.insertAdjacentHTML('beforeend', TYPES().map(x => `<button type="button" data-t="${x.k}">${{evento: 'Evento', producto: 'Producto', servicio: 'Servicio', suscripcion: 'Suscripción'}[x.k]}</button>`).join(''));
  /* Botones de cuotas: los que permite el tipo (condiciones). Si la elegida no cabe, se toma la mayor que sí. */
  const botonesN = () => { const ns = (C.cuotas[st.type]) || [];
    if (ns.length && ns.indexOf(st.n) < 0) st.n = ns.filter(n => n <= st.n).pop() || ns[0];
    const ya = [...nSeg.querySelectorAll('button')].map(b => +b.dataset.n).join();
    if (ya !== ns.join()) { nSeg.querySelectorAll('button').forEach(b => b.remove()); nSeg.insertAdjacentHTML('beforeend', ns.map(n => `<button type="button" data-n="${n}">${n}</button>`).join('')); } };
  let pedido = 0, espera = null;
  const servidor = () => { clearTimeout(espera); const id = ++pedido, sub = st.type === 'suscripcion';
    espera = setTimeout(() => {
      const cuerpo = {precio: st.p, n: sub ? 1 : st.n, tipo: st.type}; let ruta = '/v1/publico/simulacion', cab = {};
      
      post(ruta, cuerpo, cab).then(j => { if (id !== pedido) return; if (pintar(j)) form.dataset.fuente = 'servidor'; }).catch(() => { if (id === pedido) form.dataset.fuente = 'local'; });
    }, 250); };
  /* Fechas reales del plan (reglas del servidor): hoy y luego cada mes; en eventos, nunca después de E−37. */
  const fechas = r => { const cs = Array.isArray(r.cuotas) ? r.cuotas : [];
    if (!cs.length || cs.some(c => !c || !c.f)) return null;
    return cs.map((c, k) => k ? corta(c.f).replace(/ \d{4}$/, '').replace(/ /g, '\u00a0') : 'hoy').join(' · '); };
  /* Pinta la respuesta del servidor. Devuelve false si no trae lo necesario (se queda el cálculo local). */
  const pintar = j => { const r = j && (j.simulacion || j), sub = st.type === 'suscripcion';
    const P = cents(num(r.precio) != null ? r.precio : st.p), cargo = cents(r.cargo), total = cents(r.total), cs = Array.isArray(r.cuotas) ? r.cuotas.map(x => cents(typeof x === 'object' ? (num(x.monto) != null ? x.monto : num(x.m) != null && num(x.cg) != null ? x.m + x.cg : x.m) : x)) : null;
    if (sub) { if (P == null) return false; $('o-big').innerHTML = `${usd(P)} <small>al mes</small>`;
      if (r.proximo_cobro) $('o-dl').innerHTML = dl([['Cargo por servicio', '$0.00'], ['Hoy pagas', usd(P)], ['Próximo cobro', corta(r.proximo_cobro)], ['Cancelas', 'Cuando quieras']]);
      return true; }
    if (cargo == null || total == null || !cs || !cs.length || cs.some(x => x == null)) return false;
    const n = cs.length, q = cs[0], qLast = cs[n - 1], fs = r.cabe === false ? null : fechas(r);
    $('o-big').innerHTML = `${n} × ${usd(q)}` + (qLast !== q ? ` <small>última ${usd(qLast)}</small>` : '');
    $('o-moods').innerHTML = moods(states(n, 0), n + ' cuotas, la primera se paga hoy');
    const filas = [['Precio de contado', usd(P)], [`Cargo por servicio de cuotas, ${pc(num(r.cargo_pct) != null ? r.cargo_pct : C.cargo)} %`, usd(cargo)], ['Total de tu plan', usd(total), 1], ['Hoy pagas', 'Cuota 1 · ' + usd(q)]];
    if (fs) filas.push([r.evento && r.evento.date ? 'Fechas si el evento es el ' + corta(r.evento.date) : 'Fechas de cobro', fs]);
    else if (r.cabe === false) filas.push(['Fechas', `No caben ${n} cuotas antes de la fecha límite: elige menos`]);
    $('o-dl').innerHTML = dl(filas);
    return true; };
  const calc = () => { botonesN(); servidor(); form.dataset.fuente = 'local';
    const sub = st.type === 'suscripcion', P = Math.round(st.p * 100), n = sub ? 1 : st.n;
    typeSeg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === st.type));
    nSeg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !sub && +b.dataset.n === st.n));
    nSeg.hidden = sub;
    $('c-price-l').textContent = sub ? 'Precio al mes' : 'Precio de contado'; $('c-range').setAttribute('aria-label', sub ? 'Precio al mes' : 'Precio de contado');
    $('c-note').innerHTML = ic('info') + '<span>' + NOTE()[st.type] + '</span>';
    const cargo = sub ? 0 : Math.round(P * C.cargo), total = P + cargo, q = Math.floor(total / n), qLast = total - q * (n - 1);
    if (sub) {
      $('o-big').innerHTML = `${usd(P)} <small>al mes</small>`; $('o-moods').innerHTML = '';
      $('o-dl').innerHTML = dl([['Cargo por servicio', '$0.00'], ['Se cobra', 'Cada mes, el día que elijas'], ['Cancelas', 'Cuando quieras']]);
      return;
    }
    $('o-big').innerHTML = `${n} × ${usd(q)}` + (qLast !== q ? ` <small>última ${usd(qLast)}</small>` : '');
    $('o-moods').innerHTML = moods(states(n, 0), n + ' cuotas, la primera se paga hoy');
    $('o-dl').innerHTML = dl([['Precio de contado', usd(P)], [`Cargo por servicio de cuotas, ${pc(C.cargo)} %`, usd(cargo)], ['Total de tu plan', usd(total), 1], ['Hoy pagas', 'Cuota 1 · ' + usd(q)]]);
  };
  typeSeg.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const ahora = b.dataset.t === 'suscripcion', EJ = {evento: [180, 3], producto: [660, 6], servicio: [300, 3], suscripcion: [29, 1]}[b.dataset.t];
    if (!st.tocado && EJ) { st.p = EJ[0]; st.n = EJ[1]; $('c-price').value = st.p; $('c-range').value = st.p; avisoP(''); } else if (($('c-price-err') || {}).dataset && $('c-price-err').dataset.t === 'info') avisoP('');
    st.type = b.dataset.t; const nota = $('calc-nota'); if (nota) nota.hidden = ahora; calc(); });
  nSeg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { st.n = +b.dataset.n; calc(); } });
  const leer = t => { t = String(t).trim().replace(/^\$\s*/, ''); if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, ''); else t = t.replace(',', '.'); return /^\d+(\.\d+)?$/.test(t) ? +t : NaN; };
  const avisoP = (msg, info) => { const i = $('c-price'), e = $('c-price-err'); i.setAttribute('aria-invalid', msg && !info ? 'true' : 'false'); if (e) { e.textContent = msg || ''; e.hidden = !msg; e.dataset.t = info ? 'info' : 'err'; } };
  const setP = (v, from) => { const x = typeof v === 'number' ? v : leer(v), lo = C.precio.min, hi = C.precio.max;
    const lado = document.querySelector('.calc__side'), viejo = on => { if (lado) { lado.classList.toggle('is-stale', on); lado.setAttribute('aria-busy', String(on)); } };
    if (!(x >= lo && x <= hi)) { avisoP(`Escribe un precio entre ${usd(lo * 100)} y ${usd(hi * 100)}.`); viejo(from === 'i'); if (from !== 'i') { st.p = isNaN(x) ? st.p : Math.max(lo, Math.min(hi, x)); $('c-price').value = st.p; $('c-range').value = st.p; avisoP(`Ajustamos el precio a ${usd(Math.round(st.p * 100))}.`, 1); calc(); } return; }
    viejo(false); avisoP(''); st.p = Math.round(x * 100) / 100; if (from !== 'i') $('c-price').value = st.p; if (from !== 'r') $('c-range').value = st.p; calc(); };
  $('c-range').min = C.precio.min; $('c-range').max = C.precio.max;
  $('c-range').addEventListener('input', e => { st.tocado = true; setP(+e.target.value, 'r'); });
  $('c-price').addEventListener('input', e => { st.tocado = true; setP(e.target.value, 'i'); });
  $('c-price').addEventListener('change', e => setP(e.target.value));
  calc(); repintar.push(calc);
});

/* Ejemplos de precio */
on('price-ex-b', e => { const pintar = () => { const P = 18000, cg = Math.round(P * C.cargo);
  e.innerHTML = `<h3>Ejemplo: 2 entradas por $180 en total, en 3 cuotas</h3><dl>${dl([['Cada cuota', `${usd(P / 3)} + ${usd(Math.floor(cg / 3))} de cargo`], ['Cuota completa', usd(Math.floor((P + cg) / 3))], ['Pagas en total', usd(P + cg), 1]])}</dl>`; };
  pintar(); repintar.push(pintar); });


/* Panel de ejemplo */
const dots = s => `<span class="pdots" aria-hidden="true">${s.map(x => `<i class="${x}"></i>`).join('')}</span>`;
on('panel-rows', e => e.innerHTML = [
  ['Ana Gómez', 'Noche de Salsa en Vivo · VIP', 'Evento', ['p', 'n', ''], 'Cuota 2 · 15 ene', '$62.40'],
  ['Luis Herrera', 'Laptop 14 pulgadas', 'Producto', ['p', 'l', '', '', '', ''], 'Reintento · 17 dic', '$114.40'],
  ['Marta Ríos', 'Curso de Inglés', 'Servicio', ['p', 'p', 'p'], 'Completo', '$312.00'],
  ['Pedro Sanjur', 'Gimnasio · Mensual', 'Suscripción', ['p', 'p', 'p', 'n'], 'Próximo · 15 ene', '$29.00']
].map(r => `<div class="prow"><span><b>${r[0]}</b>${r[1]}</span><span>${r[2]}</span><span>${dots(r[3])} ${r[4]}</span><span class="prow__amt">${r[5]}</span></div>`).join(''));

/* Preguntas */
const FAQ = () => ({
  b: [['¿aCuotas me presta dinero?', 'No. aCuotas cobra tus cuotas para el comercio donde compras. No hay préstamo ni papeleo, y ves el total exacto antes de confirmar.'],
    ['¿Qué pasa si un cobro no pasa?', `Te avisamos y reintentamos ${TXT.reint()}. Tienes ${C.gracia} días para ponerte al día o cambiar de tarjeta desde tu plan.`],
    ['¿Y si cancelo o el plan no se completa?', `Te devolvemos lo que pagaste del precio, en dinero y a la misma tarjeta. Solo nos quedamos con el cargo de las cuotas ya cobradas. En los primeros ${C.devol} días hábiles, te devolvemos todo. ¿Un reclamo? Escríbenos desde tu plan; esto no limita tu derecho a acudir a la ACODECO.`],
    ['¿Y si se cancela o se pospone el evento?', 'Si se cancela, te devolvemos el 100 %, cargo incluido. Si se pospone, mantienes tu plan con la nueva fecha o pides el 100 % en los siguientes 30 días.'],
    ['¿Cuándo recibo lo que compré?', 'Tu plan te lo dice antes de confirmar. Un boleto, por ejemplo, te llega al completar las cuotas.'],
    ['¿Cómo entro a ver mis planes?', 'Con el correo o el celular con que compraste. Te enviamos un código de 6 dígitos, sin contraseñas.']],
});
on('faq', e => {
  const k = e.dataset.who || 'b';
  const pintar = () => { const abiertas = [...e.querySelectorAll('details')].map(d => d.open);
    e.innerHTML = FAQ()[k].map((q, i) => `<details${(abiertas.length ? abiertas[i] : !i) ? ' open' : ''}><summary>${q[0]}${ic('chevron-down', 'ac-icon--sm')}</summary><p>${q[1]}</p></details>`).join(''); };
  pintar(); repintar.push(pintar);
});



/* Contenido como datos, para quien lo implemente */
window.ACUOTAS_CONTENIDO = {get tipos() { return TYPES(); }, get preguntas() { return FAQ(); }, condiciones: C};

/* Condiciones del servidor (GET /v1/publico/condiciones). Si no responde, quedan las de respaldo. */
llenar();
pedir('GET', '/v1/publico/condiciones').then(j => { if (!j || typeof j !== 'object') return;
  if (num(j.cargo_comprador) != null) C.cargo = j.cargo_comprador;
  if (j.tipos) Object.keys(C.cuotas).forEach(k => { const t = j.tipos[k]; if (t && Array.isArray(t.cuotas) && t.cuotas.every(n => num(n) != null)) C.cuotas[k] = t.cuotas;
     });
  if (j.precio && num(j.precio.min) != null && num(j.precio.max) != null) C.precio = {min: j.precio.min, max: j.precio.max};
  if (j.avisos && Array.isArray(j.avisos.recordatorio_dias_antes) && j.avisos.recordatorio_dias_antes.length) C.aviso = j.avisos.recordatorio_dias_antes;
  else if (j.avisos && num(j.avisos.recordatorio_dias_antes) != null) C.aviso = [j.avisos.recordatorio_dias_antes];
  if (j.reintentos && Array.isArray(j.reintentos.dias_despues_de_la_falla) && j.reintentos.dias_despues_de_la_falla.length) C.reint = j.reintentos.dias_despues_de_la_falla;
  if (j.evento) { if (num(j.evento.ultima_cuota_dias_antes) != null) C.ultima = j.evento.ultima_cuota_dias_antes; if (num(j.evento.corte_dias_antes) != null) C.corte = j.evento.corte_dias_antes; }
  if (num(j.gracia_dias) != null) C.gracia = j.gracia_dias;
  if (num(j.devolucion_total_dias_habiles) != null) C.devol = j.devolucion_total_dias_habiles;
  if (num(j.reembolso_inicio_dias_habiles) != null) C.reemb = j.reembolso_inicio_dias_habiles;
  C.fuente = 'servidor'; document.documentElement.dataset.condiciones = 'servidor';
  llenar(); repintar.forEach(f => f());
}).catch(() => { document.documentElement.dataset.condiciones = 'local'; });

/* Menú del teléfono */
on('top', top => {
  const mb = top.querySelector('.top__menu');
  const setOpen = o => { top.classList.toggle('is-open', o); mb.setAttribute('aria-expanded', o); };
  mb.addEventListener('click', () => { const o = !top.classList.contains('is-open'); setOpen(o); if (o) { const a = top.querySelector('.top__nav a'); if (a) a.focus(); } });
  top.querySelectorAll('.top__nav a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('is-open')) { setOpen(false); mb.focus(); } });
  document.addEventListener('click', e => { if (top.classList.contains('is-open') && !top.contains(e.target)) setOpen(false); });
});
}

/* Precarga de la demo (motor en el navegador) cuando el visitante se acerca a un botón que lleva a ella. */
(() => { let hecho = false; const pre = () => { const c = navigator.connection; if (hecho || (c && (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || '')))) return; hecho = true;
  ['/demo/py/pyodide.asm.wasm', '/demo/py/python_stdlib.zip', '/demo/py/pyodide.asm.mjs', '/demo/py/pyodide.mjs', '/demo/py/acuotas.zip', '/demo/app.js'].forEach(h => { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = h; document.head.appendChild(l); }); };
  document.addEventListener('pointerover', e => { if (e.target.closest && e.target.closest('a[data-demo], a[href^="/demo/"], a[href="/mis-planes/"], a[href="/comercio/"]')) pre(); }, {passive: true});
  document.addEventListener('focusin', e => { if (e.target.closest && e.target.closest('a[data-demo], a[href^="/demo/"]')) pre(); }); })();

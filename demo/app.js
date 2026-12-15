{
/* ---------- Qué app es esta ----------
   Las mismas pantallas sirven a la demo y a las cuatro apps de producción; build.py fija window.ACUOTAS_APP en cada index.html.
     demo        una pantalla con selector de vista y controles del reloj (dist/app, se sirve en /demo/)
     mis-planes  comprador con código: Mis planes, detalle, pagar, abonar, Yappy, tarjeta, cancelar    (/mis-planes/)
     pagar       checkout: /pagar/{orden} y /p/{código}                                                 (/pagar/)
     comercio    panel del comercio con usuario y clave                                                 (/comercio/)
     admin       operación de aCuotas con usuario y clave                                               (/admin/) */
const APP = Object.assign({app: 'demo', nombre: 'Demo', inicio: '', prefijos: ['c-', 'm-', 'o-', 'x-', 'p/'], scope: 'demo'}, window.ACUOTAS_APP || {});
const PROD = APP.app !== 'demo';
/* Prefijo de vistas que puede abrir esta app (c- comprador, m- comercio, o- operación). */
const vistaPermitida = v => !PROD || APP.prefijos.some(x => v.slice(0, x.length) === x);

/* De 17-tarea.js, solo para pintar: la tarea diaria corre en el servidor */
const resumenTarea = r => [r.aprob + (r.aprob === 1 ? ' cobro aprobado' : ' cobros aprobados'), r.rech ? r.rech + (r.rech === 1 ? ' rechazado' : ' rechazados') : '', r.reint ? r.reint + (r.reint === 1 ? ' reintento' : ' reintentos') : '', r.caidos ? r.caidos + (r.caidos === 1 ? ' plan caído' : ' planes caídos') : '', r.reemb ? r.reemb + (r.reemb === 1 ? ' reembolso completado' : ' reembolsos completados') : '', r.enlaces ? r.enlaces + (r.enlaces === 1 ? ' enlace vencido' : ' enlaces vencidos') : '', r.mantenidos ? r.mantenidos + (r.mantenidos === 1 ? ' plan mantenido tras el evento pospuesto' : ' planes mantenidos tras el evento pospuesto') : ''].filter(Boolean).join(', ') + '.';
/* aCuotas · versión funcional. Los datos viven en el servidor de aCuotas (/v1, ver api-db.js y 15-data.js); aquí quedan las reglas para pintar. */
let TODAY = new Date(2026, 11, 14);
const CARGO = 0.04, GRACIA = 7;
/* Lo marcado /*@m*\/ … /*m@*\/ es solo del comercio y de operación: build.py lo borra en las apps del comprador (mis-planes y pagar). */
const TASA0 = {cargo: CARGO};
const FEE = 0.03, ITBMS = 0.07; TASA0.fee = FEE;
/* Cargo de cada comercio; los globales son el valor por omisión. El cargo (4 %) se reparte entre las cuotas. */
const tasa = (name, k) => { const m = (S.merchants || []).find(x => x.name === name); return m && m[k] != null ? m[k] : (TASA0[k] != null ? TASA0[k] : CARGO); };
const MES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const DIA = ['dom','lun','mar','mié','jue','vie','sáb'];
const IMG = {"logoAzul": "assets/logoAzul.svg", "iconoAzul": "assets/iconoAzul.svg", "logoBlanco": "assets/logoBlanco.svg", "logoAmarillo": "assets/logoAmarillo.svg", "iconoBlanco": "assets/iconoBlanco.svg", "sonrisaAzul": "assets/sonrisaAzul.svg", "sonrisaAmarillo": "assets/sonrisaAmarillo.svg", "guinoAzul": "assets/guinoAzul.svg", "guinoAmarillo": "assets/guinoAmarillo.svg"};
const TP = {"body": "M0.2 42.8L0.2 86.3C13.4 86.5 24.1 97.2 24.1 110.5C24.1 123.8 13.4 134.5 0.2 134.7L0.2 178.2C0.2 201.9 19.4 221 43 221L229.1 221C228.2 217.8 227.7 214.2 227.7 210.3C227.7 190.9 240 180.7 248.2 174C255.6 167.9 258 165.5 258 160.4C258 155.3 255.6 152.9 248.2 146.8C240 140.1 227.7 129.9 227.7 110.5C227.7 91.1 240 80.9 248.2 74.2C255.6 68.1 258 65.7 258 60.6C258 55.5 255.6 53.1 248.2 47C240 40.3 227.7 30.1 227.7 10.7C227.7 6.8 228.2 3.2 229.1 0L43 0C19.4 0 0.2 19.1 0.2 42.8ZM150.1 41.4C150.5 41.8 150.9 42.2 151.3 42.7C168.4 61.2 177.8 85.3 177.8 110.5C177.8 135.8 168.4 159.9 151.2 178.4C150.8 178.8 150.4 179.2 150.1 179.6C144.6 185.3 135.6 185.5 129.9 180C124.2 174.6 124 165.6 129.5 159.9C129.8 159.6 130 159.3 130.3 159C142.6 145.8 149.3 128.5 149.3 110.5C149.3 92.5 142.6 75.3 130.3 62C130.1 61.7 129.8 61.4 129.5 61.1C124 55.5 124.2 46.4 129.9 41C135.6 35.5 144.6 35.7 150.1 41.4ZM86.2 87.1C86.2 79.2 92.6 72.8 100.6 72.8C108.5 72.8 114.9 79.2 114.9 87.1C114.9 95.1 108.5 101.5 100.6 101.5C92.6 101.5 86.2 95.1 86.2 87.1ZM86.2 133.9C86.2 125.9 92.6 119.5 100.6 119.5C108.5 119.5 114.9 125.9 114.9 133.9C114.9 141.8 108.5 148.2 100.6 148.2C92.6 148.2 86.2 141.8 86.2 133.9Z", "stub": "M257.1 10.7C257.1 15.8 259.5 18.2 266.9 24.3C275 31 287.4 41.2 287.4 60.6C287.4 80 275 90.2 266.9 96.9C259.5 103 257.1 105.4 257.1 110.5C257.1 115.6 259.5 118 266.9 124.1C275 130.8 287.4 141 287.4 160.4C287.4 179.8 275 190 266.9 196.7C259.5 202.8 257.1 205.2 257.1 210.3C257.1 214.5 258.7 216.9 263.4 221L342 221C365.6 221 384.8 201.9 384.8 178.2L384.8 134.7C384.7 134.7 384.5 134.8 384.4 134.8C371 134.8 360.2 123.9 360.2 110.5C360.2 97.1 371 86.2 384.4 86.2C384.5 86.2 384.7 86.3 384.8 86.3L384.8 42.8C384.8 19.1 365.6 0 342 0L263.4 0C258.7 4.1 257.1 6.5 257.1 10.7Z"};
const MOODS = {"principal": "M342.57 94.67C343.48 95.62 344.39 96.59 345.3 97.56C384.45 139.89 406.01 194.95 406.01 252.63C406.01 310.35 384.42 365.46 345.21 407.78C344.33 408.73 343.44 409.68 342.54 410.61C330.09 423.6 309.46 424.04 296.47 411.58C283.48 399.12 283.05 378.49 295.5 365.51C296.14 364.85 296.77 364.18 297.39 363.51C325.41 333.25 340.84 293.88 340.84 252.63C340.84 211.41 325.43 172.06 297.47 141.83C296.84 141.15 296.18 140.45 295.53 139.77C283.07 126.78 283.51 106.15 296.49 93.7C309.48 81.24 330.11 81.67 342.57 94.67ZM196.64 306.02C196.64 287.93 211.3 273.26 229.39 273.26C247.48 273.26 262.15 287.93 262.15 306.02C262.15 324.11 247.48 338.77 229.39 338.77C211.3 338.77 196.64 324.11 196.64 306.02ZM196.64 199.23C196.64 181.14 211.3 166.48 229.39 166.48C247.48 166.48 262.15 181.14 262.15 199.23C262.15 217.32 247.48 231.99 229.39 231.99C211.3 231.99 196.64 217.32 196.64 199.23ZM0 97.74L0 197.2C30.22 197.66 54.58 222.29 54.58 252.63C54.58 282.96 30.22 307.59 0 308.05L0 407.52C0 461.49 43.76 505.25 97.74 505.25L523.22 505.25C521.22 497.9 520.06 489.8 520.06 480.83C520.06 436.45 548.26 413.22 566.92 397.85C583.83 383.91 589.3 378.42 589.3 366.74C589.3 355.05 583.83 349.56 566.92 335.63C548.26 320.25 520.06 297.02 520.06 252.65C520.06 208.27 548.25 185.04 566.91 169.66C583.83 155.73 589.3 150.24 589.3 138.55C589.3 126.86 583.83 121.38 566.92 107.44C548.25 92.07 520.06 68.83 520.06 24.46C520.06 15.47 521.23 7.36 523.23 0L97.74 0C43.76 0 0 43.76 0 97.74ZM587.26 24.46C587.26 36.14 592.73 41.63 609.65 55.57C628.31 70.94 656.51 94.17 656.51 138.55C656.51 182.93 628.31 206.16 609.65 221.53C592.73 235.47 587.26 240.96 587.26 252.65C587.26 264.33 592.73 269.82 609.65 283.76C628.31 299.13 656.51 322.36 656.51 366.74C656.51 411.11 628.31 434.34 609.65 449.72C592.73 463.65 587.26 469.14 587.26 480.83C587.26 490.44 590.98 495.87 601.72 505.25L781.43 505.25C835.41 505.25 879.17 461.49 879.17 407.51L879.17 308.05C878.9 308.06 878.64 308.08 878.37 308.08C847.74 308.08 822.92 283.25 822.92 252.63C822.92 222 847.74 197.18 878.37 197.18C878.64 197.18 878.9 197.19 879.17 197.2L879.17 97.74C879.17 43.76 835.41 0 781.43 0L601.75 0C590.99 9.4 587.26 14.83 587.26 24.46Z", "guino": "M587.26 24.46C587.26 36.14 592.73 41.63 609.65 55.57C628.31 70.94 656.51 94.17 656.51 138.55C656.51 182.93 628.31 206.16 609.65 221.53C592.73 235.47 587.26 240.96 587.26 252.65C587.26 264.33 592.73 269.82 609.65 283.76C628.31 299.13 656.51 322.36 656.51 366.74C656.51 411.11 628.31 434.35 609.65 449.72C592.73 463.65 587.26 469.14 587.26 480.83C587.26 490.44 590.98 495.87 601.72 505.25L781.43 505.25C835.41 505.25 879.17 461.49 879.17 407.52L879.17 308.06C878.9 308.06 878.64 308.08 878.37 308.08C847.74 308.08 822.92 283.25 822.92 252.63C822.92 222 847.74 197.18 878.37 197.18C878.64 197.18 878.9 197.19 879.17 197.2L879.17 97.74C879.17 43.76 835.41 0 781.43 0L601.75 0C590.99 9.4 587.26 14.83 587.26 24.46ZM345.21 407.78C344.33 408.73 343.44 409.67 342.54 410.61C330.09 423.6 309.46 424.04 296.47 411.58C283.48 399.12 283.05 378.49 295.5 365.51C296.14 364.85 296.77 364.18 297.39 363.51C325.41 333.26 340.84 293.88 340.84 252.63C340.84 211.41 325.43 172.06 297.47 141.83C296.83 141.15 296.18 140.45 295.53 139.77C283.07 126.78 283.51 106.15 296.49 93.7C309.48 81.24 330.11 81.67 342.57 94.67C343.48 95.62 344.39 96.59 345.3 97.56C384.45 139.89 406.01 194.95 406.01 252.63C406.01 310.35 384.42 365.46 345.21 407.78ZM229.39 231.99C211.3 231.99 196.64 217.32 196.64 199.23C196.64 181.14 211.3 166.48 229.39 166.48C247.48 166.48 262.15 181.14 262.15 199.23C262.15 217.32 247.48 231.99 229.39 231.99ZM243.21 331.45C253.2 335.2 258.27 346.38 254.52 356.37C252.71 361.2 249.12 365.04 244.41 367.18C241.86 368.34 239.14 368.92 236.42 368.92C234.12 368.92 231.82 368.51 229.61 367.68C207.63 359.42 192.86 338.1 192.86 314.62C192.86 291.03 207.72 269.67 229.84 261.47C239.84 257.76 250.99 262.89 254.7 272.89C255.51 275.06 255.91 277.32 255.91 279.61C255.91 287.66 250.84 294.95 243.28 297.76C236.27 300.35 231.56 307.13 231.56 314.62C231.56 322.07 236.24 328.84 243.21 331.45ZM566.92 335.63C548.26 320.26 520.06 297.02 520.06 252.65C520.06 208.27 548.25 185.04 566.91 169.66C583.83 155.73 589.3 150.24 589.3 138.55C589.3 126.86 583.83 121.38 566.92 107.44C548.25 92.07 520.06 68.83 520.06 24.46C520.06 15.47 521.23 7.36 523.23 0L97.74 0C43.76 0 0 43.76 0 97.74L0 197.2C30.22 197.66 54.58 222.29 54.58 252.63C54.58 282.96 30.22 307.59 0 308.05L0 407.51C0 461.49 43.76 505.25 97.74 505.25L523.22 505.25C521.23 497.9 520.06 489.8 520.06 480.83C520.06 436.45 548.26 413.22 566.92 397.85C583.83 383.91 589.3 378.42 589.3 366.74C589.3 355.05 583.83 349.57 566.92 335.63Z", "asombro": "M587.26 24.46C587.26 36.14 592.73 41.63 609.65 55.57C628.31 70.94 656.51 94.17 656.51 138.55C656.51 182.93 628.31 206.16 609.65 221.53C592.73 235.47 587.26 240.96 587.26 252.65C587.26 264.33 592.73 269.82 609.65 283.76C628.31 299.13 656.51 322.36 656.51 366.74C656.51 411.11 628.31 434.34 609.65 449.72C592.73 463.65 587.26 469.14 587.26 480.83C587.26 490.44 590.98 495.87 601.72 505.25L781.43 505.25C835.41 505.25 879.17 461.49 879.17 407.52L879.17 308.05C878.9 308.06 878.64 308.08 878.37 308.08C847.75 308.08 822.92 283.25 822.92 252.63C822.92 222 847.75 197.18 878.37 197.18C878.64 197.18 878.9 197.19 879.17 197.2L879.17 97.74C879.17 43.76 835.41 0 781.43 0L601.75 0C590.99 9.4 587.26 14.83 587.26 24.46ZM331.97 398.84C317.77 402.01 304.3 391.09 304.3 376.54L304.3 128.45C304.3 113.89 317.77 102.98 331.97 106.14C399.04 121.09 449.19 180.92 449.19 252.49C449.19 324.07 399.04 383.9 331.97 398.84ZM229.39 231.99C211.3 231.99 196.64 217.32 196.64 199.23C196.64 181.14 211.3 166.48 229.39 166.48C247.48 166.48 262.15 181.14 262.15 199.23C262.15 217.32 247.48 231.99 229.39 231.99ZM229.39 338.77C211.3 338.77 196.64 324.11 196.64 306.02C196.64 287.93 211.3 273.26 229.39 273.26C247.48 273.26 262.15 287.93 262.15 306.02C262.15 324.11 247.48 338.77 229.39 338.77ZM566.92 335.63C548.26 320.25 520.06 297.02 520.06 252.65C520.06 208.27 548.26 185.04 566.91 169.66C583.83 155.73 589.3 150.24 589.3 138.55C589.3 126.86 583.83 121.38 566.92 107.44C548.26 92.07 520.06 68.84 520.06 24.46C520.06 15.47 521.23 7.36 523.23 0L97.74 0C43.76 0 0 43.76 0 97.74L0 197.2C30.22 197.66 54.58 222.29 54.58 252.63C54.58 282.96 30.22 307.59 0 308.05L0 407.51C0 461.49 43.76 505.25 97.74 505.25L523.22 505.25C521.23 497.9 520.06 489.8 520.06 480.83C520.06 436.45 548.26 413.22 566.92 397.85C583.83 383.91 589.3 378.42 589.3 366.74C589.3 355.05 583.83 349.56 566.92 335.63Z", "triste": "M368.28 410.61C367.36 409.65 366.45 408.69 365.55 407.72C326.4 365.39 304.84 310.32 304.84 252.65C304.84 194.92 326.43 139.82 365.64 97.49C366.51 96.55 367.4 95.6 368.3 94.66C380.76 81.67 401.39 81.24 414.38 93.7C427.37 106.15 427.8 126.78 415.34 139.77C414.71 140.43 414.08 141.1 413.46 141.77C385.44 172.02 370.01 211.39 370.01 252.65C370.01 293.87 385.41 333.22 413.38 363.45C414.01 364.13 414.66 364.82 415.32 365.51C427.78 378.5 427.34 399.12 414.35 411.58C401.36 424.04 380.74 423.6 368.28 410.61ZM196.64 306.02C196.64 287.93 211.3 273.26 229.39 273.26C247.48 273.26 262.15 287.93 262.15 306.02C262.15 324.11 247.48 338.77 229.39 338.77C211.3 338.77 196.64 324.11 196.64 306.02ZM196.64 199.23C196.64 181.14 211.3 166.48 229.39 166.48C247.48 166.48 262.15 181.14 262.15 199.23C262.15 217.32 247.48 231.99 229.39 231.99C211.3 231.99 196.64 217.32 196.64 199.23ZM0 97.74L0 197.2C30.22 197.66 54.58 222.29 54.58 252.63C54.58 282.96 30.22 307.59 0 308.05L0 407.51C0 461.49 43.76 505.25 97.74 505.25L523.22 505.25C521.23 497.9 520.06 489.8 520.06 480.83C520.06 436.45 548.26 413.22 566.92 397.85C583.83 383.91 589.3 378.42 589.3 366.74C589.3 355.05 583.83 349.56 566.92 335.63C548.26 320.25 520.06 297.02 520.06 252.65C520.06 208.27 548.26 185.04 566.91 169.66C583.83 155.73 589.3 150.24 589.3 138.55C589.3 126.86 583.83 121.38 566.92 107.44C548.26 92.07 520.06 68.84 520.06 24.46C520.06 15.47 521.23 7.36 523.23 0L97.74 0C43.76 0 0 43.76 0 97.74ZM587.26 24.46C587.26 36.14 592.73 41.63 609.65 55.57C628.31 70.94 656.51 94.17 656.51 138.55C656.51 182.93 628.31 206.16 609.65 221.53C592.73 235.47 587.26 240.96 587.26 252.65C587.26 264.33 592.73 269.82 609.65 283.76C628.31 299.13 656.51 322.36 656.51 366.74C656.51 411.11 628.31 434.34 609.65 449.72C592.73 463.65 587.26 469.14 587.26 480.83C587.26 490.44 590.98 495.87 601.72 505.25L781.43 505.25C835.41 505.25 879.17 461.49 879.17 407.52L879.17 308.05C878.9 308.06 878.64 308.08 878.37 308.08C847.75 308.08 822.92 283.25 822.92 252.63C822.92 222 847.75 197.18 878.37 197.18C878.64 197.18 878.9 197.19 879.17 197.2L879.17 97.74C879.17 43.76 835.41 0 781.43 0L601.75 0C590.99 9.4 587.26 14.83 587.26 24.46Z"}; // expresiones oficiales de la mascota: principal, guino, asombro, triste
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const usd = v => (v < 0 ? '−' : '') + '$' + Math.abs(v).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const r2 = v => Math.round(v * 100) / 100;
/* Monto escrito por la persona («12,50» o «12.50») → número con 2 decimales. */
const precio = v => Math.round(parseFloat(String(v || '').replace(',', '.')) * 100) / 100;
const pct = v => String(Math.round(v * 10000) / 100);
const d = s => { const [y, m, dd] = s.split('-').map(Number); return new Date(y, m - 1, dd); };
const iso = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
let hoy = iso(TODAY);
const setHoy = f => { TODAY = d(f); hoy = f; };
const corto = s => { const x = d(s); return x.getDate() + ' ' + MES[x.getMonth()]; };
const medio = s => { const x = d(s); return DIA[x.getDay()] + ' ' + x.getDate() + ' ' + MES[x.getMonth()] + ' ' + x.getFullYear(); };
const largo = s => { const x = d(s); return String(x.getDate()).padStart(2, '0') + '/' + String(x.getMonth() + 1).padStart(2, '0') + '/' + x.getFullYear(); };
const dias = s => Math.round((d(s) - TODAY) / 864e5);
const add = (s, n) => { const x = d(s); x.setDate(x.getDate() + n); return iso(x); };
const habiles = (s, n) => { const x = d(s); while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() % 6) n--; } return iso(x); };
const ic = (n, sm) => `<svg class="ac-icon${sm ? ' ac-icon--sm' : ''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const ticket = (state, size) => `<span class="ac-ticketprog ac-ticketprog--${size || 'xs'}" data-state="${state}"><svg viewBox="0 0 385 221" aria-hidden="true" focusable="false"><path class="ac-ticketprog__body" fill-rule="evenodd" d="${TP.body}"/><path class="ac-ticketprog__stub" d="${TP.stub}"/></svg></span>`;
const mascot = (k, sm) => `<div class="ac-mascot${sm ? ' ac-mascot--sm' : ''}"><img class="ac-mascot__lt" src="${IMG[k + 'Azul']}" alt=""><img class="ac-mascot__dk" src="${IMG[k + 'Amarillo']}" alt=""></div>`;
const badge = (tone, icon, text) => `<span class="ac-badge ac-badge--${tone}">${ic(icon)}${text}</span>`;
const KIND = {evento: ['Evento', 'event', 'Eventos'], producto: ['Producto', 'box', 'Productos'], servicio: ['Servicio', 'briefcase', 'Servicios'], suscripcion: ['Suscripción', 'repeat', 'Suscripciones']};
const NOTA = {evento: 'Recibes tu boleto cuando completes el pago.', producto: 'Recibes tu compra cuando completes el pago.', servicio: 'Tu servicio sigue como lo acordaste con el comercio.'};
const TIPO = {CIT: 'Primera cuota, con el comprador', MIT: 'Automático', reintento: 'Reintento', comprador: 'Pago del comprador', saldo: 'Pago del saldo', abono: 'Abono del comprador'};
const RECHAZO = {fondos: 'Fondos insuficientes', vencida: 'Tarjeta vencida', bloqueada: 'Tarjeta bloqueada', fraude: 'Sospecha de fraude', temporal: 'Error temporal', no_reintentar: 'No reintentar'};
const MOTIVO = {impago: 'Cuota sin pagar', voluntaria: 'Cancelación del comprador', evento_cancelado: 'Evento cancelado', evento_pospuesto: 'Evento pospuesto', operador: 'Cancelado por operación'};
const HIST = {'plan.creado': 'Plan creado', 'cuota.pagada': 'Cuota pagada', 'cuota.fallida': 'Cuota fallida', 'cobro.reintento': 'Reintento de cobro', 'plan.completado': 'Plan completado', 'plan.caido': 'Plan caído', 'plan.cancelado': 'Plan cancelado', 'entrega.liberada': 'Entrega liberada', 'entrega.devuelta': 'Boleto devuelto al inventario', 'entrega.hecha': 'Entrega confirmada', 'reembolso.calculado': 'Reembolso calculado', 'reembolso.iniciado': 'Reembolso iniciado', 'reembolso.completado': 'Reembolso completado', 'evento.pospuesto': 'Evento pospuesto', 'evento.cancelado': 'Evento cancelado', 'plan.mantenido': 'El comprador mantiene su plan', 'medio.cambiado': 'Tarjeta cambiada', 'disputa.abierta': 'Contracargo abierto: cobros en pausa', 'disputa.cerrada': 'Contracargo cerrado', 'sub.pausada': 'Suscripción pausada', 'sub.reanudada': 'Suscripción reanudada', 'nota': 'Nota de operación', 'abono.recibido': 'Abono recibido', 'cuota.abonada': 'Cuota reducida por un abono', 'yappy.solicitado': 'Pago con Yappy solicitado', 'yappy.confirmado': 'Pago con Yappy confirmado', 'yappy.rechazado': 'Pago con Yappy rechazado', 'yappy.vencido': 'Pago con Yappy vencido', 'yappy.excedente': 'Excedente de Yappy por devolver', 'yappy.devuelto': 'Devolución por Yappy hecha', 'yappy.anulado': 'Pago con Yappy anulado', 'reembolso.parte': 'Parte del reembolso devuelta'};
/* Ronda 8: el historial nunca muestra el código («reembolso.parte»): primero el texto del servidor (hist[].t_txt, contrato ronda 7 n.º 6),
   si no el de esta tabla (la misma que reglas.HIST) y, para un código sin texto, «Cambio en el plan», como el servidor. */
const histTxt = h => (h && h.t_txt) || HIST[h && h.t] || 'Cambio en el plan';

let S;
const sub = p => p.kind === 'suscripcion';
const evOf = p => p.ev ? S.events.find(e => e.id === p.ev) : null;
const limite = e => add(e.date, -e.last);
const corte = e => add(e.date, -e.cut);
const viva = p => p.status === 'activo' || p.status === 'mora';
const cerrado = p => p.status === 'caido' || p.status === 'cancelado';
const prox = p => sub(p) ? (p.status === 'activo' ? {f: p.next, m: p.price} : null) : p.cuotas.find(c => c.st === 'pendiente' || c.st === 'fallida') || null;
const idx = p => p.cuotas.findIndex(c => c.st === 'pendiente' || c.st === 'fallida');
const nPag = p => p.cuotas.filter(c => c.st === 'pagada').length;
/* Lo abonado: cuotas pagadas más lo ya pagado de cuotas reducidas por un abono (am = precio, acg = cargo). */
const abonado = p => r2(p.cuotas.reduce((t, c) => t + (c.st === 'pagada' ? c.m : 0) + (c.am || 0), 0));
/* Parte del cargo que va en cada cuota. Los planes viejos lo cobraban entero en la primera. */
const reparte = (t, n) => { const c = Math.floor(Math.round(t * 100) / n); return Array.from({length: n}, (_, i) => (i === n - 1 ? Math.round(t * 100) - c * (n - 1) : c) / 100); };
/* Ronda 7: reparto del TOTAL (precio + cargo) en centavos, igual que el servidor (acuotas/motor/numeros.py reparte_total):
   cada cuota lleva floor(total / n) y la última el residuo; el cargo de cada una es floor(cargo × cuota / total) (la última, lo que
   falta) y el precio, el resto. Devuelve [precios, cargos]. La demo lo usa en «Confirma tu plan»; producción usa las cuotas del servidor. */
const reparteTotal = (precio_, cargo, n) => { const p = Math.round(precio_ * 100), c = Math.round(cargo * 100), t = p + c, q = Math.floor(t / n);
  const tot = Array.from({length: n}, (_, i) => i === n - 1 ? t - q * (n - 1) : q), cgs = Array.from({length: n - 1}, () => t ? Math.floor(c * q / t) : 0);
  cgs.push(c - cgs.reduce((a, b) => a + b, 0)); return [tot.map((x, i) => (x - cgs[i]) / 100), cgs.map(x => x / 100)]; };
const cgOf = (p, i) => p.cuotas[i].cg != null ? p.cuotas[i].cg : (i === 0 ? p.cargo : 0);
const cargoPag = p => sub(p) ? 0 : r2(p.cuotas.reduce((t, c, i) => t + (c.st === 'pagada' ? cgOf(p, i) : 0) + (c.acg || 0), 0));
const pagado = p => r2(abonado(p) + cargoPag(p));
const saldo = p => r2(p.cuotas.reduce((t, c, i) => t + (c.st === 'pendiente' || c.st === 'fallida' ? c.m + (sub(p) ? 0 : cgOf(p, i)) : 0), 0));
const total = p => r2(p.price + p.cargo);
const fallida = p => p.cuotas.find(c => c.st === 'fallida');
const plazo = p => { const c = fallida(p), e = evOf(p); if (!c) return null; const a = add(c.ff, GRACIA), ce = e ? p.corte || corte(e) : ''; return e && ce < a ? ce : a; };
/* Monto que se cobra en una cuota: su parte del precio más su parte del cargo. */
const mc = (p, c) => r2(c.m + (sub(p) ? 0 : (k => k < 0 ? 0 : cgOf(p, k))(p.cuotas.indexOf(c))));
const montoCobro = (p, i) => r2(p.cuotas[i].m + (sub(p) ? 0 : cgOf(p, i)));
const puedeCancelar = p => viva(p) && !sub(p) && (!evOf(p) || hoy <= corte(evOf(p)));
const calc = (p, motivo, f) => { const ab = abonado(p), cg = cargoPag(p), full = motivo === 'evento_cancelado' || motivo === 'evento_pospuesto' || motivo === 'total' || (motivo === 'voluntaria' && f <= p.arrep); return {dev: r2(ab + (full ? cg : 0)), ret: full ? 0 : cg, full}; };

/* Calendario: primera cuota hoy y las demás cada mes en el día elegido. En eventos ninguna pasa de E − 37. */
const fechas = (n, day, from, lim) => { const f0 = d(from), out = [from];
  for (let i = 1; i < n; i++) { const x = new Date(f0.getFullYear(), f0.getMonth() + i, 1), last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); out.push(iso(new Date(x.getFullYear(), x.getMonth(), Math.min(day, last)))); }
  if (lim) for (let i = 1; i < n; i++) if (out[i] > lim) { if (i === n - 1 && Math.round((d(lim) - d(out[i - 1])) / 864e5) >= 14) out[i] = lim; else return null; }
  return out; };
const opciones = (o, day) => { const e = o.ev ? S.events.find(x => x.id === o.ev) : null, out = []; for (let n = 2; n <= o.maxN; n++) { const f = fechas(n, day, hoy, e ? limite(e) : null); if (f) out.push({n, f}); } return out; };

/* Lo que muta el estado (registro, cobros, cancelaciones, reembolsos) vive en el servidor: acuotas/motor/.
   La versión JS original, congelada como especificación, está en tests/paridad/referencia/10-core.js. */
const allHooks = () => S.plans.flatMap(p => p.hooks || []);
const allAvisos = () => S.plans.flatMap(p => p.avisos || []);

const mesSig = (from, day) => { const x = new Date(from.getFullYear(), from.getMonth() + 1, 1), last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); return iso(new Date(x.getFullYear(), x.getMonth(), Math.min(day, last))); };

/* ---------- Datos compartidos ----------
   Cada comercio, evento, producto, plan y enlace es un documento que vive en el servidor de aCuotas (api-db.js).
   El navegador solo lee: las acciones que cambian dinero o estado de negocio van a /v1/... con servidor(),
   y la respuesta trae el estado nuevo. Lo que es de cada persona (filtros, sesión, borradores) queda en este equipo. */
const COL = {comercios: 'merchants', eventos: 'events', productos: 'productos', planes: 'plans', enlaces: 'links'};
const LOCAL = 'acuotas-v2-ui' + (PROD ? '-' + APP.app : '');  /* cada app guarda lo suyo: filtros, borradores, vista elegida */
const UI0 = () => ({f: {mp: 'todos', ms: 'todos', mc: 'todos', op: 'todos', oc: 'hoy', q: '', mes: hoy.slice(0, 7), prod: '', com: '', tienda: ''}, order: null, draft: {n: 3, day: 15, ok: false, pol: false, err: false}, sel: null, lastNew: null, link: null, linkKind: 'producto', auth: {step: 1, id: '', code: ''}, me: null});
S = Object.assign({merchants: [], events: [], productos: [], plans: [], links: [], facturas: {}, tarea: {}, config: {}}, UI0());
try { const raw = localStorage.getItem(LOCAL); if (raw) { const u = JSON.parse(raw); Object.assign(S, u, {f: Object.assign(UI0().f, u.f || {})}); } } catch (e) {}
const save = () => { try { const u = {}; Object.keys(UI0()).forEach(k => { u[k] = S[k]; }); localStorage.setItem(LOCAL, JSON.stringify(u)); } catch (e) {} };

let DB = null, EDIT = false, RO = false;
const NET = {st: 'cargando', listo: {}, lento: false, pend: 0, err: '', dirty: false};
const last = {}, srv = {};
const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v === undefined ? null : v);
const clone = v => JSON.parse(JSON.stringify(v));
const listo = () => NET.st === 'local' || Object.keys(COL).concat('estado').every(k => NET.listo[k]);
const estadoDoc = () => ({facturas: S.facturas, tarea: S.tarea, hoy, config: S.config});

const status = () => { const el = document.getElementById('p-sync'); if (!el) return; const con = DB && DB.conexion ? DB.conexion() : '';
  const [tone, icon, txt] = NET.st === 'sin-db' ? ['critical', 'alert', 'Sin conexión a los datos'] : con === 'sin-conexion' ? ['critical', 'alert', 'La demo no respondió'] : RO ? ['neutral', 'lock', 'Solo lectura'] : NET.pend ? ['info', 'refresh', 'Guardando…'] : !listo() ? ['neutral', 'clock', NET.lento ? 'Los datos tardan en llegar' : 'Cargando datos'] : ['success', 'check', 'Datos en este navegador'];
  el.innerHTML = badge(tone, icon, txt); el.dataset.st = con || NET.st; };

/* ---------- Acciones en el servidor ----------
   servidor(método, ruta, cuerpo, después): llama a la API, muestra el toast que devuelve, aplica el estado
   (api-db avisa a los onSnapshot y S se actualiza) y luego corre «después» con la respuesta (para navegar).
   Mientras la llamada está en curso, los botones quedan deshabilitados. Un error del servidor sale en un toast crítico. */
const ROL = {c: 'comprador', m: 'comercio', o: 'operacion', x: 'operacion'};
const API = {ocupado: false, comprador: null};
/* Lo marcado /*@d*\/ … /*d@*\/ es solo de la demo: build.py lo borra en todas las apps de producción. */
const cabeceras = () => { if (PROD) return {};  /* producción: la sesión va en la cookie (con CSRF) o en el Bearer del comprador (api-prod.js) */
  const v = location.hash.slice(1), r = v.slice(0, 2) === 'p/' ? 'c' : (v[0] || 'c'), h = {'X-Acuotas-Rol': ROL[r] || 'comprador'};
  const m = r === 'm' && typeof comercio === 'function' ? comercio() : null; if (m) h['X-Acuotas-Comercio'] = encodeURIComponent(m.name);
  if (API.comprador && API.comprador.token) h.Authorization = 'Bearer ' + API.comprador.token;
  else if (S.me && (S.me.mail || S.me.cel)) h['X-Acuotas-Comprador'] = S.me.mail || S.me.cel; return h; };
const bloquear = on => { document.body.toggleAttribute('data-ocupado', on); document.body.setAttribute('aria-busy', on ? 'true' : 'false');
  document.querySelectorAll('#app [data-act], #app button[type=submit], #dlg button[value=ok], #p-clock [data-act], #p-reset').forEach(b => { if (on) { if (!b.disabled) { b.disabled = true; b.dataset.bloq = '1'; } } else if (b.dataset.bloq) { b.disabled = false; delete b.dataset.bloq; } }); };
/* «Ese pago con Yappy ya está confirmado» (el pago, en masculino, aunque el servidor hable de la solicitud). */
const errorTxt = e => { const t = (e && (e.mensaje || e.message)) || 'Inténtalo otra vez en un momento.';
  return e && e.codigo === 'yappy_cerrado' ? t.replace(/(ya está (?:confirmad|rechazad|vencid|anulad))a\b/, '$1o') : t; };
const servidor = async (metodo, ruta, cuerpo, despues) => {
  if (API.ocupado) { toast('Espera un momento', 'Todavía estamos guardando lo anterior.', 'info'); return null; }
  if (RO) { toast('Solo puedes mirar', 'Tu acceso es de lectura.', 'info'); return null; }
  API.ocupado = true; NET.pend++; status(); bloquear(true);
  let r = null; const h0 = location.hash;
  try { r = await DB.api(metodo, ruta, cuerpo, cabeceras()); }
  catch (e) { if (e && e.code === 'sesion_vencida') { /* la pantalla de entrar ya lo dice */ } else toast(e && e.code === 'sin_conexion' ? 'La demo no respondió' : 'No se pudo completar', errorTxt(e), 'critical'); }
  API.ocupado = false; NET.pend--; bloquear(false); status();
  if (r) { if (Array.isArray(r.toast) && r.toast[0]) toast(r.toast[0], r.toast[1] || '', r.toast[2] || 'success'); if (despues) { try { despues(r); } catch (e) { console.error(e); } } save(); }
  /* Ronda 8: un formulario enviado con Enter deja el foco en su campo y ocupado() no dejaba redibujar (el valor guardado,
     «Se ofrece», el error que se fue): tras un envío exitoso se redibuja igual y el foco vuelve al mismo campo. */
  const a = document.activeElement, enForm = r && !document.getElementById('dlg').open && a && a.closest && a.closest('#app form');
  if (enForm) { const id = a.id; NET.dirty = false; draw(); const x = id && document.getElementById(id); if (x && x !== document.activeElement && location.hash === h0) x.focus({preventScroll: true}); }
  else if (!ocupado()) draw(); else NET.dirty = true;
  return r; };
const enc = encodeURIComponent;
window.ACUOTAS = {servidor, estado: () => S, hoy: () => hoy, draw: () => draw()}; /* para pruebas y consola */

/* Los datos de negocio ya no se escriben desde el navegador: el servidor es la autoridad. */
const sync = () => {};

const ocupado = () => { const a = document.activeElement; return document.getElementById('dlg').open || (a && a.closest && a.closest('#app') && a.matches('input:not([type=checkbox]):not([type=radio]),textarea,select')); };
const redraw = () => { if (ocupado()) { NET.dirty = true; return; } NET.dirty = false; draw(); };
document.addEventListener('focusout', () => setTimeout(() => { if (NET.dirty && !ocupado()) redraw(); }, 50));
document.getElementById('dlg').addEventListener('close', () => setTimeout(() => { if (NET.dirty) redraw(); }, 50));

const escuchar = () => {
  Object.keys(COL).forEach(c => DB.collection(c).onSnapshot(snap => {
    const k = COL[c], antes = canon(S[k]);
    S[k] = snap.docs.map(x => { const v = clone(x.data()); srv[c + '/' + x.id] = clone(v); last[c + '/' + x.id] = canon(v); return v; });
    const first = !NET.listo[c]; NET.listo[c] = true;
    if (first || canon(S[k]) !== antes) { if (PROD && typeof olvidarLecturas === 'function') olvidarLecturas(); status(); if (listo()) redraw(); }
  }, e => { NET.err = e.code; status(); }));
  DB.doc('estado/general').onSnapshot(s => { if (s.exists) { const v = clone(s.data()); srv['estado/general'] = clone(v); S.facturas = v.facturas || {}; S.tarea = v.tarea || {}; S.config = v.config || {}; if (v.hoy) setHoy(v.hoy); last['estado/general'] = canon(estadoDoc()); if (PROD && typeof olvidarLecturas === 'function') olvidarLecturas(); }
    const first = !NET.listo.estado; NET.listo.estado = true; status(); if (listo()) redraw(); }, e => { NET.err = e.code; status(); });
};

const arrancar = async () => { if (PROD) return arrancarProd();  /* 78-prod.js */
  const t = setTimeout(() => { NET.lento = true; status(); if (!listo()) draw(); }, 10000);
  if (typeof claude === 'undefined' || !claude.use) { clearTimeout(t); NET.st = 'sin-db'; draw(); return; }
  DB = await claude.use('db');
  if (!DB) { clearTimeout(t); NET.st = 'sin-db'; status(); draw(); return; }
  try { const U = await claude.use('user'); if (U) { const w = await U.can('data.write'); if (w === false) RO = true; EDIT = !!(await U.canEdit()); } } catch (e) {}
  NET.st = 'ok'; if (DB.alCambiarConexion) DB.alCambiarConexion(() => { status(); if (!listo()) draw(); }); escuchar();
  const check = setInterval(() => { if (listo()) { clearTimeout(t); clearInterval(check); } }, 300); };


/* Reiniciar: el servidor vuelve a la semilla (POST /v1/demo/reinicio). Lo de este equipo (filtros, sesión) también se borra. */
const reiniciar = () => servidor('POST', '/v1/demo/reinicio', {}, r => { Object.assign(S, UI0()); API.comprador = null; if (!r.toast) toast('Demo reiniciada', 'Volvieron los datos iniciales en este navegador.'); go('c-tienda'); });


/* En producción el servidor ya manda solo los planes del comprador (GET /v1/mis/estado). */
const mios = () => PROD ? (S.me ? S.plans : []) : S.me ? S.plans.filter(p => (p.mail && p.mail === S.me.mail) || (p.cel && p.cel === S.me.cel)) : [];
const comercio = () => S.merchants.find(m => m.name === S.f.com) || S.merchants.find(m => m.st === 'activo') || S.merchants[0];
const tienda = () => { const m = comercio(); return m ? S.plans.filter(p => p.merchant === m.name) : []; };
const plan = id => S.plans.find(p => p.id === id);
const prodsDe = name => S.productos.filter(x => x.merchant === name);

const escSP = t => esc(String(t == null ? '' : t).replace(/\.\s*$/, ''));
/* ---------- Piezas compartidas ---------- */
const toast = (title, text, tone) => { const box = document.getElementById('toasts');
  box.innerHTML = `<div class="ac-toast ac-toast--${tone || 'success'}" role="status"><span class="ac-toast__ic" aria-hidden="true">${ic(tone === 'critical' ? 'alert' : tone === 'info' ? 'info' : 'check', 1)}</span><div class="ac-toast__body"><span class="ac-toast__title">${esc(title)}</span>${esc(text)}</div></div>`;
  clearTimeout(toast.t); toast.t = setTimeout(() => { box.innerHTML = ''; }, String(text || '').length > 90 ? 9000 : 5000); };
/* Un solo toast con lo que dijo el servidor (toast y aviso, p. ej. el recorte de cuotas de un evento) y lo que agrega la
   interfaz, sin repetir: el aviso del servidor nunca queda tapado por el de la pantalla. */
const toastJunto = (r, title, text, tone) => { const t = (r && Array.isArray(r.toast)) ? r.toast : [], xs = [];
  [t[1], r && r.aviso].forEach(x => { x = String(x || '').trim(); if (x && !xs.some(y => y.indexOf(x) >= 0 || x.indexOf(y) >= 0)) xs.push(x); });
  if (text && !/cuando aCuotas active/i.test(xs.join(' '))) xs.push(String(text));
  /* Ronda 6: un título genérico del servidor («Producto creado») no pisa el de la pantalla, que dice el tipo («Suscripción creada»). */
  const gen = /^(Producto creado|Evento creado|Cambios guardados|Guardado|Listo|Creado)$/i.test(String(t[0] || '').trim());
  toast((gen && title) || t[0] || title, xs.join(' '), (r && r.aviso) ? 'info' : tone || t[2] || 'success'); };
const ask = o => { const dl = document.getElementById('dlg');
  /* Al cerrar, el foco vuelve al botón que abrió el diálogo (la pantalla se redibuja y el original ya no existe). */
  const ae = document.activeElement, sel = ae && ae.dataset && ae.dataset.act ? '#app [data-act="' + CSS.escape(ae.dataset.act) + '"]' + (ae.dataset.id ? '[data-id="' + CSS.escape(ae.dataset.id) + '"]' : '') : null;
  if (sel) dl.addEventListener('close', () => setTimeout(() => { const a = document.activeElement; if (!a || a === document.body) { const b = document.querySelector(sel); if (b) b.focus(); } }, 120), {once: true});
  dl.innerHTML = `<form method="dialog" novalidate><h2 class="ac-dialog__title">${o.title}</h2><div class="ac-stack">${o.body || ''}${o.motivo ? `<div class="ac-field"><label class="ac-label" for="dlg-m">Motivo</label><textarea class="ac-textarea" id="dlg-m" required></textarea><span class="ac-help">Es obligatorio y queda en el historial del plan.</span></div>` : ''}</div><div class="ac-alert ac-alert--critical" id="dlg-err" role="alert" hidden>${ic('alert')}<div class="ac-alert__body"><span></span></div></div><div class="ac-dialog__actions"><button class="ac-btn ac-btn--ghost ac-btn--plain" value="no" formnovalidate>Volver</button><button class="ac-btn ${o.danger ? 'ac-btn--danger' : 'ac-btn--primary'}" value="ok">${o.ok}</button></div></form>`;
  /* check(x) devuelve '' o el mensaje (o [id del campo, mensaje]: se marca el campo y el mensaje va debajo de él). Con «mantener», run devuelve
     una promesa ({e} si falló): el diálogo sigue abierto, con lo escrito y el error en línea. Al corregir, el error viejo se va. */
  const leer = () => { const x = {}; dl.querySelectorAll('[data-k]').forEach(i => { if (!i.closest('[hidden]')) x[i.dataset.k] = i.type === 'checkbox' ? (i.checked ? '1' : '') : i.value.trim(); }); return x; };
  /* er: '' | 'mensaje' | [id, mensaje] | [[id, mensaje], …] (todos los errores a la vez; el foco va al primero). */
  const mostrar = er => { const b = dl.querySelector('#dlg-err'), xs = Array.isArray(er) ? (Array.isArray(er[0]) ? er : [er]) : [['', er]];
    dl.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid')); dl.querySelectorAll('.p-dlg-e').forEach(s => s.remove());
    let primero = null, general = '', uno = '';
    xs.forEach(([id, txt]) => { const i = id && dl.querySelector('#' + CSS.escape(id)); if (!txt) return; uno = uno || txt; if (!i) { general = general || txt; return; } primero = primero || i; i.setAttribute('aria-invalid', 'true');
      const pv = document.getElementById(id + '-prev'); if (pv && pv.textContent.includes(txt)) { i.setAttribute('aria-describedby', pv.id); return; }  /* el monto ya muestra su error en vivo */
      const s = document.createElement('span'); s.className = 'ac-error p-dlg-e'; s.id = id + '-dlg-e'; s.textContent = txt; (i.closest('.ac-field') || i.parentNode).appendChild(s); i.setAttribute('aria-describedby', s.id); });
    b.hidden = !general; b.querySelector('span').textContent = general || uno; return primero; };
  const revisar = x => { const m = dl.querySelector('#dlg-m'), rf = dl.querySelector('input[data-k=referencia]');
    /* Ronda 8: toda referencia (confirmación, registro tarde y devolución de Yappy, cierre de reembolso) va sin < ni >, como pide el servidor. */
    if (rf && /[<>]/.test(rf.value)) return [rf.id, 'Escribe la referencia sin los signos < ni >.'];
    return (o.check ? o.check(x) : '') || (m && !m.value.trim() ? ['dlg-m', 'Escribe el motivo: queda en el historial.'] : ''); };
  dl.oninput = dl.onchange = () => { if (!dl.querySelector('#dlg-err').hidden || dl.querySelector('.p-dlg-e')) mostrar(revisar(leer())); };
  dl.querySelector('form').onsubmit = async e => { if (!e.submitter || e.submitter.value !== 'ok') return; e.preventDefault(); const m = dl.querySelector('#dlg-m'), x = leer();
    const err = revisar(x); if (err) { const i = mostrar(err); if (i) i.focus(); return; }
    if (o.mantener) { mostrar(''); const r = await o.run(m ? m.value.trim() : '', x); if (r && r.e) { const i = mostrar(r.campo ? [r.campo, errorTxt(r.e)] : errorTxt(r.e)); if (i) i.focus(); return; } if (dl.open) { DLG.propio = true; dl.close(); } await dlgSalir(); save(); sync(); draw(); return; }
    /* La acción corre después de quitar la entrada del diálogo del historial: si navega, Atrás no la deshace. */
    DLG.propio = true; dl.close(); await dlgSalir(); o.run(m ? m.value.trim() : '', x); save(); sync(); draw(); };
  if (o.alAbrir) setTimeout(() => o.alAbrir(dl), 0);
  dlgHistoria(dl); dl.showModal(); };
/* Diálogos y Atrás (vale para las cuatro apps): al abrir uno se agrega una entrada al historial con la misma dirección.
   Atrás (o el gesto del teléfono) solo cierra el diálogo, sin ejecutar su acción, y la pantalla no cambia. Si la ruta
   cambia por otra vía con el diálogo abierto, también se cierra sin ejecutar nada. Al cerrarlo con sus botones, se
   quita esa entrada para que Atrás no quede «vacío». */
const DLG = {propio: false, listo: false};
const dlgCerrarSinAccion = () => { const dl = document.getElementById('dlg'); if (dl && dl.open) { DLG.propio = true; dl.close('no'); } };
/* Quita la entrada del diálogo (si la dirección actual es esa) y espera a que el navegador vuelva. */
const dlgSalir = () => new Promise(res => { if (!(history.state && history.state.dlg)) { res(); return; }
  let hecho = false; const fin = () => { if (hecho) return; hecho = true; window.removeEventListener('popstate', fin); if (!API.ocupado) bloquear(false); res(); };
  bloquear(true); window.addEventListener('popstate', fin); setTimeout(fin, 600); history.back(); });
const dlgHistoria = dl => { if (!DLG.listo) { DLG.listo = true;
    window.addEventListener('popstate', dlgCerrarSinAccion); window.addEventListener('hashchange', dlgCerrarSinAccion);
    /* «Volver», Escape o clic fuera: se quita la entrada del diálogo. Atrás y la acción ya la manejan (propio). */
    dl.addEventListener('close', () => { if (DLG.propio) { DLG.propio = false; return; } setTimeout(() => { if (!dl.open) dlgSalir(); }, 0); }); }
  if (!(history.state && history.state.dlg)) { try { history.pushState(Object.assign({}, history.state, {dlg: 1}), '', location.href); } catch (e) {} } };
/* Como servidor(), pero el error vuelve en {e} (sin toast) para pintarlo dentro del diálogo, que sigue abierto. */
const servidorDlg = async (metodo, ruta, cuerpo, despues) => { if (API.ocupado) return {e: {mensaje: 'Todavía estamos guardando lo anterior. Espera un momento.'}};
  API.ocupado = true; NET.pend++; status(); bloquear(true); let r = null, err = null;
  try { r = await DB.api(metodo, ruta, cuerpo, cabeceras()); } catch (e) { err = e; }
  API.ocupado = false; NET.pend--; bloquear(false); status();
  if (err) return {e: err};
  if (Array.isArray(r.toast) && r.toast[0]) toast(r.toast[0], r.toast[1] || '', r.toast[2] || 'success'); if (despues) { try { despues(r); } catch (e) { console.error(e); } } save(); return r || {}; };
const kv = rows => `<ul class="ac-paylist">${rows.filter(Boolean).map(r => `<li><span><b>${r[0]}</b>${r[2] ? `<span class="ac-help">${r[2]}</span>` : ''}</span><strong class="u-val">${r[1]}</strong></li>`).join('')}</ul>`;
const card = (title, inner, side) => `<div class="ac-card ac-stack"><div class="ac-card__head"><h2>${title}</h2>${side || ''}</div>${inner}</div>`;
const tabla = (heads, rows, vacio) => rows.length ? `<div class="ac-tablescroll"${rows.some(r => r.some(c => /<(a|button|input|select)\b/.test(String(c)))) ? '' : ' tabindex="0"'}><table class="ac-table"><thead><tr>${heads.map(h => `<th scope="col"${h[1] ? ' class="ac-r"' : ''}>${h[0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${heads[i][1] ? ' class="ac-r"' : ''}${heads[i][0] ? ` data-label="${String(heads[i][0]).replace(/<[^>]+>/g, '').replace(/"/g, '')}"` : ''}${c === '' || c == null ? ' data-vacio' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<div class="ac-empty"><div><h3 class="ac-empty__title">${vacio || 'Todavía no hay nada aquí'}</h3></div></div>`;
const seg = (key, opts, label) => `<div class="ac-seg" role="group" aria-label="${label}">${opts.map(o => `<button type="button" data-f="${key}" data-v="${o[0]}" aria-pressed="${S.f[key] === o[0]}">${o[1]}</button>`).join('')}</div>`;
const stat = (icon, label, value, note) => `<div class="ac-card"><div class="ac-stat"><div class="ac-stat__label">${ic(icon, 1)}${label}</div><div class="ac-stat__value">${value}</div><span class="ac-stat__note">${note}</span></div></div>`;
const pasarela = txt => `<div class="u-hosted" role="group" aria-label="Datos de la tarjeta">${ic('lock')}<div><b>Campos de la pasarela del comercio</b><p>${txt || 'Aquí se muestran los campos de tarjeta que aloja la pasarela. aCuotas no ve ni guarda el número: solo recibe un identificador de la tarjeta.'}</p><div class="u-hosted__row" aria-hidden="true"><span>Número de tarjeta</span><span>MM/AA</span><span>CVV</span></div></div></div>`;
const tipo = p => `<span class="p-tipo">${ic(KIND[p.kind][1], 1)}${KIND[p.kind][0]}</span>`;
const estado = (p, interno) => { const n = prox(p);
  if (sub(p)) return p.status === 'mora' ? badge('serious', 'alert', 'Cobro fallido · hasta el ' + corto(plazo(p))) : p.status === 'activo' ? badge('next', 'calendar', 'Próximo cobro · ' + corto(p.next)) : badge('neutral', p.status === 'pausado' ? 'pause' : 'x', p.status === 'pausado' ? 'Pausada' : 'Cancelada');
  if (p.choice === 'pendiente') return badge('warning', 'clock', 'Evento pospuesto');
  if (p.status === 'completado') return interno && p.entrega === 'entregado' ? badge('success', 'check', 'Entregado') : badge('success', 'check', 'Plan completo');
  if (p.status === 'caido') return badge('critical', 'x', interno ? 'Caído' : 'Cancelado por cuota sin pagar');
  if (p.status === 'cancelado') return badge('neutral', 'x', 'Cancelado');
  if (p.dispute) return badge('warning', 'pause', 'Cobros en pausa');
  if (p.status === 'mora') return badge('serious', 'alert', 'Cuota fallida · hasta el ' + corto(plazo(p)));
  const k = dias(n.f); return k <= 3 ? badge('warning', 'clock', k <= 0 ? 'Se cobra hoy' : 'Se cobra en ' + k + (k === 1 ? ' día' : ' días')) : badge('next', 'calendar', 'Próxima · ' + corto(n.f)); };
const estS = c => c.st === 'pagada' ? 'paid' : c.st === 'fallida' ? 'late' : 'todo';
const steps = p => { if (sub(p)) return ''; const i = idx(p); return `<div class="ac-steps" role="img" aria-label="${nPag(p)} de ${p.cuotas.length} cuotas pagadas">${p.cuotas.map((c, k) => `<i data-s="${c.st === 'pendiente' && k === i ? 'next' : estS(c)}"></i>`).join('')}</div>`; };
// Una mascotita por cuota: color y cara según el estado. Pagada sonríe, la próxima guiña, la vencida está triste y la última, al completar, se asombra.
const stOf = (p, k) => p.cuotas[k].st === 'pendiente' && k === idx(p) ? 'next' : estS(p.cuotas[k]);
const moodOf = (p, k, s) => s === 'late' ? 'triste' : s === 'next' ? 'guino' : (s === 'paid' && k === p.cuotas.length - 1 && p.cuotas.every(c => c.st === 'pagada')) ? 'asombro' : 'principal';
const mascotita = m => `<svg viewBox="0 0 505.25 879.17" aria-hidden="true" focusable="false"><path transform="translate(505.25 0) rotate(90)" fill-rule="evenodd" d="${MOODS[m]}"/></svg>`;
const MOODS_MAX = 8;
/* Una cuota reducida por un abono se pinta llena en la parte abonada (de izquierda a derecha). */
const ABONO_COLOR = {todo: 'var(--installment-scheduled, var(--ticket-pending, #858BAE))', next: 'var(--installment-next, var(--accent, #FFD400))', late: 'var(--installment-late, var(--serious, #EC835A))'};
let GID = 0;
const moodSvg = (p, k) => { const s = stOf(p, k), c = p.cuotas[k], ab = s !== 'paid' && c.st !== 'anulada' ? r2((c.am || 0) + (c.acg || 0)) : 0, fr = ab ? Math.min(0.9, Math.max(0.1, ab / (ab + mc(p, c)))) : 0, gid = fr ? 'p-ab' + (++GID) : '';
  return `<svg viewBox="0 0 879.17 505.25" data-s="${s}"${fr ? ` data-abono="${Math.round(fr * 100)}"` : ''} aria-hidden="true" focusable="false">${fr ? `<defs><linearGradient id="${gid}"><stop offset="${fr}" class="p-stop-pagado"/><stop offset="${fr}" class="p-stop-${ABONO_COLOR[s] ? s : 'todo'}"/></linearGradient></defs>` : ''}<path fill-rule="evenodd" d="${MOODS[moodOf(p, k, s)]}"${fr ? ` fill="url(#${gid})"` : ''}/></svg>`; };
const moods = p => { if (sub(p)) return ''; const n = p.cuotas.length, cur = idx(p) < 0 ? n - 1 : idx(p);
  const keep = n <= MOODS_MAX ? p.cuotas.map((c, k) => k) : [...new Set([0, cur - 1, cur, cur + 1, n - 1])].filter(k => k >= 0 && k < n).sort((a, b) => a - b);
  let out = '';
  keep.forEach((k, i) => { if (i) { const a = keep[i - 1], hid = k - a - 1, paid = p.cuotas.slice(a, k).every(c => c.st === 'pagada');
      out += `<i class="ac-moods__link${hid ? ' ac-moods__link--more' : ''}"${paid ? ' data-s="paid"' : ''}>${hid ? `<span>+${hid}</span>` : ''}</i>`; }
    out += moodSvg(p, k); });
  return `<div class="ac-moods" role="img" aria-label="${nPag(p)} de ${n} cuotas pagadas">${out}</div>`; };
const timeline = (p, plain) => { const n = p.cuotas.length, done = nPag(p);
  const sum = done > 0 ? `<p class="ac-tl__sum"><strong>${done === n ? 'Plan completo' : done + ' de ' + n}</strong>${done === n || cerrado(p) ? '' : ' · faltan ' + usd(saldo(p))}</p>` : '';
  return sum + `<ol class="ac-tl${plain ? ' ac-tl--plain' : ''}" aria-label="Calendario de cuotas">${p.cuotas.map((c, k) => {
  const s = stOf(p, k), ab = r2((c.am || 0) + (c.acg || 0)), monto = mc(p, c);
  const b = c.st === 'pagada' ? badge('success', 'check', 'Pagada') : c.st === 'fallida' ? badge('serious', 'alert', 'Vencida') : c.st === 'anulada' ? badge('neutral', 'x', 'Anulada') : s === 'next' ? badge('next', 'calendar', dias(c.f) === 0 ? 'Hoy' : 'Próxima') : badge('neutral', 'clock', 'Programada');
  const t = k === n - 1 && n > 1 ? 'Última cuota' + (cerrado(p) || plain ? '' : p.kind === 'evento' ? ' · recibes tu boleto' : p.kind === 'producto' ? ' · recibes tu compra' : '') : 'Cuota ' + (k + 1);
  return `<li class="ac-tl__item" data-s="${s}"><span class="ac-tl__mark" aria-hidden="true">${plain ? '' : mascotita(moodOf(p, k, s))}</span><div><span class="ac-tl__title">${t}</span><span class="ac-tl__sub">${c.st === 'pagada' && (c.pf || c.fp) && (c.pf || c.fp) < c.f ? 'Pagada el ' + largo(c.pf || c.fp) + ' (vencía ' + largo(c.f) + ')' : largo(c.f)}${c.lim ? '<span class="ac-tl__lim">, fecha límite del evento</span>' : ''} · ${usd(monto)}</span>${ab && c.st !== 'anulada' ? `<span class="ac-tl__note">${c.st === 'pagada' ? 'Más ' + usd(ab) + (plain ? ' que abonó el comprador' : ' que abonaste antes') : (plain ? 'El comprador abonó ' : 'Abonaste ') + usd(ab) + ': antes era de ' + usd(r2(monto + ab))}</span>` : ''}${k === n - 1 && p.nota && p.nota !== NOTA[p.kind] && c.st !== 'anulada' ? `<span class="ac-tl__note">${esc(p.nota)}</span>` : ''}</div><div class="ac-tl__side">${b}</div></li>`; }).join('')}</ol>`; };
const politica = (e, arrep, avisos) => `<details class="u-pol"><summary>Política de cancelación y devolución</summary><ul><li>Puedes cancelar tu plan cuando quieras${e ? ' antes del ' + largo(corte(e)) : ' antes de recibir tu compra'}.</li><li>Si cancelas hasta el ${largo(arrep)}, te devolvemos todo lo pagado, con el cargo incluido.</li><li>Si cancelas después, o si una cuota queda sin pagar${e ? ' o el plan no está completo el ' + largo(corte(e)) : ''}, te devolvemos todo lo abonado, menos la parte del cargo por servicio de cuotas que ya se cobró.</li>${e ? '<li>Si el evento se cancela, te devolvemos todo lo pagado, con el cargo incluido. Si se pospone, eliges entre mantener tu plan o la devolución total.</li>' : ''}${avisos ? '<li>' + esc(avisos) + '</li>' : ''}<li>Si una cuota no se puede cobrar, te avisamos ese día y tienes ${GRACIA} días para pagarla con otra tarjeta.</li><li>Las devoluciones van al mismo medio con que pagaste (tu tarjeta o Yappy) y se inician en un máximo de 3 días hábiles.</li></ul>${legalPie()}</details>`;
const reembolsoTxt = r => r.st === 'por_iniciar' ? (r.lim < hoy ? 'Debía iniciarse el ' + largo(r.lim) + '. Ya lo estamos revisando con el comercio' : 'Se inicia a más tardar el ' + largo(r.lim)) : r.st === 'iniciado' ? 'Reembolso en camino a tu ' + r.via : 'Reembolso hecho a tu ' + r.via;
/* Partes del reembolso (refund.partes con su estado, o la devolución prevista antes de iniciarlo): {i, m, yappy, etiqueta, st, ref, ref_cierre, fc}. */
const partesReemb = p => { const r = p.refund || {}, xs = (r.partes && r.partes.length ? r.partes : ((p.devolucion_previa || r.devolucion_previa || {}).partes || []));
  return xs.map((x, i) => { const t = x.tarjeta || {}, yappy = x.medio === 'yappy' || x.via === 'yappy' || /yappy/i.test(t.etiqueta || x.etiqueta || '');
    return {i: x.i != null ? x.i : i, m: x.m, yappy, etiqueta: yappy ? 'Yappy' : t.etiqueta || x.etiqueta || (x.marca ? x.marca + ' terminada en ' + x.ult4 : 'tarjeta'), st: x.st || '', st_txt: x.st_txt || '', ref: x.ref || '', ref_cierre: x.ref_cierre || '', fc: x.fc || '',
      /* Ronda 6: una parte de Yappy sin devolver pasado el plazo del reembolso (refund.lim) está atrasada (el servidor manda «atrasada»). */
      atrasada: x.atrasada != null ? !!x.atrasada : !!(yappy && x.st === 'pendiente' && r.st === 'iniciado' && r.lim && r.lim < hoy), lim: r.lim || ''}; }); };
/* Estado de cada parte en la tabla de reembolsos: «$104.00 · Visa terminada en 4242 · Acreditada». */
const partesEstado = p => { const ps = partesReemb(p).filter(x => x.st); if (!ps.length || (ps.length < 2 && !ps[0].yappy)) return '';
  const ST = {completada: ['success', 'check', 'Acreditada'], iniciada: ['info', 'refresh', 'Iniciada'], pendiente: ['warning', 'clock', 'Por devolver']};
  return `<ul class="p-partes">${ps.map(x => `<li data-parte="${x.i}"${x.atrasada ? ' data-atrasada="1"' : ''}><span>${usd(x.m)} · ${x.yappy ? 'Yappy' : esc(x.etiqueta)}</span> ${x.atrasada ? badge('critical', 'alert', 'Atrasado · debía devolverse hasta el ' + corto(x.lim)) : x.yappy && x.st === 'completada' ? badge('success', 'check', 'Devuelta') : (b => badge(b[0], b[1], x.st_txt || b[2]))(ST[x.st] || ['neutral', 'info', x.st])}${x.ref_cierre ? ` <span class="ac-help ac-num">${esc(x.ref_cierre)}</span>` : ''}</li>`).join('')}</ul>`; };
/* Ronda 7: el estado del reembolso igual para el comercio y operación: «Atrasado» si pasó el plazo de iniciarlo o de cerrar una parte. */
const rEstado = p => { const r = p.refund; return r.st === 'iniciado' && partesReemb(p).some(x => x.atrasada) ? badge('critical', 'alert', 'Atrasado') : r.st === 'por_iniciar' && r.lim < hoy ? badge('critical', 'alert', 'Atrasado · debía iniciarse el ' + corto(r.lim)) : rBadge(r); };
const rBadge = r => r.st === 'por_iniciar' ? badge(r.lim < hoy ? 'critical' : 'warning', 'clock', 'Por iniciar · hasta el ' + corto(r.lim)) : r.st === 'iniciado' ? badge('info', 'refresh', 'Iniciado') : badge('success', 'check', 'Completado');

/* ---------- Consumidor ---------- */
const V = {};
const header = cur => PROD ? cabezaC(cur) : `<header class="ac-header"><a class="ac-header__brand" href="#c-planes"><img src="${IMG.logoAzul}" alt="aCuotas"></a>
 <nav aria-label="Principal"><ul class="ac-header__nav" id="menu-c"><li><a href="#c-planes"${cur === 'planes' ? ' aria-current="page"' : ''}>Mis planes</a></li><li><a href="#c-tienda"${cur === 'tienda' ? ' aria-current="page"' : ''}>Comprar en la tienda</a></li>${S.me ? `<li><a href="#c-entrar" data-act="salir">Salir</a></li>` : `<li><a href="#c-entrar"${cur === 'entrar' ? ' aria-current="page"' : ''}>Entrar</a></li>`}</ul></nav>
 ${S.me ? `<div class="ac-header__user"><span>${esc(S.me.name)}</span><span class="ac-avatar" aria-hidden="true">${esc(iniciales(S.me.name))}</span></div>` : ''}<button class="ac-header__menu" type="button" aria-expanded="false" aria-controls="menu-c" aria-label="Menú">${ic('menu')}</button></header>`;
/* «Volver a la tienda»: en la demo, a la tienda de prueba; en producción, a la tienda del comercio si mandó url_regreso (78-prod.js). */
const volverTienda = cls => !PROD ? `<a class="${cls}" href="#c-tienda">Volver a la tienda</a>` : (u => u ? `<a class="${cls}" href="${esc(u)}">Volver a ${esc(S.order ? S.order.merchant : 'la tienda')}</a>` : '')(regresoUrl('cancelado'));
const iniciales = n => String(n || '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'TÚ';
const vencido = l => l.st === 'vencido' || (l.st === 'abierto' && add(l.created, 7) < hoy);
const estLink = l => l.st === 'pagado' ? 'pagado' : l.st === 'anulado' ? 'anulado' : vencido(l) ? 'vencido' : 'abierto';
const orderLink = l => { const o = orderDe({id: null, kind: l.kind, title: l.title, price: l.price, maxN: l.maxN, qty: 1, ev: l.ev, merchant: l.merchant, meta: {producto: 'Entrega acordada con ' + l.merchant, servicio: 'Servicio de ' + l.merchant, suscripcion: ''}[l.kind] || ''}); o.link = l.id; return o; };
const orderDe = pr => { const e = pr.ev ? S.events.find(x => x.id === pr.ev) : null;
  return {pid: pr.id, kind: pr.kind, title: pr.title, price: pr.price, maxN: pr.maxN, qty: pr.qty || 1, ev: pr.ev || null, merchant: pr.merchant, link: null,
    meta: e ? (pr.qty || 1) + ((pr.qty || 1) === 1 ? ' boleto · ' : ' boletos · ') + medio(e.date) : pr.kind === 'suscripcion' ? (pr.meta ? pr.meta + ' · ' : '') + 'Se cobra cada mes' : pr.meta || '', nota: pr.nota || NOTA[pr.kind] || ''}; };
const tiendas = () => S.merchants.filter(m => m.st === 'activo' && prodsDe(m.name).some(x => x.activo));
const cargando = () => `<main class="ac-site"><div class="ac-stack" aria-busy="true" aria-label="Cargando"><span class="ac-skel ac-skel--title"></span><span class="ac-skel ac-skel--line"></span><span class="ac-skel ac-skel--line"></span><span class="ac-skel ac-skel--bar"></span></div></main>`;
const volver = `<nav aria-label="Ruta"><a class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" href="#c-planes">${ic('chevron-left', 1)}Mis planes</a></nav>`;

/* ---------- Condiciones públicas: pagos de prueba, soporte y términos ----------
   En producción vienen de GET /v1/publico/condiciones: el checkout las trae con la orden (api-prod.js) y Mis planes
   las pide con usar() (78-prod.js). La demo no las pide y conserva sus textos. */
const condDe = m => { if (!PROD) return null;
  if (APP.app === 'pagar') { const ck = DB && DB.checkout ? DB.checkout() : null; return (ck && ck.cond) || null; }
  return typeof usar === 'function' ? usar('/v1/publico/condiciones' + (m ? '?comercio=' + enc(m) : ''), 600000).data : null; };
/* «prueba» mientras no se sepa: hoy todo comercio cobra con el riel simulado. «real»: la pasarela todavía no está conectada. */
const pagosDe = m => { const c = condDe(m); return c && c.pagos && c.pagos.modo === 'real' ? 'real' : 'prueba'; };
const cintaPrueba = () => { if (!PROD) return '';
  const ms = APP.app === 'pagar' ? [''] : [''].concat([...new Set(S.plans.map(p => p.merchant))]);
  const si = ms.some(m => { const c = condDe(m); return c && (!c.pagos || c.pagos.modo === 'prueba'); });
  return si ? `<div class="p-cinta" role="note">${ic('info', 1)}<span><b>Pagos de prueba:</b> no se mueve dinero real.</span></div>` : ''; };
const waLink = n => { let x = String(n || '').replace(/\D/g, ''); if (x.length === 8) x = '507' + x; return x.length >= 8 ? 'https://wa.me/' + x : ''; };
const soporteLinks = m => { const c = condDe(m) || condDe(''), s = c && c.soporte; if (!s) return ''; const xs = [];
  if (s.correo) xs.push(`<a href="mailto:${esc(s.correo)}">${esc(s.correo)}</a>`);
  if (s.whatsapp && waLink(s.whatsapp)) xs.push(`<a href="${waLink(s.whatsapp)}" target="_blank" rel="noopener">WhatsApp ${esc(s.whatsapp)}</a>`);
  return xs.join(' o '); };
/* Sin contacto de soporte configurado (soporte null o vacío), en producción no se muestra la frase: nada de «Escríbele a soporte» sin a dónde. */
const soporteTxt = (m, pre) => { const l = soporteLinks(m); if (PROD && !l) return '';
  return `<p class="ac-help ac-help--center p-soporte">${pre || '¿Tienes un reclamo o una duda?'} Escríbele a soporte de aCuotas${l ? ': ' + l : ''}. Esto no limita tu derecho a acudir a la ACODECO.</p>`; };
/* Términos: texto y versión que fija operación (nada «de ejemplo» en producción). */
const terminosDe = (m, susc) => { const c = condDe(m); if (!c) return null; const t = (susc && c.terminos_suscripcion && c.terminos_suscripcion.texto) ? c.terminos_suscripcion : c.terminos; return t && t.texto ? t : null; };
const legalHtml = (m, susc, titulo) => { const t = terminosDe(m, susc); if (!t) return '';
  return `<details class="u-pol p-legal"><summary>${titulo}</summary><div class="p-legal__txt">${esc(t.texto).replace(/\n/g, '<br>')}</div>${t.version ? `<p class="ac-help">Versión ${esc(String(t.version))}.</p>` : ''}</details>`; };
const legalPie = () => PROD ? '' : '<p class="ac-help">Texto de ejemplo, versión 1. La redacción final se define con opinión legal.</p>';

/* ---------- Tarjeta de prueba (producción, pagos de prueba) ----------
   Campos que se escriben de verdad: número con formato y Luhn, MM/AA, CVV y nombre. El servidor vuelve a validar,
   aprueba o rechaza según la tarjeta de prueba y guarda solo marca, últimos 4 y un token. Nada se guarda en el equipo. */
const TJ = {};
const tj = k => TJ[k] || (TJ[k] = {num: '', exp: '', cvv: '', nom: '', er: {}, srv: ''});
const luhn = n => { let s = 0; for (let i = 0; i < n.length; i++) { let x = +n[n.length - 1 - i]; if (i % 2) { x *= 2; if (x > 9) x -= 9; } s += x; } return s % 10 === 0; };
const fmtNum = v => String(v).replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');
const fmtExp = v => { const x = String(v).replace(/\D/g, '').slice(0, 4); return x.length > 2 ? x.slice(0, 2) + '/' + x.slice(2) : x; };
const errTarjeta = k => { const t = tj(k), n = t.num.replace(/\D/g, ''), er = {}, m = t.exp.match(/^(\d{2})\/(\d{2})$/);
  if (!n) er.num = 'Escribe el número de la tarjeta.'; else if (n.length < 13 || !luhn(n)) er.num = 'Revisa el número: no es una tarjeta válida.';
  if (!m) er.exp = 'Escribe el vencimiento como MM/AA, por ejemplo 08/29.'; else if (+m[1] < 1 || +m[1] > 12) er.exp = 'El mes va del 01 al 12.'; else if ('20' + m[2] + '-' + m[1] < hoy.slice(0, 7)) er.exp = 'Esta tarjeta ya venció.';
  else if (t.hasta && '20' + m[2] + '-' + m[1] < t.hasta.slice(0, 7)) er.exp = 'Esta tarjeta vence en ' + m[1] + '/' + m[2] + ', antes de tu última cuota, que se cobra el ' + largo(t.hasta) + '. Usa una tarjeta que venza después.';
  if (!/^\d{3,4}$/.test(t.cvv)) er.cvv = 'El CVV tiene 3 o 4 dígitos.';
  if (t.nom.trim().length < 3) er.nom = 'Escribe el nombre como aparece en la tarjeta.';
  t.er = er; return er; };
const datosTarjeta = k => { const t = tj(k), m = t.exp.split('/'); return {numero: t.num.replace(/\D/g, ''), mm: m[0], aa: m[1], cvv: t.cvv, nombre: t.nom.trim()}; };
const enfocarTarjeta = k => setTimeout(() => { const t = tj(k), c = ['num', 'exp', 'cvv', 'nom'].find(x => t.er[x]); const el = (c ? document.getElementById(k + '-' + c) : document.getElementById(k + '-srv')) || document.getElementById(k + '-num');
  if (el) { el.focus(); el.scrollIntoView({block: 'center'}); } }, 0);
/* hasta: fecha de la última cuota que se cobra a esta tarjeta (la tarjeta tiene que vencer ese mes o después). */
const tarjetaForm = (k, m, txt, hasta) => { if (!PROD) return pasarela(txt); tj(k).hasta = hasta || '';
  if (pagosDe(m) === 'real') return `<div class="ac-alert ac-alert--warning" role="status">${ic('alert')}<div class="ac-alert__body"><span class="ac-alert__title">Pago con tarjeta todavía no disponible</span>La pasarela de este comercio aún no está conectada. No se cobra nada. Vuelve a intentarlo más tarde.</div></div>`;
  const t = tj(k), er = t.er || {};
  const f = (c, lab, attrs, cls) => `<div class="ac-field${cls ? ' ' + cls : ''}"><label class="ac-label" for="${k}-${c}">${lab}</label><input class="ac-input${c === 'nom' ? '' : ' ac-num'}" id="${k}-${c}" data-tj="${k}" data-tjc="${c}" value="${esc(t[c])}"${attrs}${er[c] ? ` aria-invalid="true" aria-describedby="${k}-${c}-e"` : ''}><span class="ac-error" id="${k}-${c}-e"${er[c] ? '' : ' hidden'}>${ic('alert', 1)}<span>${esc(er[c] || '')}</span></span></div>`;
  return `<fieldset class="p-set p-tarjeta" id="${k}-tarjeta"><legend class="ac-label">Tu tarjeta</legend>
   ${t.srv ? `<div class="ac-alert ac-alert--critical" role="alert" id="${k}-srv" tabindex="-1">${ic('alert')}<div class="ac-alert__body"><span class="ac-alert__title">${t.banco === false ? 'No se pudo usar esta tarjeta' : 'Tu banco no aprobó la tarjeta'}</span>${esc(t.srv)}${/cobr[óo] nada|no se cambi/i.test(t.srv) ? '' : ' No se cobró nada.'}${t.banco === false ? '' : ' Prueba con otra tarjeta.'}</div></div>` : ''}
   ${f('num', 'Número de la tarjeta', ' inputmode="numeric" autocomplete="cc-number" maxlength="23" placeholder="0000 0000 0000 0000"')}
   <div class="p-tarjeta__fila">${f('exp', 'Vence (MM/AA)', ' inputmode="numeric" autocomplete="cc-exp" maxlength="5" placeholder="MM/AA"')}${f('cvv', 'CVV', ' inputmode="numeric" autocomplete="cc-csc" maxlength="4" placeholder="123"')}</div>
   ${f('nom', 'Nombre en la tarjeta', ' autocomplete="cc-name" maxlength="60" autocapitalize="characters"')}
   ${hasta ? `<p class="ac-help">Tiene que vencer después de tu última cuota, que se cobra el ${largo(hasta)}.</p>` : ''}
   <p class="ac-help p-prueba">Tarjetas de prueba: <span class="ac-num">4242 4242 4242 4242</span> se aprueba; <span class="ac-num">4000 0000 0000 0002</span> se rechaza por fondos y <span class="ac-num">4000 0000 0000 0069</span>, por tarjeta vencida. Usa una fecha que venza después de ${hasta ? 'tu última cuota' : 'tu próximo cobro'} y cualquier CVV.</p></fieldset>`; };
document.addEventListener('input', e => { const i = e.target, k = i.dataset && i.dataset.tj; if (!k) return; const t = tj(k), c = i.dataset.tjc;
  let v = i.value; if (c === 'num') v = fmtNum(v); else if (c === 'exp') v = fmtExp(v); else if (c === 'cvv') v = v.replace(/\D/g, '').slice(0, 4);
  if (v !== i.value) { const fin = i.selectionStart >= i.value.length - 1; i.value = v; if (fin) i.setSelectionRange(v.length, v.length); }
  t[c] = v; if (t.er && t.er[c]) { delete t.er[c]; i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); const s = document.getElementById(i.id + '-e'); if (s) s.hidden = true; } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.tj) e.preventDefault(); });
/* Error del servidor con la tarjeta: si dice el campo (detalle.campo), va junto a ese campo; si no (rechazo del banco), arriba de la tarjeta. */
const CAMPO_TJ = {numero: 'num', mm: 'exp', aa: 'exp', cvv: 'cvv', nombre: 'nom'};
const errTarjetaSrv = (k, e) => { const t = tj(k), d = (e && e.detalle) || {}, c = CAMPO_TJ[d.campo || (e && e.campo)];
  if (c && e.http === 422) { t.er = Object.assign({}, t.er, {[c]: errorTxt(e)}); t.srv = ''; } else { t.srv = errorTxt(e); t.banco = !e.http || e.http === 402; } };
/* Cambiar tarjeta en Mis planes (producción): el servidor valida, guarda solo marca, últimos 4 y token; en mora, además cobra. */
const cambiarTarjetaProd = async p => { const t = tj('ct'); t.srv = ''; if (pagosDe(p.merchant) === 'real') return;
  if (Object.keys(errTarjeta('ct')).length) { draw(); enfocarTarjeta('ct'); return; }
  const r = await llamar('POST', '/v1/mis/planes/' + enc(p.id) + '/medio-de-pago', {tarjeta: datosTarjeta('ct')});
  if (r.e) { errTarjetaSrv('ct', r.e); draw(); enfocarTarjeta('ct'); return; }
  delete TJ.ct; const ts = Array.isArray(r.j.toast) ? r.j.toast : ['Tarjeta guardada', 'Los próximos cobros van a tu tarjeta nueva.']; toast(ts[0], ts[1] || '', ts[2] || 'success');
  location.replace('#c-plan'); };
/* Ronda 7: las opciones de cuotas con sus montos. En producción, SIEMPRE las del servidor (GET /v1/ordenes/{id}/opciones,
   que api-prod.js trae para el día 15 y el 30): fechas, precio y cargo de cada cuota; aquí no se reparte nada. null = no llegaron.
   En la demo, las mismas reglas que el servidor: el total en centavos (reparteTotal, 10-core.js). */
const opcionesCk = (o, day) => { if (PROD) { const ck = DB && DB.checkout ? DB.checkout() : null, xs = ck && ck.opciones && ck.opciones[day];
    return Array.isArray(xs) ? xs.filter(x => x && Array.isArray(x.cuotas) && x.cuotas.length === x.n).map(x => Object.assign({}, x, {cuotas: x.cuotas.map(c => Object.assign({}, c, {monto: c.monto != null ? c.monto : r2(c.m + c.cg)}))})) : null; }
  const cargo = r2(o.price * tasa(o.merchant, 'cargo'));
  return opciones(o, day).map(x => { const [ms, cgs] = reparteTotal(o.price, cargo, x.n); return {n: x.n, f: x.f, cargo, total: r2(o.price + cargo), cuotas: x.f.map((f, i) => ({f, m: ms[i], cg: cgs[i], monto: r2(ms[i] + cgs[i])}))}; }); };
/* «4 cuotas de $325.13» o, si la última lleva los centavos, «3 cuotas: 2 de $175.17 y 1 de $175.18» (montos de la opción). */
const etiquetaCuotas = op => { const n = op.n, a = op.cuotas[0].monto, b = op.cuotas[n - 1].monto;
  return a === b ? n + ' cuotas de ' + usd(a) : n + ' cuotas: ' + (n - 1) + ' de ' + usd(a) + ' y 1 de ' + usd(b); };

V['c-tienda'] = () => { const ts = tiendas(), m = ts.find(x => x.name === S.f.tienda) || ts[0];
  if (!m) return header('tienda') + `<main class="ac-site"><div class="ac-empty">${mascot('sonrisa')}<div><h1 class="ac-empty__title">Todavía no hay tiendas vendiendo a cuotas</h1><p>Cuando un comercio publique un producto, aparece aquí.</p></div></div></main>`;
  const cat = prodsDe(m.name).filter(x => x.activo), o = S.order && S.order.merchant === m.name && !S.order.link && cat.some(c => c.id === S.order.pid) ? S.order : orderDe(cat[0]), s = sub(o);
  return `<div class="p-store"><div class="p-store__bar"><b>${esc(m.name)}</b><span>${esc(m.giro || '')} · Esta página es del comercio, no de aCuotas.</span><label class="p-store__pick"><span>Ver otra tienda</span><select id="t-sel">${ts.map(x => `<option value="${esc(x.name)}"${x.name === m.name ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label></div>
 <div class="p-store__in"><div class="p-store__prod"><p class="p-store__cap">Elige qué comprar.</p><div class="p-cat" role="group" aria-label="Catálogo">${cat.map(c => `<button type="button" class="p-item" data-act="elegir" data-k="${esc(c.id)}" aria-pressed="${o.pid === c.id}"><span class="p-item__pic" aria-hidden="true">${ic(KIND[c.kind][1])}</span><span class="p-item__k">${KIND[c.kind][0]}</span><span class="p-item__n">${esc(c.title)}</span><span class="p-item__p">${usd(c.price)}${sub(c) ? ' al mes' : ''}</span></button>`).join('')}</div>
   <p class="ac-paymsg">Págalo a cuotas con <span class="ac-paymsg__brand"><img src="${IMG.sonrisaAzul}" alt="">aCuotas</span></p></div>
  <div class="p-shop" aria-label="Pago"><h2>PAGO</h2><div class="ln"><span>${KIND[o.kind][0]}</span><span>${esc(o.title)}</span></div><div class="ln"><span><b>${s ? 'Cada mes' : 'Total'}</b></span><span><b>${usd(o.price)}</b></span></div>
   <button class="card" type="button" disabled>TARJETA</button><a class="ac-paybtn" href="#c-confirmar" data-act="pagalo" data-k="${esc(o.pid)}" aria-label="Págalo a cuotas con aCuotas"><span>Págalo</span><img src="${IMG.logoAmarillo}" alt=""></a><button class="alt" type="button" disabled>TRANSFERENCIA</button></div></div></div>`; };

/* Orden del checkout: tus datos → tarjeta → cuotas y día → resumen con el calendario y el total → autorización y
   política junto al botón. A menos de 960 px va en una columna y una barra fija dice «Hoy pagas · Total». */
V['c-confirmar'] = () => { if (!S.order) return V['c-tienda'](); const o = S.order, f = S.draft, s = sub(o), e = o.ev ? S.events.find(x => x.id === o.ev) : null, ops = s ? [] : opcionesCk(o, f.day);
  if (!s && !ops) return header('') + `<main class="ac-site"><div class="ac-empty" id="ck-sin-opciones">${mascot('sonrisa')}<div><h1 class="ac-empty__title">No pudimos cargar tus cuotas</h1><p>Las cuotas y sus montos vienen de aCuotas. Revisa tu conexión e inténtalo otra vez. No se cobró nada.</p></div><button class="ac-btn ac-btn--primary" type="button" data-act="ck-reintentar">Intentar otra vez</button></div></main>`;
  if (!s && !ops.length) return header('') + `<main class="ac-site"><div class="ac-empty">${mascot('sonrisa')}<div><h1 class="ac-empty__title">Este evento ya no se puede pagar a cuotas</h1><p>La última cuota tiene que quedar pagada el ${largo(limite(e))} y ya no caben dos cuotas antes de esa fecha. Puedes comprarlo de contado en la tienda.</p></div>${volverTienda('ac-btn ac-btn--primary')}</div></main>`;
  /* Las cuotas que eligió el comprador (nPref) se conservan al cambiar el día; si con ese día no caben, se dice junto al selector. */
  const quiere = f.nPref || f.n, op = s ? null : ops.find(x => x.n === quiere) || ops[ops.length - 1]; if (op) { f.nPref = quiere; f.n = op.n; }
  const otroDia = f.day === 30 ? 15 : 30, bajo = !!(op && e && f.diaTocado && op.n < quiere && (opcionesCk(o, otroDia) || []).some(x => x.n === quiere));
  const cargo = s ? 0 : op.cargo, arrep = habiles(hoy, 3);
  /* Calendario, «Hoy pagas», el botón y el total: los montos de la opción elegida, tal cual (en producción, del servidor). */
  const p = s ? null : {kind: o.kind, nota: o.nota, cargo, cuotas: op.cuotas.map(c => ({f: c.f, m: c.m, cg: c.cg, st: 'pendiente'}))};
  const pagas = s ? o.price : op.cuotas[0].monto, totalPlan = s ? o.price : (op.total != null ? op.total : r2(o.price + cargo)), real = PROD && pagosDe(o.merchant) === 'real', lista = f.ok && f.pol && !real; f.hoyPagas = pagas;
  /* Evento con fecha límite: si con estas cuotas el 15 y el 30 dan las mismas fechas, el día no cambia nada y se dice.
     Si la última cuota cae en la fecha límite y no en el día elegido, se dice junto al selector y en el calendario. */
  const o15 = !s && e ? (opcionesCk(o, 15) || []).find(x => x.n === op.n) : null, o30 = !s && e ? (opcionesCk(o, 30) || []).find(x => x.n === op.n) : null, diaFijo = !!(o15 && o30 && o15.f.join() === o30.f.join());
  const ultF = s ? '' : op.f[op.f.length - 1], enLimite = !!(e && ultF === limite(e) && d(ultF).getDate() !== f.day);
  if (enLimite) p.cuotas[p.cuotas.length - 1].lim = true;
  const motivo = real ? 'El pago con tarjeta todavía no está disponible para este comercio.' : !f.ok && !f.pol ? 'Marca la autorización y la política para confirmar.' : !f.ok ? 'Marca la autorización de los cobros para confirmar.' : !f.pol ? 'Marca que aceptas la política para confirmar.' : '';
  const cuotasForm = `<form class="ac-card ac-stack" id="f-plan"><div class="ac-card__head"><h2>${s ? 'Tu cobro mensual' : 'Tus cuotas'}</h2></div>${s ? '' : `<fieldset class="p-set"><legend class="ac-label">¿En cuántas cuotas?</legend><div class="p-row">${ops.map(x => `<label class="ac-choice${bajo && x.n === op.n ? ' p-cambio' : ''}"><input type="radio" name="n" value="${x.n}"${x.n === op.n ? ' checked' : ''}${bajo && x.n === op.n ? ' aria-describedby="f-day-aviso"' : ''}><span>${etiquetaCuotas(x)}</span></label>`).join('')}</div>${e ? `<span class="ac-help">La última cuota de este evento se cobra a más tardar el ${largo(limite(e))}. Por eso ves hasta ${ops[ops.length - 1].n} cuotas.</span>` : ''}</fieldset>`}
   <div class="ac-field"><label class="ac-label" for="f-day">Día de cobro</label><div class="ac-select"><select id="f-day" aria-describedby="f-day-h${bajo ? ' f-day-aviso' : ''}"${diaFijo ? ' disabled' : ''}><option value="15"${f.day === 15 ? ' selected' : ''}>El 15 de cada mes</option><option value="30"${f.day === 30 ? ' selected' : ''}>El 30 de cada mes</option></select>${ic('chevron-down')}</div><span class="ac-help" id="f-day-h">${diaFijo ? `Con ${op.n} cuotas, tus fechas son las mismas el 15 o el 30: la última cae el ${largo(ultF)}, la fecha límite del evento. Con otro número de cuotas sí puedes elegir el día.` : enLimite ? `Tus cuotas se cobran el ${f.day} de cada mes, menos la última: se cobra el ${largo(ultF)}, la fecha límite del evento, porque el ${f.day} quedaría después.` : 'Elige el día que te queda mejor, por ejemplo, cuando cobras tu quincena.'}</span>${bajo ? `<div class="ac-alert ac-alert--warning p-dia-aviso" role="status" id="f-day-aviso">${ic('alert')}<div class="ac-alert__body"><span class="ac-alert__title">Con el día ${f.day} solo caben ${op.n} cuotas antes de la fecha límite</span>La última cuota tiene que quedar pagada el ${largo(limite(e))}. Por eso tu plan pasó de ${quiere} a ${op.n} cuotas. Con el día ${otroDia} puedes pagar en ${quiere}.</div></div>` : ''}</div></form>`;
  const tarjeta = PROD ? `<div class="ac-card ac-stack p-ck-tarjeta">${tarjetaForm('ck', o.merchant, '', s ? '' : ultF)}</div>` : `<div class="ac-card ac-stack"><fieldset class="p-set"><legend class="ac-label">¿De dónde se descuenta${s ? '' : 'n'}?</legend><div class="p-row"><label class="ac-choice"><input type="radio" name="m" checked><span>Tarjeta</span></label><label class="ac-choice"><input type="radio" name="m" disabled><span>Yappy, pronto</span></label></div></fieldset>${pasarela()}</div>`;
  const resumen = s ? `<div class="ac-plan"><div class="ac-plan__tl"><div class="ac-sub__amount">${usd(o.price)}<small> al mes</small></div><div class="ac-sub__next">${ic('calendar')}Próximo cobro el ${largo(mesSig(TODAY, f.day))}</div><p class="ac-help p-gap">Una suscripción no tiene cuota final: se cobra cada mes hasta que la pauses o la canceles.</p></div><div class="ac-plan__sum"><div class="t"><span>Hoy pagas</span><span class="ac-num">${usd(o.price)}</span></div></div></div>`
   : `<div class="ac-plan"><div class="ac-plan__tl">${timeline(p)}</div><div class="ac-plan__sum"><div><span>Precio</span><span class="ac-num">${usd(o.price)}</span></div><div><span>Cargo por servicio de cuotas</span><span class="ac-num">${usd(cargo)}</span></div><div class="t"><span>Total del plan</span><span class="ac-num">${usd(totalPlan)}</span></div><div><span>Hoy pagas</span><span class="ac-num">${usd(pagas)}</span></div></div></div>
   <p class="ac-help">El cargo por servicio de cuotas es el ${pct(tasa(o.merchant, 'cargo'))} % del precio y va repartido en cada cuota. Si el plan se cancela, solo se retiene la parte del cargo ya cobrada.${e ? ' Si el plan no está completo el ' + largo(corte(e)) + ', se cancela y el boleto se libera.' : ''}</p>`;
  const casillas = `<div class="ac-card ac-stack p-ck-ok"><label class="ac-choice"><input type="checkbox" id="f-ok"${f.ok ? ' checked' : ''}><span>Autorizo a ${esc(o.merchant)} a cobrar a mi tarjeta ${s ? 'esta suscripción cada mes, en la fecha indicada' : 'las cuotas del calendario, en las fechas indicadas'}, sin que yo esté presente. aCuotas administra el plan.${PROD && terminosDe(o.merchant, s) ? ' Acepto los términos y condiciones.' : ''}</span></label>
   ${s ? `<label class="ac-choice"><input type="checkbox" id="f-pol"${f.pol ? ' checked' : ''}><span>Leí y acepto la política de la suscripción: se cobra ${usd(o.price)} cada mes el día ${f.day}; puedo pausarla o cancelarla cuando quiera, y lo ya cobrado, incluido el mes en curso, no se devuelve.</span></label>${politicaSub(o, f.day)}`
    : `<label class="ac-choice"><input type="checkbox" id="f-pol"${f.pol ? ' checked' : ''}><span>Leí y acepto la política de cancelación. Puedo cancelar con devolución total hasta el ${largo(arrep)}.</span></label>${politica(e, arrep, polAvisos(o.merchant))}`}
   ${PROD ? legalHtml(o.merchant, s, s ? 'Términos de la suscripción' : 'Términos y condiciones') : '<span class="ac-help">Textos de ejemplo. La redacción final se define con opinión legal.</span>'}
   <div class="p-cta"><button class="ac-btn ac-btn--primary ac-btn--lg ac-btn--block" type="button" data-act="verificar"${lista ? '' : ' disabled aria-describedby="ck-motivo"'}>Confirmar y pagar ${usd(pagas)}</button>
   <p class="ac-help ac-help--center" id="ck-motivo">${motivo || avisoTxt(o.merchant)}</p></div></div>`;
  return header('') + `<main class="ac-site p-ck"><div class="ac-pagehead"><div><h1>${s ? 'Confirma tu suscripción' : 'Confirma tu plan'}</h1><p>Vienes de ${esc(o.merchant)}${/[.!?]$/.test(String(o.merchant || '').trim()) ? '' : '.'} ${s ? 'Revisa tu cobro mensual antes de confirmar.' : 'Revisa tus cuotas antes de confirmar.'}</p></div></div>
 ${f.err && !PROD ? `<div class="ac-alert ac-alert--critical" role="alert">${ic('alert')}<div class="ac-alert__body"><span class="ac-alert__title">Tu banco no aprobó el cobro</span>No se creó ningún plan ni se cobró nada. Prueba con otra tarjeta.</div></div>` : ''}
 <div class="ac-cols"><section class="ac-stack" aria-label="Tus datos y tu plan">
  <div class="ac-card ac-stack"><div class="ac-planhead"><span class="ac-plancard__ic">${ic(KIND[o.kind][1])}</span><div><span class="ac-plancard__type">${KIND[o.kind][0]} · ${esc(o.merchant)}</span><span class="ac-plancard__title">${esc(o.title)}</span><span class="ac-plancard__meta">${esc(o.meta)}</span></div></div></div>
  ${datosForm()}${tarjeta}${cuotasForm}</section>
  <aside class="ac-stack p-narrow" aria-label="Resumen">${resumen}${casillas}
   ${volverTienda('ac-btn ac-btn--ghost ac-btn--plain ac-btn--block')}</aside></div>
 <div class="p-barra" role="region" aria-label="Lo que pagas"><span>Hoy pagas <b class="ac-num">${usd(pagas)}</b></span><span aria-hidden="true">·</span><span>${s ? 'Cada mes' : 'Total'} <b class="ac-num">${usd(totalPlan)}</b></span></div></main>`; };
/* Política de la suscripción: lo que se acepta en el checkout (los términos completos van aparte). */
/* Ronda 7: lo que se acepta sobre los avisos depende de los recordatorios del comercio: el texto del servidor
   (orden.politica_avisos de GET /v1/ordenes/{id}, o politica_avisos de GET /v1/publico/condiciones?comercio=…); si no llegó, con los mismos días que ve el comercio. */
const txtPol = x => !x ? '' : typeof x === 'string' ? x : x.texto || '';
const polAvisos = m => { const c = condDe(m), ck = PROD && APP.app === 'pagar' && DB && DB.checkout ? DB.checkout() || {} : {}, o = ck.orden || {}, l = ck.enlace || {};
  const t = txtPol(o.politica_avisos) || txtPol((o.terminos || {}).politica_avisos) || txtPol(l.politica_avisos) || (c && (txtPol(c.politica_avisos) || txtPol(c.avisos) || txtPol((c.terminos || {}).politica_avisos)));
  if (t) return t; const ds = diasDe(m); return ds.length ? 'Te avisamos ' + diasTxt(ds) + ' antes de cada cobro y después de cada uno.' : 'Este comercio no envía recordatorios antes del cobro; te avisamos después de cada cobro.'; };
const politicaSub = (o, day) => `<details class="u-pol"><summary>Política de la suscripción</summary><ul><li>Se cobra ${usd(o.price)} hoy y luego cada mes el día ${day}, a la misma tarjeta, sin que estés presente.</li><li>${esc(polAvisos(o.merchant))}</li><li>Puedes pausarla o cancelarla cuando quieras desde Mis planes. Al cancelar, no se hacen más cobros.</li><li>Lo ya cobrado, incluido el mes en curso, no se devuelve.</li><li>Si un cobro falla, tienes ${GRACIA} días para pagarlo con otra tarjeta; si no, la suscripción se cancela.</li><li>Las suscripciones no llevan cargo por servicio de cuotas.</li></ul>${legalPie()}</details>`;

const datosForm = () => { const b = S.draft.b || {}, er = S.draft.be || {};
  const f = (k, l, t, ph, h) => `<div class="ac-field"><label class="ac-label" for="b-${k}">${l}</label><input class="ac-input" id="b-${k}" data-b="${k}" ${t} value="${esc(b[k] || '')}" placeholder="${ph}"${er[k] ? ` aria-invalid="true" aria-describedby="b-${k}-e${h ? ' b-' + k + '-h' : ''}"` : h ? ` aria-describedby="b-${k}-h"` : ''}><span class="ac-error" id="b-${k}-e"${er[k] ? '' : ' hidden'}>${ic('alert', 1)}<span>${esc(er[k] || '')}</span></span>${h ? `<span class="ac-help" id="b-${k}-h">${h}</span>` : ''}</div>`;
  return `<form class="ac-card ac-stack" id="f-datos" novalidate><div class="ac-card__head"><h2>Tus datos</h2></div>${f('name', 'Nombre y apellido', 'autocomplete="name"', 'Como aparece en tu cédula', '')}${f('doc', 'Cédula', 'autocomplete="off"', '8-000-0000', '')}${f('mail', 'Correo', 'type="email" autocomplete="email"', 'nombre@correo.com', 'Aquí te llegan el comprobante y los avisos.')}${f('cel', 'Celular', 'type="tel" autocomplete="tel"', '6000-0000', 'Para los avisos por WhatsApp y para entrar a tus planes.')}</form>`; };
/* Al corregir un campo de «Tus datos», su error se va sin redibujar (y deja de describir el campo). */
document.addEventListener('input', e => { const i = e.target, k = i.dataset && i.dataset.b; if (!k || i.getAttribute('aria-invalid') !== 'true') return;
  i.removeAttribute('aria-invalid'); const er = document.getElementById('b-' + k + '-e'), h = document.getElementById('b-' + k + '-h'); if (er) er.hidden = true;
  if (h) i.setAttribute('aria-describedby', h.id); else i.removeAttribute('aria-describedby'); });
/* Cédula panameña: 8-123-4567, 8-AV-12-345, 8-NT-1-12345, 8-PI-1-123, PE-, E-, N-. Mayúsculas, espacios y puntos
   normalizados («8 av 12 345» → «8-AV-12-345»), igual que el servidor (validacion.cedula). */
const normCed = v => String(v || '').trim().toUpperCase().replace(/[\s._–—-]+/g, '-').replace(/^-+|-+$/g, '')
  .replace(/^(\d{1,2})-?(AV|PI|NT)-?(\d)/, '$1-$2-$3').replace(/^(PE|E|N)-?(\d)/, '$1-$2');
const cedOk = v => /^(?:(?:[1-9]|1[0-3])(?:-(?:AV|PI|NT))?|PE|E|N)-\d{1,4}-\d{1,6}$/.test(normCed(v));
/* Ronda 7: el nombre no lleva < ni > ni empieza con = + - @ (igual que el servidor, validacion.nombre_seguro). */
const MSJ_NOMBRE = 'Escribe tu nombre sin los signos < ni >, y que no empiece con =, +, - ni @.';
const nombreSeguro = v => { const t = String(v || '').trim(); return !/[<>]/.test(t) && !/^[=+\-@]/.test(t); };
/* Error del servidor con un campo de «Tus datos» (nombre_invalido con detalle.campo = name, …): va junto a ese campo, con foco. */
const CAMPO_B = {name: 'name', nombre_comprador: 'name', doc: 'doc', cedula: 'doc', mail: 'mail', correo: 'mail', cel: 'cel', celular: 'cel'};
const errDatosSrv = e => { const c = CAMPO_B[((e && e.detalle) || {}).campo] || (e && e.codigo === 'nombre_invalido' && !((e.detalle || {}).campo) ? 'name' : null);
  if (!c) return false; S.draft.be = Object.assign({}, S.draft.be, {[c]: errorTxt(e)}); draw();
  setTimeout(() => { const el = document.getElementById('b-' + c); if (el) { el.focus(); el.scrollIntoView({block: 'center'}); } }, 0); return true; };
const validarDatos = () => { const b = S.draft.b || {}, er = {};
  if (!nombreSeguro(b.name)) er.name = MSJ_NOMBRE;
  else if (!b.name || b.name.trim().split(/\s+/).length < 2) er.name = 'Escribe tu nombre y tu apellido.';
  if (!cedOk(b.doc)) er.doc = 'Escribe la cédula con guiones, por ejemplo 8-123-4567, PE-12-345, E-8-12345 u 8-AV-12-345.';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((b.mail || '').trim())) er.mail = 'Revisa el correo.';
  if (!celOk(b.cel)) er.cel = 'Escribe un celular de Panamá de 8 dígitos que empiece con 6, por ejemplo 6000-0000 o +507 6000-0000.';
  S.draft.be = er; return !Object.keys(er).length; };

V['c-verificar'] = () => { const o = S.order; if (!o) return V['c-tienda']();
  return header('') + `<main class="ac-site"><div class="p-one u-center"><div class="ac-card ac-stack"><div class="ac-card__head"><h1 class="u-h2">Verificación de tu banco</h1>${badge('info', 'shield', 'Paso simulado')}</div><p>Tu banco te pide confirmar la primera cuota a ${escSP(o.merchant)}. En la versión real, esta pantalla la muestra el banco, no aCuotas.</p>${kv([['Compra', esc(o.title)], ['Monto', usd(S.draft.hoyPagas || o.price)], ['Tarjeta', 'Visa terminada en 4242']])}<div class="p-row"><button class="ac-btn ac-btn--primary" type="button" data-act="confirmar">Aprobar el pago</button><button class="ac-btn ac-btn--secondary ac-btn--plain" type="button" data-act="rechazar">Simular un rechazo</button></div><p class="ac-help">El plan solo se crea cuando se confirma que el pago pasó.</p></div></div></main>`; };

V['c-listo'] = () => { const p = plan(S.lastNew); if (!p) return V['c-planes']();
  return header('') + `<main class="ac-site"><div class="ac-empty">${mascot('guino')}<div><h1 class="ac-empty__title">¡Listo!</h1><p>${sub(p) ? `Tu suscripción quedó activa. Pagaste ${usd(p.price)} de ${esc(p.title)}. El próximo cobro es el ${largo(p.next)}.` : `Tu plan quedó confirmado. Pagaste ${usd(montoCobro(p, 0))}: la primera cuota de ${usd(p.cuotas[0].m)} y ${usd(cgOf(p, 0))} del cargo por servicio de cuotas, que va repartido en cada cuota. La próxima cuota se cobra el ${largo(p.cuotas[1].f)}.`}</p><p class="ac-help">Te enviamos el comprobante y el calendario a tu correo (en la demo no se envía nada).</p></div>
  ${PROD ? listoProd(p) : `<div class="p-row"><a class="ac-btn ac-btn--primary" href="#c-plan" data-sel="${p.id}">${sub(p) ? 'Ver mi suscripción' : 'Ver mi plan'}</a><a class="ac-btn ac-btn--secondary ac-btn--plain" href="#m-planes" data-act="ver-comercio" data-id="${p.id}">Verlo como ${esc(p.merchant)}</a></div>`}</div></main>`; };

V['c-enlace'] = () => { const c = (S.f.cod || '').toUpperCase(), l = c ? S.links.find(x => x.id === c) : null, st = l ? estLink(l) : '';
  if (l && st === 'abierto' && S.merchants.some(m => m.name === l.merchant && m.st === 'activo')) { if (!S.order || S.order.link !== l.id) { S.order = orderLink(l); S.draft = borrador(); } return V['c-confirmar'](); }
  const msg = !c ? '' : !l ? 'No encontramos un enlace con ese código. Revisa que esté bien escrito.' : st === 'pagado' ? 'Este enlace ya se usó para crear un plan. Si fuiste tú, lo ves en Mis planes.' : st === 'vencido' ? 'Este enlace venció. Los enlaces duran 7 días. Pídele a ' + l.merchant + ' uno nuevo.' : 'Este enlace ya no está disponible. Pídele a ' + l.merchant + ' uno nuevo.';
  return header('') + `<main class="ac-site"><div class="p-one u-center"><form class="ac-card ac-stack" id="f-cod"><div class="ac-card__head"><h1 class="u-h2">Abre tu enlace de plan</h1></div>
  ${!c ? '<p>Abre el enlace que te mandó el comercio o escribe tu código.</p>' : ''}${msg ? `<div class="ac-alert ac-alert--${l ? 'info' : 'warning'}" role="status">${ic(l ? 'info' : 'alert')}<div class="ac-alert__body">${esc(msg)}</div></div>` : ''}
  <div class="ac-field"><label class="ac-label" for="e-c">Código del enlace o de la orden</label><input class="ac-input ac-num" id="e-c" maxlength="200" autocomplete="off" value="${esc(c)}" placeholder="Lo que sigue a acuotas.com/p/"><span class="ac-error" id="e-e" hidden>${ic('alert', 1)}Escribe el código que te mandaron.</span><span class="ac-help">También puedes pegar la dirección completa o el número de la orden (L-…). El comercio te lo manda por WhatsApp o correo. Termina en un código de 7 letras y números.</span></div>
  <div class="p-row"><button class="ac-btn ac-btn--primary" type="submit">Abrir el enlace</button>${l && st === 'pagado' ? '<a class="ac-btn ac-btn--secondary ac-btn--plain" href="#c-planes">Ir a Mis planes</a>' : ''}</div></form></div></main>`; };

/* Código pegado con espacios («123 456»): se filtra y luego se limita a 6 (en producción, 78-prod.js). */
if (!PROD) document.addEventListener('input', e => { if (e.target.id === 'a-c') { const v = e.target.value.replace(/\D/g, '').slice(0, 6); if (v !== e.target.value) e.target.value = v; } });
V['c-entrar'] = () => { const a = S.auth;
  return header('entrar') + `<main class="ac-site"><div class="p-one u-center"><form class="ac-card ac-stack" id="f-auth"><div class="ac-card__head"><h1 class="u-h2">${a.step === 1 ? 'Entra a tus planes' : 'Escribe tu código'}</h1></div>
  ${a.step === 1 ? `<div class="ac-field"><label class="ac-label" for="a-id">Tu correo o tu celular</label><input class="ac-input" id="a-id" autocomplete="username" value="${esc(a.id)}" placeholder="nombre@correo.com o 6000-0000"><span class="ac-error" id="a-e" hidden>${ic('alert', 1)}Escribe un correo o un celular de Panamá.</span><span class="ac-help">Te mandamos un código de un solo uso. No necesitas contraseña.</span></div><div><button class="ac-btn ac-btn--primary" type="submit">Enviarme el código</button> <button class="ac-btn ac-btn--secondary" type="button" data-compradora-prueba>Entrar con la compradora de prueba</button></div>`
   : `<p>Lo mandamos a ${esc(a.id)}. Vence en 10 minutos.</p><div class="ac-field"><label class="ac-label" for="a-c">Código de 6 dígitos</label><input class="ac-input" id="a-c" inputmode="numeric" autocomplete="one-time-code" placeholder="000000"><span class="ac-error" id="a-e" hidden>${ic('alert', 1)}Ese código no es el que te mandamos.</span><span class="ac-help">Demostración: no se envía un mensaje real. Tu código es <b class="ac-num">${esc(a.code)}</b>.</span></div><div class="p-row"><button class="ac-btn ac-btn--primary" type="submit">Entrar</button><button class="ac-btn ac-btn--ghost ac-btn--plain" type="button" data-act="otro-codigo">Usar otro correo o celular</button></div>`}</form></div></main>`; };

V['c-planes'] = () => { if (!S.me) return V['c-entrar']();
  const ps = mios();
  if (!ps.length) return header('planes') + `<main class="ac-site"><div class="ac-empty">${mascot('sonrisa')}<div><h1 class="ac-empty__title">Todavía no tienes planes</h1><p>No encontramos planes con ${esc(S.me.mail || S.me.cel)}. Cuando compres a cuotas en una tienda, tu plan aparece aquí.</p></div>${PROD ? '' : '<a class="ac-btn ac-btn--primary" href="#c-tienda">Ir a las tiendas</a>'}</div></main>`;
  const act = ps.filter(p => viva(p) || (sub(p) && p.status === 'activo')).sort((a, b) => d(prox(a).f) - d(prox(b).f)), subs = ps.filter(p => sub(p) && !cerrado(p)).length,  /* ronda 6: una suscripción cancelada cuenta solo como cancelada */ fin = ps.filter(p => p.status === 'completado').length, cer = ps.filter(cerrado).length, mora = ps.filter(p => p.status === 'mora'), pos = ps.filter(p => p.choice === 'pendiente');
  /* Ronda 7: una suscripción cancelada dice «Cancelada» una sola vez (en su etiqueta de estado). */
  const foot = p => sub(p) && cerrado(p) ? `<span>Total pagado</span><strong>${usd(r2(p.intents.filter(x => x.ok).reduce((t, x) => t + x.m, 0)))}</strong>` : sub(p) ? `<span>Desde el ${corto(p.created)}</span><strong>${usd(p.price)} al mes</strong>` : cerrado(p) ? `<span>${p.refund ? 'Devolución' : 'Sin devolución'}</span><strong>${p.refund ? usd(p.refund.m) : usd(0)}</strong>` : `<span>${p.status === 'completado' ? 'Plan completo' : nPag(p) + ' de ' + p.cuotas.length + ' cuotas pagadas'}</span><strong>${p.status === 'completado' ? usd(total(p)) : usd(pagado(p)) + ' de ' + usd(total(p))}</strong>`;
  const pc = p => `<li><a class="ac-plancard" href="#c-plan" data-sel="${p.id}"><div class="ac-plancard__head"><span class="ac-plancard__ic">${ic(KIND[p.kind][1])}</span><div><span class="ac-plancard__type">${KIND[p.kind][0]} · ${esc(p.merchant)}</span><span class="ac-plancard__title">${esc(p.title)}</span><span class="ac-plancard__meta">${esc(sub(p) && cerrado(p) ? 'Sin más cobros' : sub(p) && p.status === 'pausado' ? 'Pausada: sin cobros mientras esté pausada' : p.meta)}</span>${estado(p)}</div><svg class="ac-icon ac-plancard__go" aria-hidden="true"><use href="#i-chevron-right"/></svg></div>${cerrado(p) ? '' : moods(p)}<div class="ac-plancard__foot">${foot(p)}</div></a></li>`;
  const orden = p => p.status === 'mora' ? 0 : viva(p) || (sub(p) && p.status === 'activo') ? 1 : p.status === 'completado' ? 2 : 3;
  return header('planes') + `<main class="ac-site"><div class="ac-pagehead"><div><h1>Mis planes</h1><p>Tienes ${ps.filter(p => viva(p) && !sub(p)).length} en curso, ${subs} ${subs === 1 ? 'suscripción' : 'suscripciones'}, ${fin} ${fin === 1 ? 'completo' : 'completos'}${cer ? ' y ' + cer + (cer === 1 ? ' cancelado' : ' cancelados') : ''}.</p></div></div>
 ${mora.map(p => `<div class="ac-alert ac-alert--critical" role="alert">${ic('alert')}<div class="ac-alert__body"><span class="ac-alert__title">No pudimos cobrar tu ${sub(p) ? 'mes' : 'cuota'} de ${esc(p.title)}</span>Tienes hasta el ${largo(plazo(p))} para pagarl${sub(p) ? 'o' : 'a'}.</div><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#c-plan" data-sel="${p.id}">${sub(p) ? 'Pagar el mes' : 'Pagar la cuota'}</a></div>`).join('')}
 ${pos.map(p => `<div class="ac-alert ac-alert--warning" role="status">${ic('clock')}<div class="ac-alert__body"><span class="ac-alert__title">${esc(evOf(p).title)} cambió de fecha</span>Elige si mantienes tu plan o pides la devolución total.</div><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#c-plan" data-sel="${p.id}">Ver opciones</a></div>`).join('')}
 <div class="ac-cols"><section aria-label="Planes"><ul class="ac-planlist">${ps.slice().sort((a, b) => orden(a) - orden(b)).map(pc).join('')}</ul></section>
  <aside class="ac-stack" aria-label="Resumen"><div class="ac-card"><div class="ac-card__head"><h2>Próximos cobros</h2></div><ul class="ac-paylist">${act.filter(p => p.status !== 'mora').map(p => `<li><span><b>${corto(prox(p).f)}</b><span class="ac-help">${esc(p.title)}</span></span><strong>${usd(mc(p, prox(p)))}</strong></li>`).join('') || '<li><span class="ac-help">No tienes cobros programados.</span></li>'}</ul></div>
   ${PROD ? `<div class="ac-helpline">${mascot('sonrisa', 1)}<div><b>¿Compraste en otra tienda?</b><p>Si usaste otro correo o celular, sal y entra con ese. Tus planes nuevos aparecen aquí solos.</p></div></div>` : `<div class="ac-helpline">${mascot('sonrisa', 1)}<div><b>¿Buscas algo más?</b><p><a href="#c-tienda">Mira las tiendas</a> que venden con aCuotas: boletos, productos, cursos y membresías.</p></div></div>`}</aside></div></main>`; };

const vistaSub = p => `<main class="ac-site">${volver}
 <div class="p-one"><article class="ac-sub${p.status === 'pausado' ? ' ac-sub--paused' : ''}" aria-label="Suscripción ${esc(p.title)}"><div class="ac-sub__head"><span class="ac-plancard__ic">${ic('repeat')}</span><div><span class="ac-plancard__type">Suscripción · ${esc(p.merchant)}</span><h1 class="ac-sub__title">${esc(p.title)}</h1></div>${p.status === 'activo' ? badge('success', 'check', 'Activa') : p.status === 'mora' ? badge('serious', 'alert', 'Cobro fallido') : badge('neutral', p.status === 'pausado' ? 'pause' : 'x', p.status === 'pausado' ? 'Pausada' : 'Cancelada')}</div>
  <div><div class="ac-sub__amount">${usd(p.price)}<small> al mes</small></div><div class="ac-sub__next">${ic('calendar')}${p.status === 'activo' ? `Próximo cobro el ${largo(p.next)} · ${p.card}` : p.status === 'pausado' ? 'Sin cobros mientras esté pausada' : p.status === 'mora' ? `Mes del ${corto(fallida(p).f)} por pagar · ${p.card}` : 'No se harán más cobros'}</div></div>
  <div><h2 class="ac-label">Últimos cobros</h2><ul class="ac-sub__hist">${p.cuotas.filter(x => x.st === 'pagada' || x.st === 'fallida').reverse().slice(0, 4).map(x => `<li><span class="ac-num">${largo(x.f)}</span><span class="ac-num">${usd(x.m)}</span>${x.st === 'pagada' ? badge('success', 'check', 'Pagado') : badge('serious', 'alert', 'Sin cobrar')}</li>`).join('')}</ul></div>
  ${p.status === 'mora' ? `<div class="ac-alert ac-alert--critical" role="alert">${ic('alert')}<div class="ac-alert__body"><span class="ac-alert__title">No pudimos cobrar tu mes del ${corto(fallida(p).f)}</span>Tienes hasta el ${largo(plazo(p))} para pagarlo. Si no se paga, la suscripción se cancela.</div></div>` : ''}
  ${p.status === 'cancelado' ? '' : `<div class="ac-sub__actions">${p.status === 'mora' ? `<a class="ac-btn ac-btn--accent ac-btn--sm" href="#c-tarjeta">Pagar con otra tarjeta</a><button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="pagar" data-id="${p.id}">Reintentar con la misma tarjeta</button>` : p.status === 'activo' ? `<button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-act="pausar" data-id="${p.id}">${ic('pause', 1)}Pausar</button>` : `<button class="ac-btn ac-btn--primary ac-btn--plain ac-btn--sm" type="button" data-act="pausar" data-id="${p.id}">Reanudar</button>`}${p.status === 'mora' ? '' : '<a class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" href="#c-tarjeta">Cambiar tarjeta</a>'}<button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-act="cancelar-sub" data-id="${p.id}">Cancelar suscripción</button></div>`}
  ${PROD ? legalHtml(p.merchant, true, 'Política y términos de la suscripción') + soporteTxt(p.merchant) : '<p class="ac-help">Las reglas de pausa y cancelación de suscripciones son de ejemplo y se definen con opinión legal.</p>'}</article></div></main>`;

/* Comprobantes: cada cobro aprobado, las devoluciones de Yappy por lo que no se aplicó y la devolución del plan. */
const lista_ = xs => xs.length === 1 ? String(xs[0]) : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1];
const saldoTxt = (p, x) => { const ks = p.cuotas.map((c, k) => k).filter(k => k >= Math.max(0, x.i) && p.cuotas[k].st === 'pagada' && p.cuotas[k].pf === x.f);
  return ks.length ? 'Pago del saldo (' + (ks.length === 1 ? 'cuota ' : 'cuotas ') + lista_(ks.map(k => k + 1)) + ')' : 'Pago del saldo'; };
const comprobantes = p => { const r = p.refund, xs = p.intents.filter(x => x.ok).map(x => ({f: x.f, m: x.m,
    t: x.tipo === 'abono' ? 'Abono · ' + (x.medio === 'yappy' ? 'Yappy ' + esc(x.yappy || '') : esc(p.card)) : x.tipo === 'saldo' ? saldoTxt(p, x) + ' · ' + esc(p.card) : (sub(p) ? 'Mes' : 'Cuota ' + (x.i + 1)) + ' · ' + esc(p.card)}));
  /* Ronda 6: la devolución por Yappy dice «(pendiente)» hasta que operación registra que el comercio la hizo. */
  /* Ronda 8: lo que llegó por Yappy y no se aplicó entra como ingreso (+) y sale como devolución (−): la lista cuadra con «Pagado». */
  (p.yappy || []).filter(y => y.dev).forEach(y => { xs.push({f: y.fc || y.f, m: y.dev, t: (y.aplicado ? 'Yappy recibido de más · ' : 'Yappy recibido · ') + esc(y.ref) + (y.aplicado ? '' : ' · no se aplicó al plan')}); });
  (p.yappy || []).filter(y => y.dev).forEach(y => { const hecha = y.dev_st === 'devuelto' || y.st === 'devuelta' || y.devuelto; xs.push({f: (hecha && y.dev_fc) || y.fc || y.f, m: -y.dev, t: 'Devolución por Yappy · ' + esc(y.ref) + (y.aplicado ? '' : ' · no se aplicó al plan') + (hecha ? (y.dev_ref ? ' · referencia ' + esc(y.dev_ref) : '') : ' (pendiente)')}); });
  if (r && r.st !== 'por_iniciar') xs.push({f: r.f, m: -r.m, t: 'Devolución · ' + esc(r.via) + (r.st === 'iniciado' ? ' (en camino)' : '')});
  xs.sort((a, b) => a.f < b.f ? -1 : a.f > b.f ? 1 : 0);
  return card('Comprobantes', `<ul class="ac-paylist">${xs.map(x => `<li><span><b>${largo(x.f)}</b><span class="ac-help">${x.t}</span></span><strong>${x.m < 0 ? '−' + usd(-x.m) : usd(x.m)}</strong></li>`).join('')}</ul><p class="ac-help">Recibes un comprobante por correo con cada cobro y cada devolución.</p>`); };
/* A 390 px la próxima cuota y «Pagar ahora» van arriba: el orden del HTML cambia con el ancho (y el foco sigue el orden visual). */
const MOVIL = window.matchMedia ? matchMedia('(max-width: 959px)') : null;
if (MOVIL && MOVIL.addEventListener) MOVIL.addEventListener('change', () => { if (document.querySelector('[data-orden-plan]')) redraw(); });
/* Producción: si la dirección trae un plan que no es de esta cuenta, se dice (nunca se muestra otro plan en su lugar). */
const planAjeno = () => PROD && S.sel && !mios().some(x => x.id === S.sel);
const vistaAjeno = () => header('planes') + `<main class="ac-site">${volver}<div class="ac-empty" id="p-ajeno">${mascot('sonrisa')}<div><h1 class="ac-empty__title">Este plan no está en tu cuenta</h1><p>Entraste con ${esc((S.me && (S.me.mail || S.me.cel)) || 'otra cuenta')}. Entra con el correo o celular con que compraste.</p></div>
  <div class="p-row"><button class="ac-btn ac-btn--primary" type="button" data-act="p-salir-plan">Entrar con otra cuenta</button><a class="ac-btn ac-btn--secondary ac-btn--plain" href="#c-planes" data-sel="">Ver mis planes</a></div></div></main>`;
V['c-plan'] = () => { if (!S.me) return V['c-entrar'](); if (planAjeno()) return vistaAjeno(); const p = mios().find(x => x.id === S.sel) || mios()[0]; if (!p) return V['c-planes'](); const e = evOf(p), n = prox(p), fin = p.status === 'completado', r = p.refund;
  if (sub(p)) return header('planes') + vistaSub(p);
  const al = [];
  if (p.choice === 'pendiente') al.push(`<div class="ac-alert ac-alert--warning" role="status">${ic('clock')}<div class="ac-alert__body"><span class="ac-alert__title">${esc(e.title)} cambió de fecha: ahora es el ${medio(e.date)}</span>Puedes mantener tu plan, con las mismas cuotas, o pedir la devolución de todo lo pagado, con el cargo incluido. Tienes hasta el ${largo(add(e.anuncio, 30))} para pedirla.<div class="p-row p-gap"><button class="ac-btn ac-btn--primary ac-btn--sm" type="button" data-act="mantener" data-id="${p.id}">Mantener mi plan</button><button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="devolucion" data-id="${p.id}">Pedir la devolución total</button></div></div></div>`);
  if (p.status === 'mora') al.push(`<div class="ac-alert ac-alert--critical" role="alert">${ic('alert')}<div class="ac-alert__body"><span class="ac-alert__title">No pudimos cobrar tu cuota del ${corto(fallida(p).f)}</span>Tienes hasta el ${largo(plazo(p))} para pagarla. Si no se paga, tu plan se cancela y te devolvemos lo abonado, menos el cargo por servicio de cuotas ya cobrado.</div></div>`);
  if (p.dispute) al.push(`<div class="ac-alert ac-alert--warning" role="status">${ic('pause')}<div class="ac-alert__body"><span class="ac-alert__title">Tus cobros están en pausa</span>Hay un reclamo abierto con tu banco por este plan. No cobramos más cuotas hasta que se resuelva.</div></div>`);
  const yp = viva(p) ? yappyPend(p) : null; if (yp) al.push(`<div class="ac-alert ac-alert--warning" role="status">${ic('clock')}<div class="ac-alert__body"><span class="ac-alert__title">Pago con Yappy por ${usd(yp.m)} sin confirmar</span>Referencia ${esc(yp.ref)}. Vence el ${esc(yVence(yp))}: si no pagas, no se cobra nada.<div class="p-row p-gap"><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#c-yappy">Ver cómo pagar</a></div></div></div>`);
  if (fin) al.push(`<div class="ac-alert ac-alert--success" role="status">${ic('check')}<div class="ac-alert__body"><span class="ac-alert__title">Plan completo</span>${p.kind === 'evento' ? 'Tu boleto está listo. Te lo envió ' + esc(p.merchant) + '.' : p.kind === 'servicio' ? 'Ya no tienes cuotas pendientes de este servicio.' : esc(p.merchant) + ' ya sabe que pagaste todas tus cuotas y coordina la entrega contigo.'}</div></div>`);
  if (cerrado(p)) al.push(`<div class="ac-alert ac-alert--info" role="status">${ic('info')}<div class="ac-alert__body"><span class="ac-alert__title">${p.status === 'caido' ? 'Este plan se canceló porque una cuota quedó sin pagar' : p.motivo === 'evento_cancelado' ? 'El evento se canceló' : 'Cancelaste este plan'}</span>${r ? `Te devolvemos ${usd(r.m)}${r.ret ? '. Cargo retenido: ' + usd(r.ret) + ', la parte ya cobrada del cargo por servicio de cuotas' : ', todo lo que pagaste'}. ${r.partes && r.partes.length > 1 && r.texto ? esc(r.texto).replace(/\.$/, '') + '. ' : ''}${reembolsoTxt(r)}.` : 'No había nada que devolver.'} Ya no se cobra ninguna cuota.</div></div>`);
  /* Plan completo o cerrado: las solicitudes de Yappy que quedaron anuladas o se devuelven siguen a la vista. */
  if (!viva(p)) (p.yappy || []).forEach(y => { const dev = y.dev || (y.st === 'devuelta' ? y.m : 0), devuelto = y.st === 'devuelta' || y.dev_st === 'devuelto' || y.devuelto;
    const t = y.st === 'anulada' || y.st === 'pendiente_confirmacion' ? ['Tu pago con Yappy ' + y.ref + ' por ' + usd(y.m) + ' quedó anulado', 'Tu plan ya no recibe abonos. No lo pagues; si ya lo pagaste, te lo devolvemos por Yappy.']
      : dev ? [devuelto ? 'Te devolvimos ' + usd(dev) + ' por Yappy' : 'Te devolvemos ' + usd(dev) + ' por Yappy',
        (y.aplicado ? 'Tu pago con Yappy ' + y.ref + ' por ' + usd(y.m) + ' fue mayor que lo que faltaba: se aplicaron ' + usd(y.aplicado) + ' para completar tu plan' + (devuelto ? ' y te devolvimos ' : ' y te devolvemos ') + usd(dev) + ' por Yappy.' : 'Tu pago con Yappy ' + y.ref + ' por ' + usd(y.m) + ' llegó cuando tu plan ya no recibía pagos, así que no se aplicó.')
        + (devuelto ? '' : ' La devolución está pendiente: ' + p.merchant + ' te la envía desde su cuenta Yappy y te avisamos cuando la haga.')] : null;
    if (t) al.push(`<div class="ac-alert ac-alert--info" role="status" data-yappy="${esc(y.ref)}">${ic('info')}<div class="ac-alert__body"><span class="ac-alert__title">${esc(t[0])}</span>${esc(t[1])}${y.dev_ref || y.ref_devolucion ? ' Referencia de la devolución: ' + esc(y.dev_ref || y.ref_devolucion) + '.' : ''}</div></div>`); });
  const fechasClave = e ? card('Fechas de tu evento', kv([['Evento', medio(e.date), esc(e.lugar)], ['Última cuota', largo(limite(e)), 'A más tardar'], ['Plan completo antes del', largo(corte(e)), 'Si no, el boleto se libera'], hoy <= p.arrep && viva(p) ? ['Devolución total hasta el', largo(p.arrep)] : null])) : '';
  const entrega = p.entrega && !cerrado(p) ? `<div class="ac-card ac-stack"><div class="ac-card__head"><h2>${p.kind === 'evento' ? 'Tu boleto' : 'Tu compra'}</h2>${p.entrega === 'apartado' ? badge('neutral', 'lock', 'Apartado') : p.entrega === 'entregado' ? badge('success', 'check', 'Entregado') : badge('success', 'check', p.kind === 'evento' ? 'Liberado' : 'Lista para entrega')}</div><p class="ac-help">${p.entrega === 'apartado' ? (p.kind === 'evento' ? 'Está apartado a tu nombre. Lo recibes cuando completes el plan.' : 'Está apartada a tu nombre. La recibes cuando completes el plan.') : p.kind === 'evento' ? esc(p.merchant) + ' te envió el boleto a tu correo.' : esc(p.merchant) + ' coordina la entrega contigo.'}</p></div>` : '';
  const unaQueda = p.cuotas.filter(c => c.st === 'pendiente' || c.st === 'fallida').length === 1;
  const acc = fin ? `<div class="ac-helpline">${mascot('guino', 1)}<div><b>¡Lo lograste!</b><p>Pagaste tus ${p.cuotas.length} cuotas.</p></div></div>` : viva(p) && !p.dispute && p.choice !== 'pendiente' ? `<div class="ac-stack"><div class="ac-nextpay"><small>${p.status === 'mora' ? 'Cuota por pagar' : unaQueda ? 'Tu última cuota' : 'Tu próxima cuota'}</small><strong>${usd(mc(p, n))}</strong><span>${p.status === 'mora' ? 'No se pudo cobrar a tu ' + p.card : 'Se cobra el ' + corto(n.f) + ' a tu ' + p.card}</span>${p.status === 'mora' ? `<a class="ac-btn ac-btn--accent ac-btn--lg ac-btn--block" href="#c-tarjeta">Pagar con otra tarjeta</a>` : `<button class="ac-btn ac-btn--accent ac-btn--lg ac-btn--block" type="button" data-act="pagar" data-id="${p.id}">Pagar ahora</button>`}</div>
   ${p.status === 'mora' ? `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--block" type="button" data-act="pagar" data-id="${p.id}">Reintentar con la misma tarjeta</button>` : ''}${admiteAbono(p) ? `<a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--block" href="#c-abonar" data-sel="${p.id}">Abonar a tu plan</a>` : ''}${unaQueda ? '' : `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--block" type="button" data-act="saldo" data-id="${p.id}">Pagar el saldo · ${usd(saldo(p))}</button>`}<p class="ac-help ac-help--center">${avisoTxt(p.merchant)}</p></div>` : '';
  const cal = `<div class="ac-plan"><div class="ac-plan__tl">${timeline(p)}</div><div class="ac-plan__sum"><div><span>Precio</span><span class="ac-num">${usd(p.price)}</span></div><div><span>Cargo por servicio de cuotas</span><span class="ac-num">${usd(p.cargo)}</span></div><div><span>Pagado</span><span class="ac-num">${usd(pagado(p))}</span></div><div class="t"><span>${cerrado(p) ? 'Devolución' : 'Pendiente'}</span><span class="ac-num">${cerrado(p) ? usd(r ? r.m : 0) : usd(saldo(p))}</span></div></div></div>`;
  const tarjeta = viva(p) ? card('Tu tarjeta', `<p>${p.card}</p><div><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#c-tarjeta">Cambiar tarjeta</a></div>`) : '';
  const cierre = `${puedeCancelar(p) ? `<a class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--block" href="#c-cancelar">Cancelar este plan</a>` : viva(p) && e ? `<p class="ac-help ac-help--center">Este plan ya no se puede cancelar desde aquí: pasó el ${largo(corte(e))}.</p>` : ''}${soporteTxt(p.merchant)}`;
  const movil = !!(MOVIL && MOVIL.matches);
  return header('planes') + `<main class="ac-site" data-orden-plan="${movil ? 'movil' : 'ancho'}">${volver}
 <div class="ac-pagehead"><div class="ac-planhead"><span class="ac-plancard__ic">${ic(KIND[p.kind][1])}</span><div><span class="ac-plancard__type">${KIND[p.kind][0]} · ${esc(p.merchant)}</span><h1>${esc(p.title)}</h1><span class="ac-plancard__meta">${esc(p.meta)}</span></div></div></div>
 ${al.join('')}
 ${movil ? `<div class="ac-stack p-plan-movil">${acc}<section class="ac-stack" aria-label="Calendario">${cal}</section>${entrega}${fechasClave}${tarjeta}${comprobantes(p)}${cierre}</div>`
  : `<div class="ac-cols"><section class="ac-stack" aria-label="Calendario">${cal}${comprobantes(p)}</section>
  <aside class="ac-stack">${acc}${entrega}${fechasClave}${tarjeta}${cierre}</aside></div>`}</main>`; };

V['c-tarjeta'] = () => { if (planAjeno()) return vistaAjeno(); const p = mios().find(x => x.id === S.sel); if (!p) return V['c-planes']();
  const ultima = sub(p) ? '' : ((p.cuotas.filter(c => c.st === 'pendiente' || c.st === 'fallida').slice(-1)[0]) || {}).f || ''; const m = p.status === 'mora';
  if (!viva(p) && !(sub(p) && p.status === 'pausado')) { setTimeout(() => location.replace('#c-plan'), 0); return V['c-plan'](); }
  return header('planes') + `<main class="ac-site"><nav aria-label="Ruta"><a class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" href="#c-plan">${ic('chevron-left', 1)}Volver al plan</a></nav><div class="p-one"><div class="ac-card ac-stack"><div class="ac-card__head"><h1 class="u-h2">${m ? 'Paga con otra tarjeta' : 'Cambia tu tarjeta'}</h1></div><p>${sub(p) ? (m ? `Vas a pagar el mes de ${usd(mc(p, prox(p)))} de ${esc(p.title)}. Los próximos cobros se hacen a esta tarjeta nueva.` : `Los próximos cobros de ${esc(p.title)} se hacen a la tarjeta nueva.`) : m ? `Vas a pagar la cuota de ${usd(mc(p, prox(p)))} de ${esc(p.title)}. Las cuotas que faltan se cobran a esta tarjeta nueva.` : `Las cuotas que faltan de ${esc(p.title)} se cobran a la tarjeta nueva.`}</p>${kv([['Tarjeta actual', p.card]])}${tarjetaForm('ct', p.merchant, 'Aquí van los campos de tarjeta de la pasarela. Tu banco puede pedirte verificar la tarjeta nueva.', ultima)}<div class="p-row"><button class="ac-btn ac-btn--primary" type="button" data-act="tarjeta" data-id="${p.id}"${PROD && pagosDe(p.merchant) === 'real' ? ' disabled' : ''}>${m ? 'Pagar ' + usd(mc(p, prox(p))) : 'Guardar tarjeta'}</button><a class="ac-btn ac-btn--ghost ac-btn--plain" href="#c-plan">Volver</a></div>${PROD ? '' : '<p class="ac-help">Demostración: la tarjeta nueva queda como una Mastercard terminada en 5454.</p>'}</div></div></main>`; };

/* Lo que devuelve la cancelación: el servidor lo manda en plan.cancelacion; si no, la misma regla aquí. */
const cancelacionDe = p => { const c = p.cancelacion, r = calc(p, 'voluntaria', hoy), x = c && c.devuelve != null ? {dev: c.devuelve, ret: c.retiene || 0, full: !!c.total, inicio: c.inicio_reembolso_hasta || habiles(hoy, 3)} : {dev: r.dev, ret: r.ret, full: r.full, inicio: habiles(hoy, 3)};
  const dp = (c && c.devolucion_previa) || p.devolucion_previa; x.partes = dp && Array.isArray(dp.partes) ? dp.partes : null; x.via = viaDevolucion(p, x); return x; };
/* A dónde va la devolución, por medio de pago (servidor: devolucion_previa.partes[] = {m, medio, etiqueta, marca, ult4}):
   «$40.00 por Yappy y $52.00 a tu Visa terminada en 4242». Sin reparto, a la tarjeta del plan. */
const viaDevolucion = (p, r) => { if (!r.partes || !r.partes.length) return 'A tu ' + esc(p.card);
  const g = []; r.partes.forEach(pt => { const yappy = pt.medio === 'yappy' || pt.etiqueta === 'Yappy' || (pt.tarjeta && pt.tarjeta.etiqueta === 'Yappy') || pt.via === 'Yappy', k = yappy ? 'Yappy' : pt.etiqueta || (pt.tarjeta && pt.tarjeta.etiqueta) || pt.via || p.card, h = g.find(y => y.k === k);
    if (h) h.c += Math.round((pt.m || 0) * 100); else g.push({k, yappy, c: Math.round((pt.m || 0) * 100)}); });
  const t = g.map(y => usd(y.c / 100) + (y.yappy ? ' por Yappy' : ' a tu ' + esc(y.k)));
  return t.length === 1 ? (g[0].yappy ? 'Por Yappy' : 'A tu ' + esc(g[0].k)) : t.slice(0, -1).join(', ') + ' y ' + t[t.length - 1]; };
/* «Pagaste 1 cuota y abonaste $20.00 ($85.00 en total)»: lo abonado a cuotas que siguen abiertas va aparte. */
const pagasteTxt = p => { const n = nPag(p), ab = r2(p.cuotas.reduce((t, c) => t + (c.st === 'pagada' ? 0 : (c.am || 0) + (c.acg || 0)), 0));
  return (n ? 'Pagaste ' + n + (n === 1 ? ' cuota' : ' cuotas') + (ab ? ' y abonaste ' + usd(ab) : '') : ab ? 'Abonaste ' + usd(ab) : 'Todavía no pagas ninguna cuota') + ' (' + usd(pagado(p)) + ' en total), con su parte del cargo por servicio de cuotas'; };
V['c-cancelar'] = () => { if (planAjeno()) return vistaAjeno(); const p = mios().find(x => x.id === S.sel); if (!p) return V['c-planes']();
  /* Ya cancelado (Atrás después de cancelar, o recargar): se muestra el plan, no un error. */
  if (!viva(p)) { setTimeout(() => location.replace('#c-plan'), 0); return V['c-plan'](); }
  if (!puedeCancelar(p)) return header('planes') + `<main class="ac-site">${volver}<div class="ac-empty"><div><h1 class="ac-empty__title">Este plan no se puede cancelar desde aquí</h1><p>${evOf(p) ? 'Pasó el ' + largo(corte(evOf(p))) + ', la fecha de corte del evento.' : ''}</p></div>${soporteTxt(p.merchant, '¿Necesitas cancelarlo?')}<a class="ac-btn ac-btn--primary" href="#c-plan">Volver al plan</a></div></main>`;
  const r = cancelacionDe(p);
  return header('planes') + `<main class="ac-site"><nav aria-label="Ruta"><a class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" href="#c-plan">${ic('chevron-left', 1)}Volver al plan</a></nav><div class="p-one"><div class="ac-card ac-stack"><div class="ac-card__head"><h1 class="u-h2">Cancelar tu plan</h1></div><p>${esc(p.title)} · ${esc(p.merchant)}</p>
  ${kv([['Pagaste', usd(pagado(p)), pagasteTxt(p)], ['Cargo retenido', r.ret ? usd(-r.ret) : usd(0), r.ret ? 'Es la parte ya cobrada del cargo por servicio de cuotas. La parte que falta ya no se cobra' : 'No se retiene nada: cancelas dentro del plazo de devolución total'], ['Te devolvemos', usd(r.dev), `<span id="cn-via">${r.via}</span>`]])}
  <div class="ac-alert ac-alert--${r.full ? 'success' : 'info'}" role="status">${ic(r.full ? 'check' : 'info')}<div class="ac-alert__body">${r.full ? `Tienes devolución total hasta el ${largo(p.arrep)}: te devolvemos todo lo que pagaste.` : `La devolución total era hasta el ${largo(p.arrep)}. Te devolvemos todo lo abonado, menos el cargo retenido.`} La devolución se inicia a más tardar el ${largo(r.inicio)} y va al mismo medio con que pagaste.</div></div>
  ${avisoYappyPend(p, 'Si cancelas tu plan')}
  <p class="ac-help">Al cancelar se anulan las cuotas que faltan${p.kind === 'evento' ? ' y el boleto deja de estar apartado a tu nombre' : ''}. Esto no se puede deshacer.</p>
  <div class="p-row"><button class="ac-btn ac-btn--danger" type="button" data-act="cancelar-plan" data-id="${p.id}">Cancelar mi plan</button><a class="ac-btn ac-btn--secondary ac-btn--plain" href="#c-plan">Mantener mi plan</a></div></div></div></main>`; };

/* ---------- Abonos (tarjeta y Yappy) y comercio ante el banco (v1) ----------
   Las reglas viven en el servidor (acuotas/motor/abonos.py). Aquí solo se calcula la vista previa con el mismo
   reparto, en centavos, para que el comprador vea su calendario nuevo antes de confirmar. El servidor valida y aplica:
   POST /v1/mis/planes/{id}/abonos {monto, medio}. Yappy: la solicitud queda «pendiente_confirmacion» hasta que el riel
   (o operación) la confirma; vence a las 24 h. Cada evento dice quién cobra ante el banco: el comercio o el promotor. */
const ABONO_MIN = 5;
const cts = v => Math.round((v || 0) * 100);
const AB = {id: null, m: '', medio: 'tarjeta', err: ''};
const motivoNoAbono = p => sub(p) ? 'Las suscripciones no admiten abonos: se cobran cada mes.' : !viva(p) ? 'Este plan ya no recibe abonos.' : p.dispute ? 'Los cobros de este plan están en pausa por un contracargo.' : p.choice === 'pendiente' ? 'Primero elige si mantienes tu plan o pides la devolución.' : saldo(p) <= 0 ? 'Este plan no tiene saldo por pagar.' : '';
const admiteAbono = p => !!p && !motivoNoAbono(p);
/* Mínimo US$5 (o el saldo, si es menor); en mora, al menos la cuota vencida. Máximo: el saldo. */
const limAbono = p => { if (!admiteAbono(p)) return null; const s = cts(saldo(p)), f = fallida(p); let mn = Math.min(ABONO_MIN * 100, s); if (f) mn = Math.max(mn, cts(mc(p, f))); return {min: Math.min(mn, s) / 100, max: s / 100}; };
/* Primero la cuota fallida; después desde la última hacia atrás. Una cuota cubierta queda pagada; si no, se reduce
   y el abono se reparte entre precio y cargo en la proporción de la cuota (redondeo a la mitad hacia arriba). */
const repartoAbono = (p, monto) => { let a = cts(monto); const fi = p.cuotas.findIndex(c => c.st === 'fallida'), out = [];
  const orden = (fi >= 0 ? [fi] : []).concat(p.cuotas.map((c, k) => k).reverse().filter(k => k !== fi && p.cuotas[k].st === 'pendiente'));
  for (const k of orden) { if (a <= 0) break; const mC = cts(p.cuotas[k].m), gC = cts(cgOf(p, k)), t = mC + gC; if (t <= 0) continue;
    if (a >= t) { out.push({i: k, m: mC, cg: gC, completa: true}); a -= t; continue; }
    let g = Math.min(Math.floor((2 * a * gC + t) / (2 * t)), gC), mm = a - g; if (mm > mC) { mm = mC; g = a - mC; }
    out.push({i: k, m: mm, cg: g, completa: false}); a = 0; }
  return out; };
/* Monto que escribe el comprador: acepta «$», «B/.», «US$» o «USD» al inicio, espacios y coma de miles («1,250.50»); rechaza notación
   científica («1e2»), coma decimal («20,50») y más de 2 decimales (no se redondea a escondidas). */
const leerAbono = v => { let x = String(v == null ? '' : v).replace(/\s+/g, '').replace(/^(B\/\.?|USD|US\$|\$)/i, '');
  if (!x) return {v: null, err: ''};
  if (/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(x)) x = x.replace(/,/g, '');
  if (!/^(\d+(\.\d*)?|\.\d+)$/.test(x)) return {v: null, err: /^\d+,\d{1,2}$/.test(x) ? 'Usa punto para los centavos, por ejemplo 20.50.' : 'Escribe solo el monto en números, por ejemplo 25.00.'};
  if (/\.\d{3,}$/.test(x)) return {v: null, err: 'Escribe como máximo dos decimales (los centavos).'};
  return {v: Math.round(Number(x) * 100) / 100, err: ''}; };
const montoAb = v => leerAbono(v).v;
const errFormato = v => leerAbono(v).err;
const errAbono = (p, v) => { const no = motivoNoAbono(p); if (no) return no; const lm = leerAbono(v); if (lm.err) return lm.err; const m = lm.v; if (!(m > 0)) return 'Escribe el monto del abono.';
  const l = limAbono(p); if (cts(m) < cts(l.min) || cts(m) > cts(l.max)) return l.min === l.max ? 'El abono es de ' + usd(l.max) + ': es lo que queda por pagar.' : fallida(p) ? 'Abona entre ' + usd(l.min) + ' (tu cuota vencida) y ' + usd(l.max) + '.' : 'Abona entre ' + usd(l.min) + ' y ' + usd(l.max) + '.';
  return errResto(p, m); };
/* Lo que queda después del abono no puede ser menor que el mínimo (US$5): o deja al menos $5, o paga todo el saldo.
   El servidor responde lo mismo con 422 «resto_menor_al_minimo». */
const maxConResto = p => { const l = limAbono(p); return l ? (cts(l.max) - ABONO_MIN * 100) / 100 : 0; };
const errResto = (p, m) => { const l = limAbono(p); if (!l) return ''; const resto = cts(l.max) - cts(m); if (resto <= 0 || resto >= ABONO_MIN * 100) return '';
  const x = maxConResto(p); return 'Con ' + usd(m) + ' te quedarían ' + usd(resto / 100) + ' por pagar, menos que el mínimo de ' + usd(ABONO_MIN) + '. ' + (cts(x) >= cts(l.min) ? 'Abona ' + usd(x) + ' o paga el saldo de ' + usd(l.max) + '.' : 'Paga el saldo de ' + usd(l.max) + '.'); };
const abiertas = p => p.cuotas.filter(c => c.st === 'pendiente' || c.st === 'fallida');
/* El plan como quedaría con el abono (no cambia S). */
const previaAbono = (p, monto) => { const q = clone(p), partes = repartoAbono(q, monto);
  partes.forEach(pt => { const c = q.cuotas[pt.i];
    if (pt.completa) { c.st = 'pagada'; c.pf = hoy; return; }
    const g0 = cts(cgOf(q, pt.i)); c.m = (cts(c.m) - pt.m) / 100; c.cg = (g0 - pt.cg) / 100; c.am = (cts(c.am) + pt.m) / 100; c.acg = (cts(c.acg) + pt.cg) / 100; });
  q.status = q.cuotas.every(c => c.st === 'pagada') ? 'completado' : fallida(q) ? 'mora' : 'activo';
  const a0 = abiertas(p), a1 = abiertas(q);
  return {q, partes, monto: cts(monto) / 100, saldo0: saldo(p), saldo1: saldo(q), n0: a0.length, n1: a1.length, fin0: a0.length ? a0[a0.length - 1].f : null, fin1: a1.length ? a1[a1.length - 1].f : null, completa: !a1.length, saleDeMora: !!fallida(p) && !fallida(q)}; };
/* La solicitud de Yappy sin confirmar: de p.yappy o de p.yappy_pendiente {ref, monto, vence, cuenta} (servidor, ronda 4). */
const yappyPend = p => { const y = (p.yappy || []).find(z => z.st === 'pendiente_confirmacion') || (p.yappy_pendiente && typeof p.yappy_pendiente === 'object' && p.yappy_pendiente.ref ? p.yappy_pendiente : null);
  return y && y.m == null && y.monto != null ? Object.assign({}, y, {m: y.monto}) : y; };
/* Aviso antes de pagar el saldo o cancelar con una solicitud de Yappy sin confirmar: no la pagues; si ya la pagaste, se devuelve. */
const avisoYappyPend = (p, si) => { const y = viva(p) ? yappyPend(p) : null; if (!y) return '';
  return `<div class="ac-alert ac-alert--warning" role="status" id="yappy-pend-aviso">${ic('alert')}<div class="ac-alert__body"><span class="ac-alert__title">Tienes un pago con Yappy por ${usd(y.m)} sin confirmar (${esc(y.ref)})</span>${esc(si)}, no lo pagues; si ya lo pagaste, te lo devolvemos por Yappy.</div></div>`; };
/* Yappy solo si el comercio tiene cuenta (plan.yappy_disponible); en la demo, salvo que el servidor diga que no. */
const yappyOk = p => PROD ? p.yappy_disponible === true : p.yappy_disponible !== false;
const YST = {pendiente_confirmacion: ['warning', 'clock', 'Por confirmar'], confirmada: ['success', 'check', 'Confirmado'], rechazada: ['critical', 'x', 'Rechazado'], vencida: ['neutral', 'clock', 'Vencido'], anulada: ['neutral', 'x', 'Anulado']};
const yBadge = y => badge(...(YST[y.st] || ['neutral', 'info', y.st])) + (y.tarde ? `<span class="ac-help u-block">Registrado tarde (había vencido)</span>` : '');
/* Ronda 6: lo que hay que devolver por Yappy de un pago (excedente o pago que llegó con el plan cerrado): pendiente hasta que operación registre la devolución. */
const yDevTxt = y => !y.dev ? '' : y.dev_st === 'devuelto' ? 'Devueltos ' + usd(y.dev) + ' por Yappy' + (y.dev_fc ? ' el ' + largo(y.dev_fc) : '') : 'Por devolver ' + usd(y.dev) + ' por Yappy';
/* Ronda 7: el vencimiento de un pago con Yappy en un solo formato, el del servidor (abonos.vence_txt): «16/12/2026 a las 3:32 a. m.»
   (hora de Panamá, UTC−5, sin horario de verano). Sin hora (reloj fijo de la demo): «16/12/2026». */
const fhPanama = v => { const x = new Date(typeof v === 'number' ? (v < 1e12 ? v * 1000 : v) : v); if (isNaN(x)) return '';
  const t = new Date(x.getTime() - 5 * 3600e3), h = t.getUTCHours(), f = t.getUTCFullYear() + '-' + String(t.getUTCMonth() + 1).padStart(2, '0') + '-' + String(t.getUTCDate()).padStart(2, '0');
  return largo(f) + ' a las ' + (h % 12 || 12) + ':' + String(t.getUTCMinutes()).padStart(2, '0') + (h < 12 ? ' a. m.' : ' p. m.'); };
const yVence = y => !y ? '' : y.vence_txt || (y.vence_en ? fhPanama(y.vence_en) : y.vence ? largo(y.vence) : '');
/* Antes de pedirlo (formulario y diálogo): en producción vence 24 h después de pedirlo; se dice con la misma fecha y hora. */
const yVenceNuevo = () => PROD ? fhPanama(Date.now() + 864e5) : '';
/* Un QR de muestra (no se escanea): tres esquinas de QR y puntos sacados de la referencia. */
const qrSvg = t => { const n = 25; let h = 2166136261; const bit = (x, y) => { h ^= (x * 31 + y * 17 + t.charCodeAt((x + y) % t.length)); h = Math.imul(h, 16777619) >>> 0; return h & 1; };
  const fin = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
  const ojo = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => { const i = x - a, j = y - b; return i >= 0 && i < 7 && j >= 0 && j < 7 && (i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4)); });
  let r = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (fin(x, y) ? ojo(x, y) : bit(x, y)) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  return `<svg class="p-qr" viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="Código QR de Yappy para la referencia ${esc(t)}" shape-rendering="crispEdges">${r}</svg>`; };

/* ---------- Comprador: abonar ---------- */
const chipsAbono = (p, l) => { const n = prox(p), ab = abiertas(p), ult = ab.length ? ab[ab.length - 1] : null, xs = [];
  if (n) xs.push([fallida(p) ? 'Tu cuota vencida' : 'Tu próxima cuota', mc(p, n)]); if (ult && ult !== n) xs.push(['Tu última cuota', mc(p, ult)]); xs.push(['Todo el saldo', l.max]);
  const vis = []; xs.forEach(x => { if (cts(x[1]) >= cts(l.min) && cts(x[1]) <= cts(l.max) && !errResto(p, x[1]) && !vis.some(v => cts(v[1]) === cts(x[1]))) vis.push(x); });
  return `<div class="p-chips" role="group" aria-label="Montos sugeridos">${vis.map(x => `<button class="ac-chip" type="button" data-act="ab-monto" data-v="${x[1].toFixed(2)}" aria-pressed="${cts(montoAb(AB.m)) === cts(x[1])}">${x[0]} · ${usd(x[1])}</button>`).join('')}</div>`; };
const prevAbonoHtml = p => { const err = AB.m === '' ? '' : errAbono(p, AB.m);
  const ult = abiertas(p).slice(-1)[0];
  if (AB.m === '' || err) return `<div class="ac-card ac-stack"><div class="ac-card__head"><h2>Tu calendario hoy</h2></div>${moods(p)}${kv([['Te queda por pagar', usd(saldo(p))], ['Cuotas por pagar', String(abiertas(p).length)], ult.f < hoy ? ['Venció el', largo(ult.f)] : ['Terminas el', largo(ult.f)]])}<p class="ac-help">${err ? esc(err) + ' Con un monto válido ves aquí cómo queda tu calendario.' : 'Escribe un monto para ver cómo queda tu calendario antes de confirmar.'}</p></div>`;
  const v = previaAbono(p, montoAb(AB.m)), cambios = v.partes.slice().sort((a, b) => a.i - b.i).map(pt => { const c = p.cuotas[pt.i], antes = mc(p, c), desp = pt.completa ? 0 : r2(antes - (pt.m + pt.cg) / 100);
    return `<li><span><b>${pt.i === p.cuotas.length - 1 ? 'Última cuota' : 'Cuota ' + (pt.i + 1)} · ${largo(c.f)}</b><span class="ac-help">${pt.completa ? 'Queda pagada' : 'Baja de ' + usd(antes) + ' a ' + usd(desp)}</span></span><strong class="u-val">${usd((pt.m + pt.cg) / 100)}</strong></li>`; }).join('');
  return `<div class="ac-card ac-stack" data-saldo="${v.saldo1.toFixed(2)}" data-abiertas="${v.n1}"><div class="ac-card__head"><h2>Así queda tu plan</h2>${v.completa ? badge('success', 'check', 'Plan completo') : v.saleDeMora ? badge('success', 'check', 'Sales de la cuota vencida') : badge('next', 'calendar', v.n1 < v.n0 ? 'Terminas antes' : 'Cuota más baja')}</div>
   ${moods(v.q)}
   ${kv([['Abonas', usd(v.monto), AB.medio === 'yappy' ? 'Con Yappy, cuando confirmes el pago en tu app' : 'Con tu ' + esc(p.card)], ['Te queda por pagar', usd(v.saldo1), 'Antes ' + usd(v.saldo0)], ['Cuotas por pagar', String(v.n1), 'Antes ' + v.n0], v.fin1 ? ['Terminas el', largo(v.fin1), v.fin1 !== v.fin0 ? 'Antes el ' + largo(v.fin0) : 'Tu última cuota baja'] : ['Plan', 'Completo', p.kind === 'evento' ? 'Recibes tu boleto' : p.kind === 'producto' ? 'Recibes tu compra' : 'Sin cuotas pendientes']])}
   <h3 class="ac-label">A qué cuotas va tu abono</h3><ul class="ac-paylist">${cambios}</ul>
   <details class="u-pol"><summary>Ver el calendario completo</summary>${timeline(v.q, true)}</details></div>`; };
const btnAbono = p => { const m = montoAb(AB.m), ok = AB.m !== '' && !errAbono(p, AB.m); return ok ? (AB.medio === 'yappy' ? 'Pagar ' + usd(m) + ' con Yappy' : 'Abonar ' + usd(m)) : 'Abonar'; };
V['c-abonar'] = () => { if (!S.me) return V['c-entrar'](); if (planAjeno()) return vistaAjeno(); const p = mios().find(x => x.id === S.sel); if (!p) return V['c-planes']();
  const atras = `<nav aria-label="Ruta"><a class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" href="#c-plan">${ic('chevron-left', 1)}Volver al plan</a></nav>`, l = limAbono(p), yp = yappyPend(p);
  if (!l) return header('planes') + `<main class="ac-site">${atras}<div class="ac-empty">${mascot('sonrisa')}<div><h1 class="ac-empty__title">Este plan no recibe abonos</h1><p>${motivoNoAbono(p)}</p></div><a class="ac-btn ac-btn--primary" href="#c-plan">Volver al plan</a></div></main>`;
  if (AB.id !== p.id) Object.assign(AB, {id: p.id, m: '', medio: 'tarjeta', err: ''});
  if (AB.medio === 'yappy' && !yappyOk(p)) AB.medio = 'tarjeta';
  const valido = AB.m !== '' && !errAbono(p, AB.m);
  const f = fallida(p);
  return header('planes') + `<main class="ac-site">${atras}<div class="p-one ac-stack"><div class="ac-card ac-stack"><div class="ac-card__head"><h1 class="u-h2">Abona a tu plan</h1></div>
  <p>${esc(p.title)} · ${escSP(p.merchant)}. Lo que abones baja tus últimas cuotas, así terminas antes. ${f ? 'Primero cubre tu cuota vencida de ' + usd(mc(p, f)) + '.' : 'Si cubres una cuota completa, queda pagada.'}</p>
  <div id="ab-yp">${ypAbonoHtml(p)}</div>
  <div class="ac-field"><label class="ac-label" for="ab-m">¿Cuánto quieres abonar?</label><input class="ac-input" id="ab-m" inputmode="decimal" autocomplete="off" placeholder="0.00" value="${esc(AB.m)}"${AB.err ? ' aria-invalid="true"' : ''} aria-describedby="ab-h ab-e"><span class="ac-help" id="ab-h">${l.min === l.max ? 'Queda ' + usd(l.max) + ': es lo que puedes abonar.' : 'Desde ' + usd(l.min) + (f ? ', tu cuota vencida,' : '') + ' hasta ' + usd(l.max) + ', todo tu saldo.' + (cts(l.max) > ABONO_MIN * 100 ? ' Si no lo pagas todo, deja al menos ' + usd(ABONO_MIN) + ' por pagar.' : '')}</span><span class="ac-error" id="ab-e"${AB.err ? '' : ' hidden'}>${ic('alert', 1)}<span>${esc(AB.err)}</span></span></div>
  ${chipsAbono(p, l)}
  <fieldset class="ac-stack p-medios"><legend class="ac-label">¿Cómo pagas?</legend>
   <label class="ac-payopt"><input type="radio" name="ab-medio" value="tarjeta"${AB.medio === 'tarjeta' ? ' checked' : ''}>${ic('card')}<span class="p-medio"><b>Tu tarjeta</b><small>${esc(p.card)} · se aplica en el acto</small></span></label>
   ${yappyOk(p) ? `<label class="ac-payopt"><input type="radio" name="ab-medio" value="yappy"${AB.medio === 'yappy' ? ' checked' : ''}${yp ? ' disabled' : ''}>${ic('dollar')}<span class="p-medio"><b>Yappy</b><small>${yp ? 'Ya tienes un pago pendiente' : 'A la cuenta Yappy de ' + esc(p.merchant) + (p.yappy_cuenta ? ' (' + esc(p.yappy_cuenta) + ')' : '') + (yVenceNuevo() ? ' · si lo pides ahora, vence el ' + yVenceNuevo() : ' · vence en 24 horas')}</small></span></label>` : ''}</fieldset></div>
  <section id="ab-prev" aria-live="polite" aria-label="Vista previa del abono">${prevAbonoHtml(p)}</section>
  <div class="p-row"><button class="ac-btn ac-btn--accent ac-btn--lg" type="button" id="ab-ok" data-act="abonar" data-id="${p.id}"${valido ? '' : ' disabled'}>${btnAbono(p)}</button><a class="ac-btn ac-btn--ghost ac-btn--plain" href="#c-plan">Volver</a></div>
  <p class="ac-help">El cargo por servicio de cuotas baja en la misma proporción que tu cuota. Lo que abones no se cobra otra vez a tu tarjeta.</p></div></main>`; };
/* Al escribir el monto solo se repinta la vista previa: el campo no pierde el foco. */
const mostrarErrAbono = (txt, foco) => { AB.err = txt || ''; const e = document.getElementById('ab-e'), i = document.getElementById('ab-m');
  if (e) { e.hidden = !AB.err; const t = e.querySelector('span:last-child'); if (t) t.textContent = AB.err; }
  if (i) { if (AB.err) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); if (foco) i.focus(); } };
/* Ronda 6: con un Yappy sin confirmar, abonar con tarjeta TODO el saldo es como «Pagar el saldo»: el mismo aviso (no pagues el Yappy; si ya lo
   pagaste, se devuelve). Con un abono menor, el Yappy sigue: págalo o espera a que venza. */
const abonoTodo = p => AB.medio === 'tarjeta' && AB.m !== '' && !Number.isNaN(montoAb(AB.m)) && cts(montoAb(AB.m)) >= cts(saldo(p));
/* Ronda 7: un abono con tarjeta que deja el saldo por debajo del Yappy pendiente: si después paga el Yappy, sobra y se devuelve
   (el servidor lo dice como «yappy_excede»). {y, resto, dev} o null. */
const yappyExcede = (p, m) => { const yp = yappyPend(p); if (!yp || AB.medio !== 'tarjeta' || !(m > 0)) return null; const resto = cts(saldo(p)) - cts(m);
  return resto > 0 && cts(yp.m) > resto ? {y: yp, resto: resto / 100, dev: (cts(yp.m) - resto) / 100} : null; };
const avisoYappyExcede = x => `<div class="ac-alert ac-alert--warning" role="status" id="yappy-excede">${ic('alert')}<div class="ac-alert__body"><span class="ac-alert__title">Tu Yappy de ${usd(x.y.m)} es mayor que lo que te quedará (${usd(x.resto)})</span>Si lo pagas, se aplican ${usd(x.resto)} a tu plan y te devolvemos ${usd(x.dev)} por Yappy. Si no lo pagas, vence ${yVence(x.y) ? 'el ' + esc(yVence(x.y)) + ' ' : ''}y no se cobra nada.</div></div>`;
const ypAbonoHtml = p => { const yp = yappyPend(p); if (!yp) return ''; if (abonoTodo(p)) return avisoYappyPend(p, 'Si pagas todo el saldo con tarjeta');
  { const x = AB.m !== '' && !errAbono(p, AB.m) ? yappyExcede(p, montoAb(AB.m)) : null; if (x) return avisoYappyExcede(x); }
  return `<div class="ac-alert ac-alert--warning" role="status">${ic('clock')}<div class="ac-alert__body"><span class="ac-alert__title">Tienes un pago con Yappy por ${usd(yp.m)} sin confirmar</span>Págalo en tu app de Yappy o espera a que venza${yVence(yp) ? ' (vence el ' + esc(yVence(yp)) + ')' : ''} para pedir otro. Si con tarjeta abonas todo el saldo, no pagues el de Yappy.<div class="p-row p-gap"><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#c-yappy">Ver la referencia</a></div></div></div>`; };
const refrescarAbono = rango => { const p = plan(AB.id); if (!p) return; const yb = document.getElementById('ab-yp'); if (yb) { const h = ypAbonoHtml(p); if (yb.dataset.h !== h) { yb.innerHTML = h; yb.dataset.h = h; } } const pr = document.getElementById('ab-prev'), ok = document.getElementById('ab-ok'), err = AB.m === '' ? '' : errAbono(p, AB.m);
  if (pr) pr.innerHTML = prevAbonoHtml(p); if (ok && !document.body.hasAttribute('data-ocupado')) { ok.textContent = btnAbono(p); ok.disabled = !!(AB.m === '' || err); }
  mostrarErrAbono(rango || errFormato(AB.m) ? err : '');
  document.querySelectorAll('[data-act=ab-monto]').forEach(b => b.setAttribute('aria-pressed', String(cts(montoAb(AB.m)) === cts(precio(b.dataset.v))))); };
document.addEventListener('input', e => { if (e.target.id === 'ab-m') { AB.m = e.target.value.trim(); refrescarAbono(false); } });
document.addEventListener('change', e => { if (e.target.id === 'ab-m') refrescarAbono(true); if (e.target.name === 'ab-medio') { AB.medio = e.target.value; refrescarAbono(!!AB.err); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'ab-m') { e.preventDefault(); const p = plan(AB.id), err = p ? (AB.m === '' ? 'Escribe el monto del abono.' : errAbono(p, AB.m)) : '';
  if (err) { mostrarErrAbono(err, true); return; } const b = document.getElementById('ab-ok'); if (b) b.click(); } });

/* El abono va al servidor; si lo rechaza por el monto (422, p. ej. «resto_menor_al_minimo»), el error queda junto al campo. */
const abonarSrv = async (p, ruta, cuerpo, destino) => { const r = typeof llamar === 'function' ? await llamar('POST', ruta, cuerpo) : await servidor('POST', ruta, cuerpo).then(j => j ? {j} : {e: {}});
  if (r.e) { if (!r.e.http && !r.e.mensaje) return;
    if (r.e.http === 422) { AB.err = r.e.codigo === 'resto_menor_al_minimo' ? (errResto(p, cuerpo.monto) || errorTxt(r.e)) : errorTxt(r.e); draw(); setTimeout(() => { const i = document.getElementById('ab-m'); if (i) { i.focus(); i.setAttribute('aria-invalid', 'true'); } }, 0); return; }
    toast(r.e.http === 402 ? 'Tu banco no aprobó el abono' : 'No se pudo abonar', errorTxt(r.e), 'critical'); draw(); return; }
  if (typeof llamar === 'function' && Array.isArray(r.j.toast) && r.j.toast[0]) toast(r.j.toast[0], r.j.toast[1] || '', r.j.toast[2] || 'success');
  AB.m = ''; AB.err = ''; save(); go(destino); };

/* ---------- Comprador: pagar con Yappy ----------
   En producción no hay QR: Yappy no da uno por solicitud. Se paga con «Enviar» a la cuenta del comercio, por el monto
   exacto y con la referencia en el mensaje; operación (o Yappy, cuando avise) lo confirma con esa referencia. */
const yappyPasos = (p, y) => { const cuenta = y.cuenta || p.yappy_cuenta || '', para = y.beneficiario || p.merchant;
  return `<p>Paga ${usd(y.m)} desde tu app de Yappy a ${esc(para)}. Escribe la referencia en el mensaje: así sabemos que es tu abono. Cuando confirmemos el pago, se aplica solo a tu plan.</p>
   <div class="ac-stack p-ydatos">${cuenta ? `<div class="ac-field"><span class="ac-label">Cuenta de Yappy de ${esc(para)}</span>${copiable('y-cuenta', cuenta)}</div>` : ''}
    <div class="ac-field"><span class="ac-label">Monto exacto</span>${copiable('y-monto', y.m.toFixed(2))}</div>
    <div class="ac-field"><span class="ac-label">Referencia para el mensaje</span>${copiable('y-ref', y.ref)}</div>
    ${kv([['Vence', 'El ' + esc(yVence(y)), 'Si no pagas, no se cobra nada']])}</div>
   <ol class="p-pasos"><li>Abre tu app de Yappy.</li><li>Toca <b>Enviar</b>.</li><li>Busca ${cuenta ? `<b>${esc(cuenta)}</b>` : 'la cuenta de ' + esc(para)}.</li><li>Escribe el monto: <b>${usd(y.m)}</b>, exacto.</li><li>En el mensaje, escribe la referencia <b class="ac-num p-nowrap">${esc(y.ref)}</b> y envía.</li></ol>
   <p class="ac-help">Cuando confirmemos tu pago en Yappy, esta pantalla cambia sola y te llega el comprobante. Si pagas otro monto o sin la referencia, puede tardar más en aplicarse.</p><div class="p-row"><a class="ac-btn ac-btn--primary" href="#c-plan">Volver al plan</a></div>`; };
V['c-yappy'] = () => { if (!S.me) return V['c-entrar'](); if (planAjeno()) return vistaAjeno(); const p = mios().find(x => x.id === S.sel); if (!p) return V['c-planes']();
  const ys = p.yappy || [], y = yappyPend(p) || ys[ys.length - 1], atras = `<nav aria-label="Ruta"><a class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" href="#c-plan">${ic('chevron-left', 1)}Volver al plan</a></nav>`;
  if (!y) return header('planes') + `<main class="ac-site">${atras}<div class="ac-empty">${mascot('sonrisa')}<div><h1 class="ac-empty__title">No tienes pagos con Yappy en este plan</h1><p>Puedes abonar con Yappy desde tu plan.</p></div><a class="ac-btn ac-btn--primary" href="#c-abonar">Abonar a tu plan</a></div></main>`;
  const pend = y.st === 'pendiente_confirmacion' && viva(p);
  return header('planes') + `<main class="ac-site">${atras}<div class="p-one ac-stack"><div class="ac-card ac-stack"><div class="ac-card__head"><h1 class="u-h2">${pend ? 'Paga con Yappy' : 'Tu pago con Yappy'}</h1>${yBadge(!pend && y.st === 'pendiente_confirmacion' ? {st: 'anulada'} : y)}</div>
  ${pend ? (PROD ? yappyPasos(p, y) : `<p>Abre Yappy y paga ${usd(y.m)} a ${escSP(y.beneficiario || p.merchant)}. ${y.cuenta ? `Busca <b>${esc(y.cuenta)}</b> y escribe la referencia.` : 'Escribe la referencia.'} Cuando Yappy lo confirme, tu abono se aplica solo.</p>
   <div class="p-yappy">${qrSvg(y.ref)}<div class="ac-stack">${kv([['Referencia', `<span class="ac-num" id="y-ref">${esc(y.ref)}</span>`], ['Monto', usd(y.m)], ['Para', esc(y.beneficiario || p.merchant), esc(y.cuenta || '')], ['Vence', 'El ' + esc(yVence(y)), 'Si no pagas, no se cobra nada']])}</div></div>
   <div class="ac-alert ac-alert--info" role="note">${ic('info')}<div class="ac-alert__body"><span class="ac-alert__title">Demostración</span>Aquí no hay Yappy de verdad y el código de arriba es solo una muestra: no se escanea. El botón hace lo que haría tu app al pagar.</div></div>
   <div class="p-row"><button class="ac-btn ac-btn--accent ac-btn--lg" type="button" data-act="yappy-simular" data-id="${p.id}" data-ref="${esc(y.ref)}">Simular pago en Yappy</button><a class="ac-btn ac-btn--ghost ac-btn--plain" href="#c-plan">Lo pago después</a></div>`)
   : kv([['Referencia', esc(y.ref)], ['Monto', usd(y.m)], y.st === 'confirmada' ? ['Se aplicó a tu plan', y.dev && !y.aplicado ? 'Nada' : usd(y.aplicado || 0), y.dev ? (y.dev_st === 'devuelto' ? 'Te devolvimos ' : 'Te devolvemos ') + usd(y.dev) + ' por Yappy' : ''] : ['Resultado', y.st === 'vencida' ? 'Venció el ' + esc(yVence(y)) : y.st === 'anulada' || y.st === 'pendiente_confirmacion' ? 'Anulado: tu plan ya no recibe abonos' : esc(y.motivo || 'Rechazado'), 'No se cobró nada']]) + `<div class="p-row"><a class="ac-btn ac-btn--primary" href="#c-plan">Volver al plan</a>${admiteAbono(p) ? '<a class="ac-btn ac-btn--ghost ac-btn--plain" href="#c-abonar">Abonar otra vez</a>' : ''}</div>`}
  </div></div></main>`; };


/* ---------- Comercio ante el banco ---------- */
const morDe = e => e && e.mor === 'promotor' ? {tipo: 'promotor', nombre: e.promotor, afil: e.mor_afil || '', riel: e.mor_riel || ''} : (m => ({tipo: 'comercio', nombre: e ? e.merchant : '', afil: m ? m.afil || '' : '', riel: m ? m.riel || '' : ''}))(e && S.merchants.find(x => x.name === e.merchant));
const morTxt = e => { const x = morDe(e); return x.tipo === 'promotor' ? 'El promotor · ' + esc(x.nombre) : 'El comercio · ' + esc(x.nombre); };
const afilDe = p => (p.mor && p.mor.afil) || (p.ev && p.mor == null && morDe(evOf(p)).afil) || ((S.merchants.find(m => m.name === p.merchant) || {}).afil) || '';
const morDialog = (e, ruta) => { const x = morDe(e), m = S.merchants.find(y => y.name === e.merchant) || {};
  ask({title: 'Quién cobra ' + esc(e.title) + ' ante el banco', ok: 'Guardar',
    body: `<p class="ac-help">Los cobros salen con la afiliación de quien cobra ante el banco. Vale para los planes nuevos: los que existen siguen con la que aceptó cada comprador.</p>` +
      campo('mo-t', 'Cobra ante el banco', selectF('mo-t', 'mor', [['comercio', 'El comercio · ' + e.merchant + (m.afil ? ' · ' + m.afil : '')], ['promotor', 'El promotor · ' + e.promotor]], x.tipo), '') +
      campo('mo-a', 'Afiliación del promotor', inputF('mo-a', 'mor_afil', e.mor_afil || '', 'maxlength="40" autocomplete="off"'), 'Solo si cobra el promotor. Es el número de comercio que le da su banco.') +
      campo('mo-r', 'Pasarela del promotor', inputF('mo-r', 'mor_riel', e.mor_riel || '', 'maxlength="80"'), 'Opcional.'),
    check: v => v.mor === 'promotor' && !v.mor_afil ? 'Escribe la afiliación del promotor con su banco.' : '',
    run: (_, v) => servidor('PUT', ruta + enc(e.id) + '/mor', v.mor === 'promotor' ? {mor: 'promotor', mor_afil: v.mor_afil, mor_riel: v.mor_riel || undefined} : {mor: 'comercio'})}); };
const morCard = (p, ops) => { if (sub(p)) return ''; const x = p.mor || (p.ev ? morDe(evOf(p)) : morDe(null));
  return card('Ante el banco', kv([['Cobra', x.tipo === 'promotor' ? 'El promotor' : 'El comercio', esc(x.nombre || p.merchant)], ops ? ['Afiliación', esc(x.afil || afilDe(p) || '—'), esc(x.riel || '')] : null]) + `<p class="ac-help">Se fija al crear el plan: es con quien el comprador aceptó los cobros.</p>`); };

/* ---------- Conciliación por afiliación ---------- */
const porAfil = (ps, mes) => { const g = {}, fila = k => g[k] = g[k] || {afil: k, n: 0, tarjeta: 0, yappy: 0, c: 0, r: 0, quien: new Set()};
  ps.forEach(p => { const who = p.mor ? (p.mor.tipo === 'promotor' ? 'Promotor · ' : 'Comercio · ') + p.mor.nombre : 'Comercio · ' + p.merchant;
    p.intents.filter(x => x.ok && x.f.slice(0, 7) === mes).forEach(x => { const r = fila(x.afil || afilDe(p) || 'Sin afiliación'); r.n++; r.c += x.m; if (x.medio === 'yappy') r.yappy += x.m; else r.tarjeta += x.m; r.quien.add(who); });
    const rf = p.refund; if (rf && rf.st !== 'por_iniciar' && (rf.fi || rf.f).slice(0, 7) === mes) { const r = fila(afilDe(p) || 'Sin afiliación'); r.r += rf.m; r.quien.add(who); } });
  return Object.values(g).sort((a, b) => a.afil < b.afil ? -1 : 1); };
const tablaAfil = (ps, mes) => tabla([['Afiliación'], ['Cobra'], ['Cobros', 1], ['Tarjeta', 1], ['Yappy', 1], ['Cobrado', 1], ['Reembolsos', 1], ['Neto', 1]], porAfil(ps, mes).map(r => [`<span class="ac-num p-nowrap"><strong>${esc(r.afil)}</strong></span>`, [...r.quien].map(esc).join('<br>'), r.n, usd(r2(r.tarjeta)), usd(r2(r.yappy)), usd(r2(r.c)), usd(r2(r.r)), usd(r2(r.c - r.r))]), 'No hubo cobros este mes');
/* Cargo por servicio de cuotas cobrado en abonos que redujeron una cuota (las cuotas cubiertas ya cuentan con su fecha de pago). */
const cargoAbonos = (ps, mes) => r2(ps.reduce((t, p) => t + p.intents.filter(x => x.ok && x.tipo === 'abono' && x.f.slice(0, 7) === mes).reduce((a, x) => a + (x.det || []).filter(d => !d.completa).reduce((b, d) => b + d.cg, 0), 0), 0));

/* ---------- Operación: pagos con Yappy ---------- */
const yappys = () => S.plans.flatMap(p => (p.yappy || []).map(y => Object.assign({p}, y))).sort((a, b) => (a.st === 'pendiente_confirmacion' ? 0 : 1) - (b.st === 'pendiente_confirmacion' ? 0 : 1) || (a.f < b.f ? 1 : a.f > b.f ? -1 : (a.ref < b.ref ? 1 : -1)));
/* Ronda 7: devolución por Yappy pendiente (excedente o pago que llegó con el plan cerrado) hasta que operación la registre. */
const yDevPend = y => !!y.dev && y.dev_st !== 'devuelto' && y.st !== 'devuelta' && !y.devuelto;
/* Ronda 7: la pestaña por omisión es «Requieren acción»: por confirmar y por devolver. */
V['o-yappy'] = () => { const all = yappys(), pend = all.filter(y => y.st === 'pendiente_confirmacion'), devs = all.filter(yDevPend), accion = all.filter(y => y.st === 'pendiente_confirmacion' || yDevPend(y));
  if (!['accion', 'pend', 'dev', 'todos'].includes(S.f.oy)) S.f.oy = 'accion';
  const xs = S.f.oy === 'accion' ? accion : S.f.oy === 'pend' ? pend : S.f.oy === 'dev' ? devs : all, montoDev = r2(devs.reduce((t, y) => t + y.dev, 0))
  /* Ronda 8: las partes de Yappy de los reembolsos también se devuelven por Yappy: se cuentan aparte, con enlace a Reembolsos (donde se cierran). */
  const yR = typeof yRefPend === 'function' ? yRefPend() : [], montoR = r2(yR.reduce((t, x) => t + x[1].m, 0)), enReemb = yR.length ? `<a class="p-y-reemb" href="#o-reembolsos">y ${yR.length} en Reembolsos · ${usd(montoR)}</a>` : '';
  return shell('o-yappy', head('Pagos con Yappy', 'Abonos que los compradores pagan con Yappy. Llegan por confirmar: se aplican al plan cuando Yappy avisa el pago, o cuando operación lo confirma con el extracto. Si nadie paga en 24 horas, vencen solos.') +
 `<div class="ac-grid ac-grid--kpi">${stat('clock', 'Por confirmar', pend.length, pend.length ? usd(r2(pend.reduce((t, y) => t + y.m, 0))) + ' en total' : 'Ninguno pendiente')}${stat('check', 'Confirmados', all.filter(y => y.st === 'confirmada').length, usd(r2(all.filter(y => y.st === 'confirmada').reduce((t, y) => t + (y.aplicado || 0), 0))) + ' aplicados a planes')}${stat('x', 'Rechazados', all.filter(y => y.st === 'rechazada').length, 'No se cobró nada')}${stat('refresh', 'Por devolver', devs.length, (devs.length ? usd(montoDev) + ' a devolver por Yappy' : 'Ninguna devolución pendiente') + (enReemb ? '<span class="u-block">' + enReemb + '</span>' : ''))}${stat('calendar', 'Vencidos', all.filter(y => y.st === 'vencida').length, 'Sin pago en 24 horas. Si el comercio sí lo recibió, regístralo tarde')}</div>
 <div class="ac-filterbar">${seg('oy', [['accion', 'Requieren acción · ' + accion.length], ['pend', 'Por confirmar · ' + pend.length], ['dev', 'Por devolver: ' + devs.length + (devs.length ? ' · ' + usd(montoDev) : '')], ['todos', 'Todos · ' + all.length]], 'Vista')}</div>
 ${yR.length && ['accion', 'dev'].includes(S.f.oy) ? `<div class="ac-alert ac-alert--info" role="status" id="oy-reemb">${ic('info')}<div class="ac-alert__body"><span class="ac-alert__title">Además, ${yR.length === 1 ? '1 devolución' : yR.length + ' devoluciones'} por Yappy de reembolsos · ${usd(montoR)}</span>Son la parte pagada con Yappy de un plan cancelado: se cierran en Reembolsos con la referencia de la devolución.</div><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#o-reembolsos">Ir a Reembolsos</a></div>` : ''}
 <div class="ac-tablewrap">${tabla([['Referencia'], ['Comprador'], ['Afiliación'], ['Monto', 1], ['Vence'], ['Estado'], ['']], xs.map(y => [`<span class="ac-num p-nowrap">${esc(y.ref)}</span><span class="ac-help u-block">${largo(y.f)}</span>`, `<a href="#o-plan" data-sel="${y.p.id}"><strong>${esc(y.p.buyer)}</strong></a><span class="ac-help u-block">${esc(y.p.title)} · ${esc(y.p.merchant)}</span>`, `<span class="ac-num p-nowrap">${esc(y.afil || afilDe(y.p))}</span>`, usd(y.m) + (y.dev ? `<span class="ac-help u-block">${yDevTxt(y)}</span>` : ''), yVence(y), yBadge(y) + (y.motivo ? `<span class="ac-help u-block">${esc(y.motivo)}</span>` : '') + (yDevPend(y) ? `<span class="u-block">${badge('warning', 'clock', 'Devolución pendiente')}</span>` : ''),
   y.st === 'pendiente_confirmacion' ? `<span class="p-row u-tight"><button class="ac-btn ac-btn--primary ac-btn--sm" type="button" data-act="o-yappy-ok" data-ref="${esc(y.ref)}">Confirmar</button><button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-act="o-yappy-no" data-ref="${esc(y.ref)}">Rechazar</button></span>`
   : y.st === 'vencida' ? `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="o-yappy-tarde" data-ref="${esc(y.ref)}" aria-label="Registrar tarde el pago con Yappy ${esc(y.ref)} de ${esc(y.p.buyer)}">Registrar pago tarde</button>`
   : yDevPend(y) ? `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="o-yappy-dev" data-ref="${esc(y.ref)}" aria-label="Registrar la devolución por Yappy a ${esc(y.p.buyer)}">Registrar devolución</button>` : '']), S.f.oy === 'accion' ? 'Nada por hacer: no hay pagos con Yappy por confirmar ni devoluciones pendientes' : S.f.oy === 'pend' ? 'No hay pagos con Yappy por confirmar' : S.f.oy === 'dev' ? 'No hay devoluciones por Yappy pendientes' : 'Todavía no hay pagos con Yappy')}</div>
 <p class="ac-help">Confirma un pago solo si lo ves en el extracto de Yappy del comercio, con su referencia. ${PROD ? 'Mientras Yappy no avise solo, cada confirmación es manual y queda con tu usuario.' : 'En la demo, Yappy es simulado.'}</p>`, 1); };
/* Ronda 8: un pago confirmado que no se aplicó (o del que sobró) no dice «$0.00 aplicado»: dice que se recibió sin aplicar y si ya se devolvió. */
const yAplicado = y => { if (y.aplicado == null) return ''; if (!y.dev) return usd(y.aplicado);
  const dv = yDevPend(y) ? 'por devolver ' + usd(y.dev) : 'devuelto ' + usd(y.dev) + (y.dev_fc ? ' el ' + largo(y.dev_fc) : '');
  return y.aplicado ? usd(y.aplicado) + `<span class="ac-help u-block p-y-dev">Sobraron ${usd(y.dev)} · ${dv}</span>` : `<span class="p-y-dev">Recibido sin aplicar · ${dv}</span>`; };
const yappyTabla = p => (p.yappy || []).length ? `<div class="ac-tablewrap p-tw-compacta"><div class="ac-tablewrap__bar"><div><h2>Pagos con Yappy</h2><span class="ac-help">Se aplican como abono al confirmarse</span></div></div>${tabla([['Solicitado'], ['Referencia'], ['Monto', 1], ['Aplicado', 1], ['Estado']], p.yappy.slice().reverse().map(y => [largo(y.f), `<span class="ac-num p-nowrap">${esc(y.ref)}</span>`, usd(y.m), yAplicado(y), yBadge(y)]))}</div>` : '';


/* Ronda 8: «… a las 4:50 a. m.» ya termina en punto: no se añade otro («a. m..»). */
const conPunto = t => /\.\s*$/.test(t) ? t : t + '.';
const A_ABONOS = {
  'ab-monto': (p, a) => { AB.m = a.dataset.v; AB.err = ''; },
  abonar: p => { const err = AB.m === '' ? 'Escribe el monto del abono.' : errAbono(p, AB.m); if (err) { AB.err = err; setTimeout(() => { const i = document.getElementById('ab-m'); if (i) i.focus(); }, 0); return; } AB.err = ''; const m = montoAb(AB.m), ruta = '/v1/mis/planes/' + enc(p.id) + '/abonos';
    const v = previaAbono(p, m), queda = kv([['Te queda por pagar', usd(v.saldo1)], v.fin1 ? ['Tu última cuota', largo(v.fin1), v.n1 + (v.n1 === 1 ? ' cuota por pagar' : ' cuotas por pagar')] : ['Plan', 'Completo']]);
    /* Yappy: se confirma antes de crear la solicitud, como con la tarjeta. */
    if (AB.medio === 'yappy') { ask({title: 'Pagar con Yappy', body: `<p>Vas a pedir un pago de ${usd(m)} con Yappy a ${esc(p.merchant)}${p.yappy_cuenta ? ' (' + esc(p.yappy_cuenta) + ')' : ''} para ${esc(p.title)}. Después lo pagas en tu app de Yappy, con la referencia que te damos.</p>` + kv([['Tienes para pagarlo', '24 horas', yVenceNuevo() ? conPunto('Vence el ' + yVenceNuevo()) + ' Si no lo pagas, no se cobra nada' : 'Si no lo pagas, vence y no se cobra nada']]) + '<p class="ac-help">Cuando Yappy confirme el pago, así queda tu plan:</p>' + queda, ok: 'Pedir el pago con Yappy',
      run: () => abonarSrv(p, ruta, {monto: m, medio: 'yappy'}, 'c-yappy')}); return; }
    ask({title: 'Abonar a tu plan', body: `<p>Vas a abonar ${usd(m)} a ${esc(p.title)} con tu ${esc(p.card)}.</p>` + queda + (cts(m) >= cts(saldo(p)) ? avisoYappyPend(p, 'Si pagas todo el saldo con tarjeta') : (x => x ? avisoYappyExcede(x).replace('id="yappy-excede"', 'id="yappy-excede-dlg"') : '')(yappyExcede(p, m))), ok: 'Abonar ' + usd(m),
      run: () => abonarSrv(p, ruta, {monto: m, medio: 'tarjeta'}, 'c-plan')}); },
  'yappy-simular': (p, a) => servidor('POST', '/v1/demo/yappy/' + enc(a.dataset.ref) + '/pago', {estado: 'pagado'}, () => go('c-plan')),
  'o-yappy-ok': (p, a) => { const y = yappys().find(x => x.ref === a.dataset.ref); if (!y) return;
    ask({title: 'Confirmar el pago con Yappy', body: `<p>${esc(y.ref)} · ${usd(y.m)} de ${esc(y.p.buyer)}. Confírmalo solo si el pago aparece en el extracto de Yappy. Se aplica como abono a ${esc(y.p.title)}.</p>` + campo('dlg-yr', 'Referencia del extracto de Yappy', inputF('dlg-yr', 'referencia', '', 'maxlength="60" autocomplete="off"'), 'El número de la transacción en Yappy. Es obligatorio y queda en el historial del plan.'), ok: 'Confirmar pago',
      check: x => (x.referencia || '').length < 3 ? ['dlg-yr', 'Escribe la referencia de la transacción en el extracto de Yappy.'] : '', mantener: 1,
      run: async (_, x) => { const o = await servidorDlg('POST', '/v1/interno/yappy/' + enc(y.ref) + '/confirmacion', {ok: true, referencia: x.referencia}); return o && o.e ? Object.assign(o, {campo: /referencia/.test(o.e.codigo || '') ? 'dlg-yr' : ''}) : o; }}); },
  /* Ronda 6: un pago con Yappy vencido que el comercio sí recibió se registra tarde con la referencia de Yappy (POST /v1/interno/planes/{id}/yappy/{ref}/tarde). */
  'o-yappy-tarde': (p, a) => { const y = yappys().find(x => x.ref === a.dataset.ref); if (!y || y.st !== 'vencida') return; const vivo = viva(y.p) || y.p.status === 'pausado', falta = vivo ? saldo(y.p) : 0;
    ask({title: 'Registrar tarde el pago con Yappy', body: `<p>${esc(y.ref)} · ${usd(y.m)} de ${esc(y.p.buyer)} · ${esc(y.p.title)}. Venció ${yVence(y) ? 'el ' + esc(yVence(y)) + ' ' : ''}sin confirmarse.</p>`
      + (vivo ? `<p>Se aplica como abono al plan${y.m > falta ? ` y los ${usd(r2(y.m - falta))} que sobran quedan por devolver por Yappy` : ''}.</p>` : `<div class="ac-alert ac-alert--warning" role="status">${ic('alert')}<div class="ac-alert__body">El plan ya no recibe pagos: no se aplica nada y quedan ${usd(y.m)} por devolver a ${esc(y.p.buyer)} por Yappy.</div></div>`)
      + campo('dlg-yt', 'Referencia de Yappy del pago', inputF('dlg-yt', 'referencia', '', 'maxlength="60" autocomplete="off"'), 'La de la transacción que ves en la cuenta Yappy del comercio. Queda en el historial del plan.')
      + `<label class="ac-choice"><input type="checkbox" id="dlg-yt-ok" data-k="visto"><span>Vi este pago de ${usd(y.m)} en la cuenta Yappy del comercio</span></label>`, ok: 'Registrar el pago', mantener: 1,
      check: x => (x.referencia || '').replace(/[\s-]/g, '').length < 3 ? ['dlg-yt', 'Escribe la referencia de la transacción de Yappy.'] : !(document.getElementById('dlg-yt-ok') || {}).checked ? ['dlg-yt-ok', 'Confirma que viste el pago en la cuenta Yappy del comercio.'] : '',
      run: async (_, x) => { const o = await servidorDlg('POST', '/v1/interno/planes/' + enc(y.p.id) + '/yappy/' + enc(y.ref) + '/tarde', {referencia: x.referencia}); return o && o.e ? Object.assign(o, {campo: /referencia/.test(o.e.codigo || '') ? 'dlg-yt' : ''}) : o; }}); },
  'o-yappy-dev': (p, a) => { const y = yappys().find(x => x.ref === a.dataset.ref); if (!y || !y.dev) return;
    ask({title: 'Registrar la devolución por Yappy', body: `<p>${usd(y.dev)} a ${esc(y.p.buyer)} por el pago ${esc(y.ref)}. Regístrala cuando el comercio se los haya devuelto desde su cuenta Yappy${y.p.yappy_cuenta ? ' (' + esc(y.p.yappy_cuenta) + ')' : ''}.</p>`
      + campo('dlg-yd', 'Referencia de la devolución en Yappy', inputF('dlg-yd', 'referencia', '', 'maxlength="60" autocomplete="off"'), 'La de la transacción de devolución, no la del pago. Queda en el historial del plan.'), ok: 'Registrar devolución', mantener: 1,
      check: x => (x.referencia || '').replace(/[\s-]/g, '').length < 3 ? ['dlg-yd', 'Escribe la referencia de la devolución en Yappy.'] : '',
      run: async (_, x) => { const o = await servidorDlg('POST', '/v1/interno/yappy/' + enc(y.ref) + '/devolucion', {referencia: x.referencia}); return o && o.e ? Object.assign(o, {campo: /referencia/.test(o.e.codigo || '') ? 'dlg-yd' : ''}) : o; }}); },
  'o-yappy-no': (p, a) => { const y = yappys().find(x => x.ref === a.dataset.ref); if (!y) return;
    ask({title: 'Rechazar el pago con Yappy', body: `<p>${esc(y.ref)} · ${usd(y.m)} de ${esc(y.p.buyer)}. No se aplica nada al plan y se le avisa al comprador.</p>`, motivo: 1, ok: 'Rechazar', danger: 1, run: m => servidor('POST', '/v1/interno/yappy/' + enc(y.ref) + '/confirmacion', {ok: false, motivo: m})}); },
  'm-mor': (p, a) => { const e = S.events.find(x => x.id === a.dataset.id); if (e) morDialog(e, '/v1/comercio/eventos/'); },
  'o-mor': (p, a) => { const e = S.events.find(x => x.id === a.dataset.id); if (e) morDialog(e, '/v1/interno/eventos/'); }
};

/* ---------- Recordatorios antes de cada cobro (v1) ----------
   son editables y por omisión van 7 y 2 días antes de cada cobro, en cuotas y suscripciones.
   Operación fija los de toda la plataforma (estado.config.avisos_dias, PUT …/ajustes/avisos de operación) y cada comercio
   puede tener los suyos (comercio.avisos_dias, en su panel) o volver al predeterminado. La tarea diaria del
   servidor (acuotas/motor/tarea.py) los usa; aquí solo se leen para los textos y se editan. Mismas reglas que
   reglas.validar_avisos_dias: hasta 4 enteros distintos entre 1 y 30, de mayor a menor. La lista vacía vale
   («sin recordatorios») y el editor pide confirmarla. */
const AVISOS_DIAS = [7, 2], AV_LIM = {min: 1, max: 30, cuantos: 4};
/* Lista válida y ordenada de mayor a menor ([] = sin recordatorios), o null si no hay o no vale. */
const avValidos = v => { if (!Array.isArray(v) || v.length > AV_LIM.cuantos) return null;
  if (!v.every(x => Number.isInteger(x) && x >= AV_LIM.min && x <= AV_LIM.max) || new Set(v).size !== v.length) return null;
  return v.slice().sort((a, b) => b - a); };
const diasPlataforma = () => { const v = avValidos((S.config || {}).avisos_dias); return v || AVISOS_DIAS.slice(); };
const diasPropios = m => (m && avValidos(m.avisos_dias)) || null;
const diasDe = name => { const m = (S.merchants || []).find(x => x.name === name || x.id === name), p = diasPropios(m); return p || diasPlataforma(); };
/* Regla única de reglas.dias_texto del servidor (contrato, ronda 7 n.º 7), copiada tal cual: los días en el orden dado, con
   «, » y « y » antes del último; si el último es 1, va aparte en singular y el resto solo con comas.
   [7, 2] → «7 y 2 días»; [10, 5, 3] → «10, 5 y 3 días»; [1] → «1 día»; [7, 1] → «7 días y 1 día»; [10, 5, 1] → «10, 5 días y 1 día»;
   [30, 7, 2, 1] → «30, 7, 2 días y 1 día». */
const diasTxt = ds => { ds = (ds || []).map(Number); if (!ds.length) return ''; if (ds.length === 1 && ds[0] === 1) return '1 día';
  if (ds[ds.length - 1] === 1) return ds.slice(0, -1).join(', ') + ' días y 1 día';
  const n = ds.map(String); return (n.length === 1 ? n[0] : n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1]) + ' días'; };
const fraseAviso = ds => ds.length ? 'Te avisamos ' + diasTxt(ds) + ' antes de cada cobro.' : 'Este comercio no envía recordatorios antes de cada cobro.';
const avisoTxt = name => fraseAviso(diasDe(name));


/* ---------- Editor: una fila por recordatorio, con − / + (1 a 30), escritura directa, quitar y agregar ----------
   El borrador vive en AV_ED (no en el DOM): sobrevive a los redibujos de la app. Cada cambio repinta solo el formulario
   y devuelve el foco al mismo control. Se guarda con «Guardar» (PUT al servidor); «Descartar cambios» vuelve a lo guardado. */
const AV_ED = {}; let AV_K = 0;
const AV_SUGERIDOS = [7, 2, 1, 3, 5, 10, 14, 15, 30];
const avNum = t => /^\d{1,3}$/.test(String(t).trim()) ? Number(String(t).trim()) : NaN;
const avCtx = fid => { if (fid === 'f-av-o') { const ds = diasPlataforma(), pred = canon(ds) === canon(AVISOS_DIAS);
    return {base: ds, ruta: '/v1/interno/ajustes/avisos', otro: pred ? null : ['av-pred-o', 'Volver a ' + diasTxt(AVISOS_DIAS)]}; }
  const m = comercio(), p = diasPropios(m), pl = diasPlataforma();
  return {base: p || pl, ruta: '/v1/comercio/avisos', otro: p ? ['av-pred-m', 'Usar los de aCuotas (' + (diasTxt(pl) || 'ninguno') + ')'] : null}; };
const avNuevo = base => ({bs: canon(base), base: base.slice(), filas: base.map(v => ({k: ++AV_K, v: String(v)})), cero: false, guardando: false});
/* Se compara por número y sin importar el orden: «07» y 7 son lo mismo (no es un cambio). */
const avClave = xs => { const v = xs.map(x => String(x).trim()), n = v.map(avNum); return canon(n.filter(x => !Number.isNaN(x)).sort((a, b) => b - a).concat(v.filter((x, i) => Number.isNaN(n[i])))); };
const avSucio = b => avClave(b.filas.map(f => f.v)) !== avClave(b.base);
const avDueno = fid => fid === 'f-av-o' ? 'o' : ((comercio() || {}).id || (comercio() || {}).name || '');
const avBorrador = fid => { const c = avCtx(fid); let b = AV_ED[fid];
  if (b && b.dueno && b.dueno !== avDueno(fid)) b = null; /* el borrador es de un comercio: al cambiar de comercio (demo) no se arrastra */
  if (!b) b = AV_ED[fid] = avNuevo(c.base);
  else if (b.bs !== canon(c.base)) { if (avSucio(b)) { b.base = c.base.slice(); b.bs = canon(c.base); } else b = AV_ED[fid] = avNuevo(c.base); }
  if (!b.dueno) b.dueno = avDueno(fid);
  return b; };
/* Error de una fila ('' si está bien). Los repetidos se marcan en las dos filas. */
const avErr = (b, f) => { const t = f.v.trim(), n = avNum(t);
  if (!t) return 'Escribe cuántos días antes, del ' + AV_LIM.min + ' al ' + AV_LIM.max + '.';
  if (!/^\d+$/.test(t)) return 'Solo números enteros, del ' + AV_LIM.min + ' al ' + AV_LIM.max + '.';
  if (n < AV_LIM.min || n > AV_LIM.max) return 'Va entre ' + AV_LIM.min + ' y ' + AV_LIM.max + ' días antes del cobro.';
  if (b.filas.some(g => g !== f && avNum(g.v) === n)) return 'Repetido: ya hay un recordatorio ' + diasTxt([n]) + ' antes. Cambia uno o quítalo.';
  return ''; };
const avHayErr = b => b.filas.some(f => avErr(b, f));
const avValores = b => avHayErr(b) ? null : b.filas.map(f => avNum(f.v)).sort((x, y) => y - x);
/* Orden de mayor a menor; las filas con error quedan al final, en su orden. Solo al guardar o al salir de la sección:
   mientras escribes o usas − y +, ninguna fila se mueve de lugar (el valor no «salta»). */
const avOrdenar = b => { const ok = b.filas.filter(f => !Number.isNaN(avNum(f.v))).sort((x, y) => avNum(y.v) - avNum(x.v)); b.filas = ok.concat(b.filas.filter(f => Number.isNaN(avNum(f.v)))); };
const avPuedeGuardar = b => !b.guardando && avSucio(b) && !avHayErr(b) && (b.filas.length > 0 || b.cero || !b.base.length);
/* Si te vas con cambios sin guardar (cerrar la pestaña, recargar), el navegador pregunta antes. */
/* Ronda 8: también si el editor no está a la vista (el borrador sigue en AV_ED hasta guardarlo o descartarlo). */
const avHaySucio = () => Object.keys(AV_ED).some(fid => { const b = AV_ED[fid]; return b && !b.guardando && avSucio(b); });
window.addEventListener('beforeunload', e => { if (avHaySucio()) { e.preventDefault(); e.returnValue = ''; } });

const avForm = fid => { const c = avCtx(fid), b = avBorrador(fid), lleno = b.filas.length >= AV_LIM.cuantos, sucio = avSucio(b), vals = avValores(b);
  const fila = (f, i) => { const n = avNum(f.v), e = avErr(b, f), id = fid + '-' + f.k;
    return `<li class="p-av__fila" data-k="${f.k}"><div class="p-av__step" role="group" aria-label="Recordatorio ${i + 1}">
     <button class="ac-btn ac-btn--secondary ac-btn--icon p-av__btn" type="button" data-av="menos" data-k="${f.k}" aria-label="Un día menos"${!Number.isNaN(n) && n <= AV_LIM.min ? ' disabled' : ''}>${ic('minus', 1)}</button>
     <input class="ac-input p-av__num" id="${id}" type="text" inputmode="numeric" autocomplete="off" maxlength="3" data-av-dia="${f.k}" value="${esc(f.v)}" aria-label="Recordatorio ${i + 1}: días antes del cobro"${e ? ` aria-invalid="true" aria-describedby="${id}-e"` : ''}>
     <button class="ac-btn ac-btn--secondary ac-btn--icon p-av__btn" type="button" data-av="mas" data-k="${f.k}" aria-label="Un día más"${!Number.isNaN(n) && n >= AV_LIM.max ? ' disabled' : ''}>${ic('plus', 1)}</button></div>
     <span class="p-av__txt">${n === 1 ? 'día antes' : 'días antes'}</span>
     <button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm p-av__quitar" type="button" data-av="quitar" data-k="${f.k}" aria-label="Quitar el recordatorio ${Number.isNaN(n) ? (i + 1) : 'de ' + diasTxt([n]) + ' antes'}">${ic('x', 1)}<span class="p-av__qt">Quitar</span></button>
     ${e ? `<span class="ac-error p-av__err" id="${id}-e">${ic('alert', 1)}${esc(e)}</span>` : ''}</li>`; };
  const prev = !b.filas.length ? 'El comprador no recibirá recordatorios antes de cada cobro.' : vals ? '«' + fraseAviso(vals) + '»' : 'Corrige lo marcado para ver cómo queda.';
  return `<form class="ac-stack p-av" id="${fid}" novalidate>
  ${b.filas.length ? `<ul class="p-av__lista" aria-label="Recordatorios antes de cada cobro">${b.filas.map(fila).join('')}</ul>`
    : !b.base.length ? `<div class="ac-alert ac-alert--info" role="status" id="${fid}-cero">${ic('bell')}<div class="ac-alert__body"><b>Sin recordatorios (guardado).</b> El comprador solo recibe el aviso del cobro hecho o fallido. Para volver a enviarlos, agrega uno.</div></div>`
    : `<div class="ac-alert ac-alert--warning" role="status">${ic('alert')}<div class="ac-alert__body"><b>Sin recordatorios.</b> El comprador no recibirá avisos antes de cada cobro; solo el aviso del cobro hecho o fallido.
      <label class="ac-choice p-av__cero"><input type="checkbox" data-av-cero${b.cero ? ' checked' : ''}><span>Sí, quiero guardar sin recordatorios</span></label></div></div>`}
  <div class="p-av__mas"><button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-av="agregar" aria-describedby="${fid}-max"${lleno || b.guardando ? ' disabled' : ''}>${ic('plus', 1)}Agregar recordatorio</button>
   <span class="ac-help" id="${fid}-max">${lleno ? 'Máximo ' + AV_LIM.cuantos + ' recordatorios. Quita uno para agregar otro.' : 'Hasta ' + AV_LIM.cuantos + ', cada uno entre ' + AV_LIM.min + ' y ' + AV_LIM.max + ' días antes (no hay recordatorio el mismo día del cobro).'}${b.filas.length ? ' Para no enviar recordatorios, quítalos todos.' : ''}</span></div>
  <p class="p-av__prev" aria-live="polite"><span class="ac-label">Vista previa</span>${esc(prev)}</p>
  <div class="p-row u-tight p-av__acciones"><button class="ac-btn ac-btn--primary ac-btn--sm" type="submit"${avPuedeGuardar(b) ? '' : ' disabled'}${b.guardando ? ' aria-busy="true"' : ''}>${b.guardando ? 'Guardando' : 'Guardar'}</button>
   <button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-av="descartar"${sucio && !b.guardando ? '' : ' disabled'}>Descartar cambios</button></div>
  <p class="ac-help p-av__estado" id="${fid}-estado" tabindex="-1">${b.guardando ? 'Guardando…' : sucio ? (!b.filas.length && !b.cero ? 'Confirma que quieres quedarte sin recordatorios, o agrega uno.' : avHayErr(b) ? 'Corrige lo marcado para poder guardar.' : 'Tienes cambios sin guardar.') : b.ok ? 'Guardado.' : 'Sin cambios.'}</p>
  ${c.otro ? `<div class="p-av__otro"><button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-act="${c.otro[0]}"${b.guardando ? ' disabled' : ''}>${esc(c.otro[1])}</button></div>` : ''}</form>`; };

/* Repinta solo el formulario y devuelve el foco: {k, que: 'num'|'menos'|'mas'|'quitar'|'agregar'|'cero'|'estado', sel: [ini, fin]}. */
const avRepintar = (fid, foco) => { const f = document.getElementById(fid); if (!f) return; const t = document.createElement('div'); t.innerHTML = avForm(fid); f.replaceWith(t.firstElementChild);
  if (!foco) return; const g = document.getElementById(fid); let el = null;
  if (foco.que === 'num') el = g.querySelector(`[data-av-dia="${foco.k}"]`);
  else if (foco.que === 'cero') el = g.querySelector('[data-av-cero]');
  else if (foco.que === 'estado') el = g.querySelector('.p-av__estado');
  else if (foco.k) { el = g.querySelector(`[data-av="${foco.que}"][data-k="${foco.k}"]`); if (el && el.disabled) el = g.querySelector(`[data-av-dia="${foco.k}"]`); }
  else el = g.querySelector(`[data-av="${foco.que}"]`);
  if (el && el.disabled) el = g.querySelector('[data-av="agregar"]:not([disabled])') || g.querySelector('[data-av-dia]') || g.querySelector('.p-av__estado');
  if (el) { el.focus(); if (foco.sel && el.setSelectionRange) try { el.setSelectionRange(foco.sel[0], foco.sel[1]); } catch (e) {} } };

const avPaso = (b, f, s) => { const n = avNum(f.v); f.v = String(Number.isNaN(n) ? AV_LIM.min : Math.min(AV_LIM.max, Math.max(AV_LIM.min, n + s))); };
document.addEventListener('click', e => { const a = e.target.closest('[data-av]'); if (!a || !a.closest('form.p-av') || a.disabled) return;
  const fid = a.closest('form').id, b = avBorrador(fid), k = Number(a.dataset.k), f = b.filas.find(x => x.k === k), q = a.dataset.av; b.ok = false;
  if ((q === 'menos' || q === 'mas') && f) { avPaso(b, f, q === 'mas' ? 1 : -1); avRepintar(fid, {k, que: q}); return; }
  if (q === 'quitar' && f) { const i = b.filas.indexOf(f); b.filas.splice(i, 1); b.cero = false; const sig = b.filas[i] || b.filas[i - 1]; avRepintar(fid, sig ? {k: sig.k, que: 'quitar'} : {que: 'cero'}); return; }
  if (q === 'agregar') { if (b.filas.length >= AV_LIM.cuantos) return; const usados = b.filas.map(x => avNum(x.v)), v = AV_SUGERIDOS.concat(Array.from({length: AV_LIM.max}, (_, i) => i + 1)).find(x => !usados.includes(x));
    const nf = {k: ++AV_K, v: String(v)}; b.filas.push(nf); b.cero = false; avRepintar(fid, {k: nf.k, que: 'num', sel: [0, nf.v.length]}); return; }
  if (q === 'descartar') { AV_ED[fid] = avNuevo(avCtx(fid).base); avRepintar(fid, {que: 'estado'}); } });
document.addEventListener('input', e => { const t = e.target; if (!t.closest || !t.closest('form.p-av')) return; const fid = t.closest('form').id, b = avBorrador(fid); b.ok = false;
  if (t.dataset.avDia) { const k = Number(t.dataset.avDia), f = b.filas.find(x => x.k === k); if (!f) return; f.v = t.value.replace(/\s+/g, ''); avRepintar(fid, {k, que: 'num', sel: [t.selectionStart, t.selectionEnd]}); } });
document.addEventListener('change', e => { const t = e.target; if (!t.closest || !t.closest('form.p-av') || !t.hasAttribute('data-av-cero')) return; const fid = t.closest('form').id;
  avBorrador(fid).cero = t.checked; avRepintar(fid, {que: 'cero'}); });
/* Al salir de la sección (otra pantalla, Atrás), el borrador sin guardar queda ordenado de mayor a menor para cuando vuelvas. */
/* Ronda 8: salir de Avisos con cambios sin guardar (menú, enlace o Atrás) pregunta antes en la app. Este escucha va antes
   que el de 80-engine.js (que dibuja): si hay que preguntar, la pantalla no cambia hasta que la persona elija. */
/* Cada entrada del historial lleva su orden (avN) para saber si la persona fue Atrás o a otra pantalla: la app vuelve a
   la entrada de Avisos (forward o back) sin redibujar y ahí pregunta. «Salir sin guardar» va al destino (el borrador queda). */
let AV_HASH = location.hash, AV_PASE = false, AV_SALTO = null, AV_N = 0, AV_CUR = 0;
const avMarca = () => { try { history.replaceState(Object.assign({}, history.state, {avN: ++AV_N}), ''); } catch (e) {} AV_CUR = AV_N; };
avMarca();
window.addEventListener('hashchange', e => { const prev = AV_HASH, dest = location.hash;
  if (AV_SALTO) { const f = AV_SALTO; AV_SALTO = null; e.stopImmediatePropagation(); f(); return; }
  if (AV_PASE) { AV_PASE = false; AV_HASH = dest; avMarca(); return; }
  const fid = Object.keys(AV_ED).find(k => { const b = AV_ED[k]; return b && !b.guardando && avSucio(b) && document.getElementById(k); });
  if (fid && prev !== dest) { e.stopImmediatePropagation();
    const st = history.state, atras = !!(st && st.avN && st.avN < AV_CUR);
    AV_SALTO = () => ask({title: 'Tienes cambios sin guardar', body: '<p>Los recordatorios de Avisos tienen cambios sin guardar. Si sales, quedan como borrador mientras esta pestaña siga abierta, hasta que los guardes o los descartes.</p>', ok: 'Salir sin guardar',
      run: () => { AV_PASE = true; avOrdenar(AV_ED[fid]); setTimeout(() => { location.hash = dest; }, 0); }});
    if (atras) history.forward(); else history.back();
    setTimeout(() => { if (AV_SALTO) { const f = AV_SALTO; AV_SALTO = null; f(); } }, 700);
    return; }
  AV_HASH = dest; avMarca(); });
window.addEventListener('hashchange', () => { Object.keys(AV_ED).forEach(fid => { const b = AV_ED[fid]; if (b && !b.guardando) avOrdenar(b); }); });
document.addEventListener('keydown', e => { const t = e.target; if (!t.dataset || !t.dataset.avDia || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return; e.preventDefault();
  const fid = t.closest('form').id, b = avBorrador(fid), k = Number(t.dataset.avDia), f = b.filas.find(x => x.k === k); if (!f) return; b.ok = false; avPaso(b, f, e.key === 'ArrowUp' ? 1 : -1); avRepintar(fid, {k, que: 'num', sel: [0, 3]}); });

/* Operación: los predeterminados. Los comercios con días propios van en su propia tarjeta. */
const avisosOperacion = () => { const ds = diasPlataforma(), pred = canon(ds) === canon(AVISOS_DIAS), propios = S.merchants.filter(m => diasPropios(m));
  return card('Recordatorios antes del cobro', `<p class="ac-help">Correo y WhatsApp al comprador antes de cada cobro, para todos los comercios que no tienen los suyos.</p>
   ${avForm('f-av-o')}`, badge(pred ? 'neutral' : 'info', 'bell', pred ? 'Predeterminado' : 'Cambiado')) +
   card('Comercios con días propios', `<ul class="ac-paylist">${propios.map(m => `<li><span><b>${esc(m.name)}</b><span class="ac-help">Lo cambia el comercio en «Avisos a tus compradores»</span></span><strong class="u-val">${diasPropios(m).length ? diasTxt(diasPropios(m)) + ' antes' : 'Sin recordatorios'}</strong></li>`).join('') || '<li><span class="ac-help">Todos usan los predeterminados.</span></li>'}</ul>`); };

/* Comercio: los suyos o los de aCuotas. */
const avisosComercio = m => { const p = diasPropios(m);
  return card('Recordatorios antes del cobro', `<p class="ac-help">Correo y WhatsApp a tu cliente antes de cada cobro, con el monto, la fecha y la tarjeta.</p>
   ${avForm('f-av-m')}`, badge(p ? 'info' : 'neutral', 'bell', p ? 'Tus días' : 'Los de aCuotas')); };

const enviarAvisos = async f => { const fid = f.id, b = avBorrador(fid), c = avCtx(fid);
  if (b.guardando) return;  /* doble clic o Enter repetido: una sola petición */
  if (!avPuedeGuardar(b)) { avRepintar(fid, {que: 'estado'}); const i = document.getElementById(fid).querySelector('[aria-invalid="true"]'); if (i) i.focus(); return; }
  const vals = avValores(b); b.guardando = true; avRepintar(fid, {que: 'estado'});
  const r = await servidor('PUT', c.ruta, {avisos_dias: vals}, () => { AV_ED[fid] = Object.assign(avNuevo(vals), {ok: true}); });
  if (!r) { b.guardando = false; }
  if (document.getElementById(fid)) avRepintar(fid, {que: 'estado'}); };

const avPred = (fid, ruta) => { if (AV_ED[fid] && AV_ED[fid].guardando) return; delete AV_ED[fid];
  servidor('PUT', ruta, {predeterminado: true}, () => { delete AV_ED[fid]; }).then(r => { if (r && document.getElementById(fid)) { avBorrador(fid).ok = true; avRepintar(fid, {que: 'estado'}); } }); };
const A_AVISOS = {
  'av-pred-o': () => avPred('f-av-o', '/v1/interno/ajustes/avisos'),
  /* El comercio confirma: sus días se borran y valen los de aCuotas (y lo que tenga sin guardar se pierde). */
  'av-pred-m': () => { const pl = diasPlataforma(), p = diasPropios(comercio()) || [], b = AV_ED['f-av-m'];
    ask({title: 'Usar los recordatorios de aCuotas', body: `<p>Tus clientes recibirán ${pl.length ? 'los recordatorios ' + esc(diasTxt(pl)) + ' antes de cada cobro' : 'ningún recordatorio antes de cada cobro'}, los mismos de aCuotas, y si aCuotas los cambia, cambian para ti también.</p><p>Se borran tus días (${p.length ? esc(diasTxt(p)) : 'sin recordatorios'})${b && avSucio(b) ? ' y los cambios que no guardaste' : ''}.</p>`, ok: 'Usar los de aCuotas',
      run: () => avPred('f-av-m', '/v1/comercio/avisos')}); }
};


/* ---------- Comercio ---------- */
const NAVM = PROD
  ? [['Ventas'], ['m-resumen', 'Resumen', 'dashboard'], ['m-planes', 'Planes', 'calendar'], ['m-cobros', 'Cobros', 'card'], ['m-conciliacion', 'Conciliación', 'dollar'], ['m-facturas', 'Facturas', 'file'], ['Vender'], ['m-productos', 'Productos y eventos', 'ticket'], ['m-enlace', 'Enlaces de plan', 'external'], ['m-integracion', 'Integración y PÁGALO', 'store'], ['m-webhooks', 'Webhooks', 'repeat'], ['m-avisos', 'Avisos a tus compradores', 'bell'], ['Cuenta'], ['m-cuenta', 'Cuenta de cobro', 'settings'], ['m-usuarios', 'Usuarios', 'users']]
  : [['Ventas'], ['m-resumen', 'Resumen', 'dashboard'], ['m-planes', 'Planes', 'calendar'], ['m-cobros', 'Cobros', 'card'], ['m-conciliacion', 'Conciliación', 'dollar'], ['Vender'], ['m-productos', 'Productos y eventos', 'ticket'], ['m-enlace', 'Enlace de plan', 'external'], ['m-boton', 'Botón PÁGALO', 'store'], ['m-avisos', 'Avisos a tus compradores', 'bell'], ['Cuenta'], ['m-cuenta', 'Cuenta de cobro', 'settings']];
const NAVO = [['Día a día'], ['o-resumen', 'Resumen', 'dashboard'], ['o-planes', 'Planes', 'search'], ['o-cobros', 'Cobros', 'card'], ['o-reembolsos', 'Reembolsos y disputas', 'refresh'], ['o-yappy', 'Pagos con Yappy', 'dollar'], ['Catálogo'], ['o-eventos', 'Eventos', 'event'], ['o-comercios', 'Comercios', 'store'], ['Control'], ['o-conciliacion', 'Conciliación y tarifa', 'dollar'], ['o-avisos', 'Avisos y notificaciones', 'bell']].concat(PROD ? [['o-salida', 'Bandeja de salida', 'mail'], ['Accesos'], ['o-usuarios', 'Usuarios de comercios', 'users'], ['o-equipo', 'Equipo de operación', 'shield'], ['o-ajustes', 'Ajustes', 'settings']] : []);
/* En el teléfono: barra superior con el comercio y barra inferior de pestañas; el resto va en «Más». */
const TABS = {m: ['m-resumen', 'm-planes', 'm-cobros', 'm-productos'], o: ['o-resumen', 'o-planes', 'o-cobros', 'o-reembolsos']};
const CORTO = {'m-productos': 'Vender', 'o-reembolsos': 'Reembolsos'};
const tabbar = (cur, ops) => { const nav = (ops ? NAVO : NAVM).filter(n => n.length > 1), prim = TABS[ops ? 'o' : 'm'], mas = !prim.includes(cur);
  return `<nav class="p-tabbar" aria-label="Secciones"><ul class="ac-tabbar">${nav.filter(n => prim.includes(n[0])).map(n => `<li><a href="#${n[0]}"${n[0] === cur ? ' aria-current="page"' : ''}><span class="ac-tabbar__ic">${ic(n[2])}</span>${CORTO[n[0]] || n[1]}</a></li>`).join('')}<li><a href="#${cur}" role="button" data-mas="${ops ? 'o' : 'm'}"${mas ? ' aria-current="page"' : ''} aria-haspopup="dialog"><span class="ac-tabbar__ic">${ic('more')}</span>Más</a></li></ul></nav>`; };
const mtop = ops => PROD ? mtopProd(ops) : `<div class="p-mtop"><img class="p-mtop__logo" src="${IMG.iconoAzul}" alt="aCuotas">${ops ? '<span class="p-mtop__who"><b>Operación</b><small>Equipo de aCuotas</small></span>' : `<label class="p-mtop__sel"><span class="ac-sr">Panel de</span><select id="m-sel-m" aria-label="Panel de">${S.merchants.map(x => `<option value="${esc(x.name)}"${x.name === comercio().name ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>${ic('chevron-down')}</label>`}</div>`;
const masSheet = k => { let dl = document.getElementById('p-mas'); if (!dl) { dl = document.createElement('dialog'); dl.id = 'p-mas'; dl.className = 'p-sheet'; dl.setAttribute('aria-label', 'Más secciones'); document.body.appendChild(dl); dl.addEventListener('click', e => { if (e.target === dl || e.target.closest('a') || e.target.closest('[data-cerrar]')) dl.close(); }); }
  const cur = view(), nav = k === 'o' ? NAVO : NAVM;
  dl.innerHTML = `<div class="p-sheet__head"><h2>Secciones</h2><button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-cerrar aria-label="Cerrar">${ic('x')}</button></div>${nav.map(n => n.length === 1 ? `<p class="p-sheet__group">${n[0]}</p>` : `<a class="p-sheet__item" href="#${n[0]}"${n[0] === cur ? ' aria-current="page"' : ''}>${ic(n[2])}<span>${n[1]}</span>${ic('chevron-right', 1)}</a>`).join('')}`;
  dl.showModal(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-mas]'); if (b) { e.preventDefault(); masSheet(b.dataset.mas); } });
const shell = (cur, inner, ops) => `<div class="ac-shell"><aside class="ac-side"><div class="ac-side__brand"><img class="ac-logo-full" src="${IMG.logoAzul}" alt="aCuotas"><img class="ac-logo-icon" src="${IMG.iconoAzul}" alt="aCuotas"></div><nav aria-label="Principal"><ul class="ac-nav">${(ops ? NAVO : NAVM).map(n => n.length === 1 ? `<li class="ac-nav__group">${n[0]}</li>` : `<li><a href="#${n[0]}" aria-label="${n[1]}"${n[0] === cur ? ' aria-current="page"' : ''}>${ic(n[2])}<span>${n[1]}</span></a></li>`).join('')}</ul></nav>${PROD ? pieProd(ops) : `<div class="ac-side__foot"><span class="ac-avatar" aria-hidden="true">${ops ? 'OP' : esc(iniciales(comercio().name))}</span><div class="ac-side__who">${ops ? 'Operación' : esc(comercio().name)}<small>${ops ? 'Equipo de aCuotas' : 'Comercio'}</small></div></div>`}</aside>
 <div>${mtop(ops)}<main class="ac-main"><div class="ac-main__inner">${PROD ? cintaPagos(ops) : ''}${ops || PROD ? '' : `<label class="p-as"><span>Panel de</span><select id="m-sel" aria-label="Comercio">${S.merchants.map(x => `<option value="${esc(x.name)}"${x.name === comercio().name ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>`}${inner}</div></main>${tabbar(cur, ops)}</div></div>`;
/* Enlace de plan: en la demo se abre dentro de la misma pantalla; en producción es la dirección real, con https://, /p/CÓDIGO. */
const urlEnlace = code => (PROD ? location.origin : 'acuotas.com') + '/p/' + code;
/* ---------- Pasarela (riel) y pagos de prueba ----------
   Los rieles del contrato: simulado (pagos de prueba), CyberSource, PagueloFácil y Billcentrix. Con el simulado, o con los
   rieles reales apagados en el servidor, todo cobro es de prueba: se dice en una cinta arriba y en la cuenta de cobro. */
const RIELES = [['simulado', 'Simulado (pagos de prueba)'], ['cybersource', 'CyberSource'], ['paguelofacil', 'PagueloFácil'], ['billcentrix', 'Billcentrix']];
const rielClave = r => { const t = String(r || '').toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''); if (!t) return '';
  return /simul|prueba|pasareladelbancodelcomercio/.test(t) ? 'simulado' : /cyber/.test(t) ? 'cybersource' : /paguelo/.test(t) ? 'paguelofacil' : /billcentrix/.test(t) ? 'billcentrix' : t; };
const rielTxt = r => { const k = rielClave(r), x = RIELES.find(y => y[0] === k); return x ? x[1] : r ? String(r) : 'Sin pasarela'; };
/* 'prueba' | 'real'. El servidor es la autoridad: el comercio lo lee en las condiciones públicas y operación en /v1/interno/sistema. */
const modoPagos = m => { if (!m) return 'prueba'; if (m.pagos === 'prueba' || m.pagos === 'real') return m.pagos; if (m.pagos && m.pagos.modo) return m.pagos.modo;
  if (!PROD || rielClave(m.riel) === 'simulado' || !rielClave(m.riel)) return 'prueba';
  if (APP.app === 'admin') { const d = usar('/v1/interno/sistema', 60000).data; return d && d.rieles_reales ? 'real' : 'prueba'; }
  const d = usar('/v1/publico/condiciones?comercio=' + enc(m.name), 60000).data; return d && d.pagos && d.pagos.modo === 'real' ? 'real' : 'prueba'; };
const pagosBadge = m => modoPagos(m) === 'prueba' ? badge('warning', 'alert', 'Pagos de prueba') : badge('success', 'check', 'Pagos reales');
const cintaPagos = ops => { let prueba;
  if (ops) { const d = usar('/v1/interno/sistema', 60000).data; if (!d) return ''; prueba = !d.rieles_reales; }
  else { const m = comercio(); if (!m) return ''; const d = usar('/v1/publico/condiciones?comercio=' + enc(m.name), 60000).data; prueba = d && d.pagos ? d.pagos.modo !== 'real' : modoPagos(m) === 'prueba'; }
  return prueba ? `<div class="p-cinta-panel" role="status">${ic('alert', 1)}<span><b>Pagos de prueba:</b> no se mueve dinero real.${ops ? ' Los rieles reales están apagados.' : ''}</span></div>` : ''; };
/* ---------- Cuenta en revisión o suspendida ----------
   Mientras operación no activa el comercio (st «alta») o si lo suspendió, no se cobra: se dice arriba de Resumen, Cuenta y Enlaces,
   y no se crean ni se comparten enlaces. «Falta» sale del servidor (falta / pendientes / activacion.falta) o de lo que se sabe aquí. */
const cuentaActiva = m => !PROD || !m || !m.st || m.st === 'activo';
const faltaActivar = m => { const cu = PROD && typeof usar === 'function' ? ((usar('/v1/comercio/cuenta', 30000).data || {}).estado || {}) : {}, srv = (Array.isArray(cu.falta) && cu.falta.length ? cu.falta : null) || m.falta || m.pendientes || (m.activacion && m.activacion.falta); if (Array.isArray(srv) && srv.length) return srv.map(x => typeof x === 'string' ? x : x.texto || x.txt || x.mensaje || String(x.codigo || '')).map(x => x.charAt(0).toLowerCase() + x.slice(1));
  if (typeof srv === 'string' && srv) return [srv];
  return [!rielClave(m.riel) && 'elegir tu pasarela de pago', !m.afil && 'tu número de afiliación con el banco', !prodsDe(m.name).some(prodListo) && 'al menos un producto a la venta (en Productos y eventos)', 'que operación de aCuotas revise y active tu cuenta'].filter(Boolean); };
const avisoCuenta = m => { if (cuentaActiva(m)) return ''; const sus = m.st === 'suspendido', f = sus ? [] : faltaActivar(m);
  return `<div class="ac-alert ac-alert--${sus ? 'critical' : 'warning'}" role="status" id="p-cuenta-st">${ic(sus ? 'pause' : 'clock')}<div class="ac-alert__body"><span class="ac-alert__title">${sus ? 'Tu cuenta está suspendida: no puedes cobrar planes nuevos' : 'Tu cuenta está en revisión: todavía no puedes cobrar'}</span>${sus ? (m.motivo_suspension ? esc(m.motivo_suspension) + '. ' : '') + 'Tus enlaces, tu tienda y el botón PÁGALO no crean planes nuevos. Los planes que ya existen siguen su curso.' + escribeSoporte(' Para reactivarla, ', '.') : 'Falta: ' + f.map(esc).join('; ') + '. Mientras tanto puedes preparar tus productos y eventos, pero tus clientes no pueden comprar.' + escribeSoporte(' ¿Dudas? ', '.')}</div></div>`; };
/* Contacto de soporte de aCuotas (GET /v1/publico/condiciones). Sin datos, la frase no se muestra. */
const soporteAc = () => typeof soporteLinks === 'function' ? soporteLinks('') : '';
const escribeSoporte = (pre, post) => { const l = soporteAc(); return l ? (pre || '') + 'escríbele a soporte de aCuotas: ' + l + (post || '') : ''; };
const porQueNoEnlace = m => m.st === 'suspendido' ? 'Tu cuenta está suspendida: no puedes crear ni compartir enlaces.' : 'Podrás crear y compartir enlaces cuando aCuotas active tu cuenta.';
/* ---------- Montos que escribe el comercio ----------
   Acepta «10,000» y «10,000.50» (coma de miles) y un «$» delante; rechaza «10,5», «1e3», «$» suelto y más de 2 decimales.
   Igual que el servidor. leerMonto devuelve NaN si no vale; montoF pinta el campo con su vista previa en vivo. */
const leerMonto = t => { const s = String(t == null ? '' : t).trim().replace(/^\$\s*/, '');
  if (!/^(\d{1,3}(,\d{3})+|\d+)(\.\d{1,2})?$/.test(s)) return NaN; return Math.round(parseFloat(s.replace(/,/g, '')) * 100) / 100; };
const errMonto = (t, min, max) => { const s = String(t == null ? '' : t).trim(); if (!s || s === '$') return 'Escribe el precio en dólares.'; const v = leerMonto(s);
  if (Number.isNaN(v)) return /,\d{1,2}$/.test(s) ? 'Los centavos van con punto: 10.50, no 10,50.' : /\.\d{3,}$/.test(s) ? 'Hasta 2 decimales, por ejemplo 99.95.' : 'Escribe solo el número: 1250, 1,250 o 1250.50.';
  return v < (min == null ? 5 : min) || v > (max == null ? 5000 : max) ? 'El precio va entre ' + usd(min == null ? 5 : min) + ' y ' + usd(max == null ? 5000 : max) + '.' : ''; };
const montoPrev = t => { const s = String(t == null ? '' : t).trim(), e = s ? errMonto(s) : '';
  const v = leerMonto(s); return !s ? '' : Number.isNaN(v) ? ic('alert', 1) + esc(e) : (e ? ic('alert', 1) : '') + 'Vista previa: <b class="ac-num">' + usd(v) + '</b>' + (e ? ' · ' + esc(e) : ''); };
const montoF = (id, k, v, extra) => `<input class="ac-input" id="${id}" ${k ? `data-k="${k}" ` : ''}data-monto inputmode="decimal" autocomplete="off" value="${esc(v == null ? '' : v)}" aria-describedby="${id}-prev" ${extra || ''}><span class="${v && errMonto(v) ? 'ac-error' : 'ac-help'} p-monto" id="${id}-prev" aria-live="polite">${montoPrev(v)}</span>`;
document.addEventListener('input', e => { const t = e.target; if (!t.matches || !t.matches('[data-monto]')) return; const o = document.getElementById(t.id + '-prev'); if (!o) return;
  const s = t.value.trim(), er = s ? errMonto(s) : ''; o.innerHTML = montoPrev(s); o.className = (er ? 'ac-error' : 'ac-help') + ' p-monto'; if (er) t.setAttribute('aria-invalid', 'true'); else t.removeAttribute('aria-invalid'); });
const TITULO_MAX = 120;
const abrirEnlace = code => PROD ? `href="/p/${esc(code)}" target="_blank" rel="noopener"` : `href="#p/${esc(code)}"`;
const head = (t, sub, actions) => `<div class="ac-pagehead"><div><h1>${t}</h1><p>${sub}</p></div>${actions ? `<div class="ac-pagehead__actions">${actions}</div>` : ''}</div>`;
const avance = p => `<span class="p-steps">${sub(p) ? `<span class="ac-help">Mensual · ${p.cuotas.length} ${p.cuotas.length === 1 ? 'cobro' : 'cobros'}</span>` : steps(p) + `<span class="ac-help">${nPag(p)} de ${p.cuotas.length}</span>`}</span>`;
const cobrado = (ps, mes) => r2(ps.reduce((t, p) => t + p.intents.filter(x => x.ok && (!mes || x.f.slice(0, 7) === mes)).reduce((a, x) => a + x.m, 0), 0));
/* «Tarifa de aCuotas $15.25 (3 % del precio) + ITBMS $1.07 = $16.32» */
const tarifaTxt = t => !t ? cargandoTv : 'Tarifa de aCuotas ' + usd(t.monto) + ' (' + (t.tasas.length > 1 ? tasasTxt(t) : pct(t.tasa) + ' % del precio') + ') + ITBMS ' + usd(t.itbms) + ' = ' + usd(t.total);
/* La tarifa de aCuotas va sobre el PRECIO de cada cuota cobrada: lo cobrado menos el cargo por servicio de cuotas. */
const cargoMes = (ps, mes) => r2(ps.reduce((t, p) => t + (sub(p) ? 0 : p.cuotas.reduce((a, c, k) => a + (c.st !== 'fallida' && c.pf && c.pf.slice(0, 7) === mes ? cgOf(p, k) : 0), 0)), 0) + cargoAbonos(ps, mes));
const baseTarifa = (ps, mes) => r2(Math.max(0, cobrado(ps, mes) - cargoMes(ps, mes)));
/* Ronda 6: la tarifa de un mes NUNCA se recalcula con la tarifa de hoy. Una sola forma, la de `tarifa_vista` del servidor:
   {tasa, base, monto, tasas: [{tasa, base}], itbms, total, cobrado, cargo, congelada}.
   Producción: los montos del servidor (comercio: GET /v1/comercio/facturas; operación: GET /v1/interno/conciliacion?mes=).
   Demo: el mismo cálculo del servidor (R.tarifa_mes), con la tarifa congelada de cada cobro (intents[].tarifa_pct) y los
   montos que guardó el cierre del mes (facturas_montos). null = todavía no llegó del servidor. */
const cargoIntento = (p, x) => { if (sub(p) || !x.ok) return 0; if (x.cg != null) return x.cg; if (x.tipo === 'abono') return r2((x.det || []).reduce((a, d) => a + (d.cg || 0), 0));
  if (x.tipo === 'saldo') { const t = total(p); return t ? r2(x.m * (p.cargo || 0) / t) : 0; } return Number.isInteger(x.i) && x.i >= 0 && x.i < (p.cuotas || []).length ? Math.min(cgOf(p, x.i), x.m) : 0; };
const tvNorm = (t, f) => { t = t || {}; f = f || {}; const n = v => typeof v === 'number' ? v : null, monto = n(t.monto) != null ? t.monto : n(t.tarifa) != null ? t.tarifa : n(f.tarifa) != null ? f.tarifa : 0, base = n(t.base) != null ? t.base : n(f.base) || 0, tasa = n(t.tasa) != null ? t.tasa : n(f.tasa) || 0;
  const itbms = n(t.itbms) != null ? t.itbms : n(f.itbms) != null ? f.itbms : 0, tot = n(t.total) != null ? t.total : n(f.total_factura) != null ? f.total_factura : n(f.total) || 0;
  return {tasa, base, monto, itbms, total: tot, tasas: (t.tasas || f.tasas || []).length ? (t.tasas || f.tasas) : base ? [{tasa, base}] : [], cobrado: n(t.cobrado) != null ? t.cobrado : n(f.cobrado) || 0, cargo: n(t.cargo) != null ? t.cargo : n(f.cargo) || 0, congelada: !!(t.congelada || f.congelada)}; };
const tarifaLocal = (m, mes) => { const fz = (m.facturas_montos || {})[mes]; if (fz && typeof fz === 'object') return tvNorm(fz, {congelada: true});
  const g = {}, hoyTf = m.fee != null ? m.fee : FEE; let c = 0;
  S.plans.filter(p => p.merchant === m.name).forEach(p => (p.intents || []).forEach(x => { if (!x.ok || x.f.slice(0, 7) !== mes) return; c += x.m; const tf = x.tarifa_pct != null ? x.tarifa_pct : hoyTf; g[tf] = (g[tf] || 0) + x.m - cargoIntento(p, x); }));
  const ks = Object.keys(g).sort((a, b) => a - b), base = r2(ks.reduce((a, k) => a + g[k], 0)), monto = r2(ks.reduce((a, k) => a + r2(g[k]) * +k, 0)), it = r2(monto * ITBMS);
  return {tasa: ks.length === 1 ? +ks[0] : ks.length && base ? Math.round(monto / base * 1e6) / 1e6 : hoyTf, base, monto, itbms: it, total: r2(monto + it), tasas: ks.map(k => ({tasa: +k, base: r2(g[k])})), cobrado: r2(c), cargo: r2(c - base), congelada: false}; };
const TV0 = {tasa: 0, base: 0, monto: 0, itbms: 0, total: 0, tasas: [], cobrado: 0, cargo: 0, congelada: false};
const tarifaMes = (m, mes) => { if (!m) return TV0; if (!PROD) return tarifaLocal(m, mes);
  if (APP.app === 'admin') { const d = usar('/v1/interno/conciliacion?mes=' + mes).data; if (!d) return null; const f = (d.comercios || []).find(x => x.id === m.id); return f ? tvNorm(f.tarifa, f) : TV0; }
  const d = usar('/v1/comercio/facturas').data; if (!d) return null; const f = (d.facturas || []).find(x => x.mes === mes); return f ? tvNorm(f.detalle || f, f) : TV0; };
/* «3 % de $2,414.70» o, si el mes tuvo dos tarifas, «3 % sobre $2,414.70 + 5 % sobre $300.00». */
const tasasTxt = t => t.tasas.length > 1 ? t.tasas.map(x => pct(x.tasa) + ' % sobre ' + usd(x.base)).join(' + ') : pct(t.tasa) + ' % de ' + usd(t.base);
const tasaCorta = t => t.tasas.length > 1 ? t.tasas.map(x => pct(x.tasa) + ' %').join(' y ') : pct(t.tasa) + ' %';
const cargandoTv = 'Leyendo la tarifa…';
const devuelto = (ps, mes) => r2(ps.reduce((t, p) => t + (p.refund && p.refund.st !== 'por_iniciar' && (!mes || (p.refund.fi || p.refund.f).slice(0, 7) === mes) ? p.refund.m : 0), 0));
const cobros = ps => ps.flatMap(p => p.intents.map(x => Object.assign({p}, x))).sort((a, b) => a.f < b.f ? 1 : a.f > b.f ? -1 : (a.ref < b.ref ? 1 : -1));
/* Referencia del intento: la interna de aCuotas y, si la hay, la de la pasarela (SIM-…, la que sale en su reporte). */
const refPas = x => { const r = x.ref_pasarela || (x.pasarela && (x.pasarela.ref || x.pasarela.referencia)); return r && r !== x.ref ? r : ''; };
/* Ronda 8: un abono con Yappy no pasa por la pasarela: su segunda referencia es la de Yappy. */
const refCelda = x => `<span class="ac-num p-ref">${esc(x.ref)}</span>${refPas(x) ? `<span class="ac-help u-block">${x.medio === 'yappy' ? 'Referencia Yappy' : 'Pasarela'}: <span class="ac-num p-ref">${esc(refPas(x))}</span></span>` : ''}`;
const resultado = x => x.ok ? badge('success', 'check', 'Aprobado') : badge('serious', 'alert', RECHAZO[x.cod]);
const concepto = x => sub(x.p) ? 'Cobro mensual' : x.tipo === 'saldo' ? 'Saldo del plan' : x.tipo === 'abono' ? 'Abono al plan' + (x.medio === 'yappy' ? ' con Yappy' : '') : 'Cuota ' + (x.i + 1) + ' de ' + x.p.cuotas.length;
const entregaTxt = {apartado: 'Apartado', liberado: 'Liberado al comprador', devuelto: 'Devuelto al inventario', por_entregar: 'Listo para entregar', entregado: 'Entregado', no_entrega: 'No se entrega'};
const mesTxt = m => MES[Number(m.slice(5)) - 1] + ' ' + m.slice(0, 4);
/* Los últimos meses hasta hoy (cuatro, o doce en producción), nunca antes del alta del comercio («desde»). */
const meses = desde => { const out = [], d0 = desde ? String(desde).slice(0, 7) : ''; let y = +hoy.slice(0, 4), m = +hoy.slice(5, 7);
  for (let i = 0; i < (PROD ? 12 : 4); i++) { const k = y + '-' + String(m).padStart(2, '0'); if (d0 && k < d0) break; out.push([k, mesTxt(k)]); if (--m === 0) { m = 12; y--; } } return out; };
const enCurso = m => m >= hoy.slice(0, 7);
/* Facturas: el servidor guarda «emitida»/«pagada» o un objeto {st, numero}; el cierre del mes, la fecha o {f}. */
const factVal = k => { const v = S.facturas[k], n = S.facturas['numero|' + k]; const o = v && typeof v === 'object' ? v : v ? {st: v} : null; return o && n && !o.numero ? Object.assign({}, o, {numero: n}) : o; };
const factSt = (id, m) => enCurso(m) ? 'en_curso' : (factVal(id + '|' + m) || {}).st || 'por_emitir';
const mesCerrado = m => { const v = S.facturas['cierre|' + m]; return v ? (typeof v === 'object' ? v.f || v.fecha || v.t || '' : String(v)) || true : ''; };
/* Mes elegido (S.f[key]) dentro de los que se pueden ver; si no, el último. */
const mesDe = (key, xs) => xs.some(x => x[0] === S.f[key]) ? S.f[key] : (xs[0] || [hoy.slice(0, 7)])[0];
const mesSel = (key, xs) => { const v = mesDe(key, xs); return `<label class="ac-field p-mes"><span class="ac-label">Mes</span><div class="ac-select"><select data-f="${key}" aria-label="Mes">${xs.map(x => `<option value="${x[0]}"${x[0] === v ? ' selected' : ''}>${x[1]}${enCurso(x[0]) ? ' · en curso' : ''}</option>`).join('')}</select>${ic('chevron-down')}</div></label>`; };
const factBadge = st => st === 'pagada' ? badge('success', 'check', 'Pagada') : st === 'emitida' ? badge('info', 'file', 'Emitida') : st === 'en_curso' ? badge('neutral', 'clock', 'Mes en curso') : badge('warning', 'clock', 'Por emitir');
/* Exportar CSV: lo arma el servidor (GET /v1/comercio/conciliacion.csv o /v1/interno/conciliacion.csv?mes=), con sus columnas. */
const csv = (name, ruta) => `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="csv" data-ruta="${esc(ruta)}" data-nombre="${esc(name)}">${ic('download', 1)}Exportar CSV</button>`;
const descargarCsv = async (ruta, nombre) => { const csrf = (document.cookie.split(/;\s*/).find(x => x.indexOf('acuotas_csrf=') === 0) || '').slice(13);
  let r; try { r = await fetch(String(window.ACUOTAS_API || '').replace(/\/$/, '') + ruta, {headers: Object.assign({Accept: 'text/csv'}, cabeceras(), csrf ? {'X-Acuotas-CSRF': decodeURIComponent(csrf)} : {}), credentials: 'same-origin', cache: 'no-store'}); }
  catch (e) { toast('No se pudo descargar', 'No hay conexión con el servidor.', 'critical'); return; }
  if (!r.ok) { let m = ''; try { m = ((await r.json()).error || {}).mensaje || ''; } catch (e) {} toast('No se pudo descargar el CSV', m || 'El servidor respondió ' + r.status + '.', 'critical'); return; }
  const u = URL.createObjectURL(await r.blob()), a = document.createElement('a'); a.href = u; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
document.addEventListener('click', e => { const b = e.target.closest('[data-act="csv"]'); if (b) { e.preventDefault(); e.stopImmediatePropagation(); descargarCsv(b.dataset.ruta, b.dataset.nombre); } }, true);

/* Detalle del plan, compartido por el comercio y por operación */
/* Reintento manual: el servidor dice si se puede hoy (reintento_disponible); si no lo dice, no se reintenta el mismo día de un intento fallido. */
const reintentoHoy = p => p.reintento_disponible != null ? !!p.reintento_disponible : !(PROD && p.intents.some(x => !x.ok && x.f === hoy));
/* Fechas que aceptó el comprador: las guarda el plan (limite, corte). Cambiar los días del evento solo vale para planes nuevos. */
const entreDias = (a, b) => Math.round((Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10)) - Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10))) / 864e5);
const fechasPlan = (p, e) => { const l = p.limite || limite(e), c = p.corte || corte(e), cambio = p.limite && p.limite !== limite(e);
  return card('Fechas del evento', kv([['Evento', medio(e.date)], ['Última cuota', largo(l), entreDias(e.date, l) + ' días antes'], ['Corte', largo(c), entreDias(e.date, c) + ' días antes']]) + (cambio ? '<p class="ac-help">Son las fechas que aceptó el comprador. El evento tiene fechas nuevas solo para los planes nuevos.</p>' : '')); };
const entregadoEl = p => { if (p.entrega !== 'entregado') return ''; const h = (p.hist || []).slice().reverse().find(x => x.t === 'entrega.hecha'); return h ? h.f : (p.entregado || p.fe || ''); };
const detalle = (p, ops) => { const e = evOf(p), r = p.refund, base = ops ? 'o' : 'm';
  const acc = [], nota = []; if (ops) {
    if (p.status === 'mora' && !p.dispute) { const rd = reintentoHoy(p), pz = plazo(p), antes = PROD && pz && hoy < pz;
      acc.push(rd ? `<button class="ac-btn ac-btn--primary ac-btn--sm" type="button" data-act="o-reintentar" data-id="${p.id}">${ic('refresh', 1)}Reintentar cobro</button>` : `<button class="ac-btn ac-btn--primary ac-btn--sm" type="button" disabled aria-describedby="o-rd-${p.id}">${ic('refresh', 1)}Reintentar cobro</button>`,
        antes ? `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" disabled aria-describedby="o-cd-${p.id}">Dar por caído</button>` : `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="o-caer" data-id="${p.id}">Dar por caído</button>`);
      if (!rd) nota.push(`<span class="ac-help" id="o-rd-${p.id}">${p.reintento_motivo ? esc(p.reintento_motivo) + ' Desde el ' + largo(add(hoy, 1)) + '.' : 'Hoy ya se intentó cobrar esta cuota: el reintento manual se habilita mañana, ' + largo(add(hoy, 1)) + '.'}</span>`);
      if (antes) nota.push(`<span class="ac-help" id="o-cd-${p.id}">El plazo del comprador vence el ${largo(pz)}: se podrá dar por caído desde ese día.</span>`); }
    if (sub(p) && (p.status === 'activo' || p.status === 'pausado' || p.status === 'mora')) { if (p.status === 'activo' || p.status === 'pausado') acc.push(`<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="o-sub-pausar" data-id="${p.id}">${ic(p.status === 'pausado' ? 'refresh' : 'pause', 1)}${p.status === 'pausado' ? 'Reanudar suscripción' : 'Pausar suscripción'}</button>`);
      acc.push(`<button class="ac-btn ac-btn--danger ac-btn--sm" type="button" data-act="o-sub-cancelar" data-id="${p.id}">Cancelar suscripción</button>`); }
    if (viva(p) && !sub(p)) acc.push(`<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="o-disputa" data-id="${p.id}">${p.dispute ? 'Cerrar contracargo' : 'Registrar contracargo'}</button>`, `<button class="ac-btn ac-btn--danger ac-btn--sm" type="button" data-act="o-cancelar" data-id="${p.id}">Cancelar plan</button>`);
    acc.push(`<button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-act="o-nota" data-id="${p.id}">Agregar nota</button>`);
    if (!PROD && (viva(p) || (sub(p) && p.status === 'activo'))) acc.push(`<button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-act="o-sim" data-id="${p.id}">${p.sim ? 'Próximo cobro: ' + (p.sim === 'ok' ? 'aprobado' : RECHAZO[p.sim]) : 'Simular el próximo cobro'}</button>`); }
  else if (p.entrega === 'por_entregar') acc.push(`<button class="ac-btn ac-btn--primary ac-btn--sm" type="button" data-act="m-entregar" data-id="${p.id}">Marcar como entregado</button>`);
  return `<nav class="ac-crumbs" aria-label="Ruta"><ol><li><a href="#${base}-planes">Planes</a></li><li aria-current="page">${p.id.toUpperCase()}</li></ol></nav>
 <div class="ac-pagehead"><div class="ac-planhead"><span class="ac-plancard__ic">${ic(KIND[p.kind][1])}</span><div><span class="ac-plancard__type">${KIND[p.kind][0]} · ${esc(p.merchant)} · plan ${p.id.toUpperCase()}</span><h1>${esc(p.title)}</h1><span class="ac-plancard__meta">${esc(p.buyer)} · ${esc(p.meta)}</span></div></div><div class="ac-pagehead__actions">${estado(p, 1)}</div></div>
 ${acc.length ? `<div class="p-row p-acc">${acc.join('')}</div>${nota.join('')}` : ''}
 ${r ? `<div class="ac-alert ac-alert--info p-reemb-alerta" role="status">${ic('info')}<div class="ac-alert__body"><span class="ac-alert__title">Reembolso de ${usd(r.m)} · ${MOTIVO[p.motivo]}</span>${r.ret ? 'Se retiene la parte ya cobrada del cargo por servicio de cuotas: ' + usd(r.ret) + '.' : 'No se retiene nada.'} Sale de la cuenta del comercio. ${r.texto ? esc(r.texto).replace(/\.?$/, '.') : 'a la ' + esc(r.via) + '.'}${ops && typeof rCierre === 'function' ? partesEstado(p) + rCierre(r) : ''}${ops && r.st === 'iniciado' && !RO ? (pp => pp.length ? `<div class="p-row p-gap">${pp.map(x => `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="o-r-completar" data-id="${p.id}" data-parte="${x.i}">${x.yappy ? 'Cerrar la parte de Yappy' : 'Cerrar la parte a la ' + esc(x.etiqueta)}</button>`).join('')}</div>` : '')(partesReemb(p).some(x => x.yappy) ? partesReemb(p).filter(x => x.st && x.st !== 'completada') : []) : ''}${r.st === 'por_iniciar' && ops && !RO ? `<div class="p-row p-gap"><button class="ac-btn ac-btn--primary ac-btn--sm" type="button" data-act="o-r-iniciar" data-id="${p.id}">Iniciar reembolso</button></div>` : ''}${!ops && r.st === 'por_iniciar' ? `<p class="p-gap" id="m-reemb-estado">${r.lim < hoy ? 'aCuotas debía iniciarlo a más tardar el ' + largo(r.lim) + ' y está atrasado: operación ya lo tiene en su lista.' : 'aCuotas lo inicia a más tardar el ' + largo(r.lim) + '. No tienes que hacer nada aquí.'}</p>` : ''}${!ops && r.st === 'iniciado' ? partesEstado(p) : ''}</div>${rEstado(p)}</div>` : ''}
 <div class="ac-cols"><section class="ac-stack" aria-label="Cobro">
  ${sub(p) ? card('Suscripción', kv([['Monto', usd(p.price) + ' al mes'], ['Próximo cobro', p.status === 'activo' ? largo(p.next) : 'Sin cobros'], ['Cobros hechos', p.cuotas.length]])) : `<div class="ac-plan"><div class="ac-plan__tl">${timeline(p, true)}</div><div class="ac-plan__sum"><div><span>Precio</span><span class="ac-num">${usd(p.price)}</span></div><div><span>Cargo por servicio de cuotas</span><span class="ac-num">${usd(p.cargo)}</span></div><div class="p-sum-tot"><span>Total del plan</span><span class="ac-num">${usd(total(p))}</span></div><div><span>Cobrado</span><span class="ac-num">${usd(pagado(p))}</span></div>${cerrado(p) ? `<div><span>No se cobra (cuotas anuladas)</span><span class="ac-num">${usd(r2(Math.max(0, total(p) - pagado(p))))}</span></div>${p.refund ? `<div class="t"><span>Se devuelve</span><span class="ac-num">${usd(p.refund.m)}</span></div>` : ''}` : `<div class="t"><span>Por cobrar</span><span class="ac-num">${usd(saldo(p))}</span></div>`}</div></div>`}
  <div class="ac-tablewrap p-tw-compacta"><div class="ac-tablewrap__bar"><div><h2>Intentos de cobro</h2><span class="ac-help">Cada intento (tarjeta o Yappy) lleva su referencia: la de la pasarela o la de Yappy</span></div></div>${tabla([['Fecha'], ['Concepto'], ['Monto', 1], ['Resultado'], ['Referencia']], p.intents.slice().reverse().map(x => [largo(x.f), concepto(Object.assign({p}, x)) + `<span class="ac-help u-block">${TIPO[x.tipo] || ''}</span>`, usd(x.m), resultado(x), refCelda(x)]))}</div>
  ${yappyTabla(p)}
  <div class="ac-tablewrap p-tw-compacta"><div class="ac-tablewrap__bar"><div><h2>Historial</h2><span class="ac-help">No se borra ni se edita: cada cambio es un evento nuevo</span></div></div>${tabla([['Fecha'], ['Evento'], ['Quién']], p.hist.slice().reverse().map(h => [largo(h.f), `<strong>${esc(histTxt(h))}</strong>${h.x ? `<span class="ac-help u-block">${esc(h.x)}</span>` : ''}`, `<span class="p-quien">${esc(h.por || '')}</span>`]))}</div></section>
  <aside class="ac-stack">${card('Comprador', kv([['Nombre', esc(p.buyer)], ops ? ['Cédula', esc(p.doc)] : null, ['Correo', esc(p.mail)], ['Tarjeta', p.card, ops ? 'Token de la pasarela del comercio' : '']]))}
   ${p.entrega ? card(p.kind === 'evento' ? 'Boleto' : 'Entrega', kv([['Estado', p.kind === 'evento' && p.boleto && p.boleto.estado_txt ? esc(p.boleto.estado_txt) : p.entrega === 'devuelto' && evCancelado(p) ? 'Anulado: el evento se canceló' : entregaTxt[p.entrega], p.kind === 'evento' && p.boleto && p.boleto.nota ? '' : p.kind === 'evento' && p.boleto && p.boleto.causa ? esc(p.boleto.causa) : ''], p.entrega === 'entregado' && entregadoEl(p) ? ['Entregado el', largo(entregadoEl(p)), esc('Marcado por ' + ((p.hist.find(h => h.t === 'entrega.hecha') || {}).por || 'el comercio'))] : null, p.kind === 'evento' ? ['Boletos', p.qty] : null]) + `<p class="ac-help">${p.entrega === 'entregado' ? 'Quedó en el historial del plan.' : p.kind === 'evento' && p.boleto && p.boleto.nota ? esc(p.boleto.nota) : p.kind === 'evento' && evCancelado(p) ? 'El evento se canceló: el boleto queda anulado y no se revende. El comprador recibe su devolución.' : p.kind === 'evento' ? 'El boleto se libera al completar el plan. Si el plan se cae o se cancela, vuelve a tu inventario para la reventa.' : 'La compra se entrega al completar el plan.'}</p>`) : ''}
   ${morCard(p, ops)}
   ${e ? fechasPlan(p, e) : ''}
   ${ops ? card('Consentimiento', kv([['Aceptado', largo(p.created)], ['Términos', 'Versión 1'], ['IP', p.ip], ['Cobro inicial', p.intents[0].ref], sub(p) ? null : ['Devolución total hasta', largo(p.arrep)]]) + `<p class="ac-help">Sin este registro no existe el plan. Es la evidencia para un contracargo.</p>`) + card('Avisos al comprador', `<ul class="ac-paylist">${(p.avisos || []).slice(-5).reverse().map(a => `<li><span><b>${esc(a.t)}</b><span class="ac-help">${largo(a.f)} · ${esc(a.canal || '')}</span></span>${typeof avisoBadge === 'function' ? avisoBadge(a) : ''}</li>`).join('') || '<li><span class="ac-help">Todavía no hay avisos.</span></li>'}</ul>`) : ''}</aside></div>`; };

V['m-resumen'] = () => { const ps = tienda(), mora = ps.filter(p => p.status === 'mora'), cuotas = ps.filter(p => !sub(p) && !cerrado(p)), subs = ps.filter(p => sub(p) && p.status === 'activo'), cm = cobrado(ps, hoy.slice(0, 7)), mesN = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][+hoy.slice(5, 7) - 1], tv = tarifaMes(comercio(), hoy.slice(0, 7)), dev = ps.filter(revendible), ent = ps.filter(p => p.entrega === 'por_entregar');
  const act = cuentaActiva(comercio()), prb = PROD && modoPagos(comercio()) === 'prueba';
  return shell('m-resumen', head('Resumen', `${esc(comercio().name)} · al ${largo(hoy)}`, act ? `<a class="ac-btn ac-btn--primary ac-btn--sm" href="#m-enlace">${ic('plus', 1)}Crear enlace de plan</a>` : comercio().st === 'suspendido' ? '' : `<span class="p-row u-tight"><button class="ac-btn ac-btn--primary ac-btn--sm" type="button" disabled aria-describedby="p-cuenta-st p-enlace-pq" title="Podrás crear enlaces cuando aCuotas active tu cuenta">${ic('plus', 1)}Crear enlace de plan</button><span class="ac-help" id="p-enlace-pq">Cuando aCuotas active tu cuenta</span></span>`) + avisoCuenta(comercio()) +
 `<div class="ac-grid ac-grid--kpi">${stat('dollar', 'Ventas a cuotas', usd(cuotas.reduce((t, p) => t + p.price, 0)), cuotas.length + (cuotas.length === 1 ? ' plan' : ' planes') + ' a cuotas')}${stat('card', 'Cobrado en ' + mesN, usd(cm), prb ? 'Pagos de prueba: no se mueve dinero real' : 'Llega directo a tu cuenta')}${stat('calendar', 'Por cobrar', usd(r2(cuotas.reduce((t, p) => t + saldo(p), 0))), 'Cuotas programadas de planes en curso')}${stat('alert', 'Cuotas fallidas', usd(mora.reduce((t, p) => t + mc(p, fallida(p)), 0)), mora.length ? mora.length + (mora.length === 1 ? ' plan' : ' planes') + ' · aCuotas avisa y reintenta' : 'Ninguna cuota fallida')}</div>
 ${ent.map(p => `<div class="ac-alert ac-alert--success" role="status">${ic('check')}<div class="ac-alert__body"><span class="ac-alert__title">${esc(p.buyer)} completó su plan</span>Ya puedes entregar ${esc(p.title)}.</div><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#m-plan" data-sel="${p.id}">Ver plan</a></div>`).join('')}
 ${dev.length ? `<div class="ac-alert ac-alert--info" role="status">${ic('ticket')}<div class="ac-alert__body"><span class="ac-alert__title">${(n => n + (n === 1 ? ' boleto volvió' : ' boletos volvieron'))(dev.reduce((t, p) => t + p.qty, 0))} a tu inventario</span>Son de planes caídos o cancelados. Puedes revenderlos.</div><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#m-productos">Ver boletos</a></div>` : ''}
 <div class="ac-card"><div class="ac-card__head"><h2>Qué vendes con aCuotas</h2></div><ul class="p-tipos">${Object.keys(KIND).map(k => { const t = ps.filter(p => p.kind === k), l = t.filter(p => !cerrado(p)), nc = t.length - l.length; return `<li><a href="#m-planes" data-f="mp" data-v="${k}"><span class="ac-plancard__ic">${ic(KIND[k][1])}</span><span><b>${KIND[k][2]}</b><span class="ac-help">${l.length} ${k === 'suscripcion' ? (l.length === 1 ? 'suscripción' : 'suscripciones') : (l.length === 1 ? 'plan' : 'planes')}${nc ? ' · ' + nc + (nc === 1 ? ' cancelado o caído' : ' cancelados o caídos') : ''} · ${usd(cobrado(t))} cobrado</span></span></a></li>`; }).join('')}</ul></div>
 <div class="ac-grid p-two">${card('Tu cuenta de cobro', kv([prb ? ['Pagos', 'De prueba', 'Pagos de prueba: no se mueve dinero real. Cuando aCuotas conecte tu pasarela, cada cobro llega a tu cuenta'] : ['El dinero llega a', 'Tu cuenta', (/simulad/i.test(rielTxt(comercio().riel)) ? 'Pagos de prueba (simulados)' : 'Por ' + esc(rielTxt(comercio().riel))) + (comercio().afil ? ' · afiliación ' + esc(comercio().afil) : '') + '. aCuotas nunca lo recibe'], ['Tarifa de aCuotas en ' + mesN, tv ? usd(tv.total) : '…', tv ? tarifaTxt(tv) + '. Sale del precio de cada cuota cobrada y se factura aparte' : cargandoTv], ['Suscripciones activas', usd(subs.reduce((t, p) => t + p.price, 0)) + ' al mes', subs.length + (subs.length === 1 ? ' suscripción' : ' suscripciones')]]) + `<div class="p-row u-tight">${PROD ? pagosBadge(comercio()) : ''}<a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#m-conciliacion">Ver conciliación</a></div>`)}
 ${card('Próximos cobros', `<ul class="ac-paylist">${ps.filter(p => prox(p) && p.status !== 'mora').sort((a, b) => prox(a).f < prox(b).f ? -1 : 1).slice(0, 4).map(p => `<li><span><b>${corto(prox(p).f)} · ${esc(p.buyer)}</b><span class="ac-help">${esc(p.title)}</span></span><strong>${usd(mc(p, prox(p)))}</strong></li>`).join('') || '<li><span class="ac-help">No hay cobros programados. Aparecen aquí cuando tus clientes compren a cuotas.</span></li>'}</ul>`)}</div>
 <div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Planes recientes</h2><span class="ac-help">Los planes nuevos aparecen aquí cuando el comprador confirma</span></div><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#m-planes" data-f="mp" data-v="todos">Ver todos</a></div>${planesTabla(ps.slice().sort((a, b) => a.created < b.created ? 1 : -1).slice(0, 4), 'm', 'Todavía no tienes planes. Aparecen aquí cuando un cliente confirma su compra a cuotas.')}</div>`); };

/* Ronda 6: un boleto devuelto se puede revender solo si su evento no se canceló. */
const evCancelado = p => p.kind === 'evento' && ((S.events.find(e => e.id === p.ev) || {}).status === 'cancelado');
const revendible = p => p.entrega === 'devuelto' && !evCancelado(p);
const planesTabla = (ps, base, vacio) => tabla([['Comprador'], ['Compra'], ['Cuotas'], ['Cobrado', 1], ['Total', 1], ['Estado'], ['']], ps.map(p => [`<strong>${esc(p.buyer)}</strong>${p.id === S.lastNew ? ' ' + `<span class="ac-badge ac-badge--info">Nuevo</span>` : ''}${base === 'o' ? `<span class="ac-help u-block">${esc(p.doc)} · ${p.id.toUpperCase()}</span>` : ''}`, esc(p.title) + `<span class="ac-help u-block">${tipo(p)}${base === 'o' ? ' · ' + esc(p.merchant) : ''}</span>`, avance(p), usd(sub(p) ? cobrado([p]) : pagado(p)), sub(p) ? usd(p.price) + ' al mes' : usd(total(p)), estado(p, 1), `<a class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" href="#${base}-plan" data-sel="${p.id}" aria-label="Ver el plan de ${esc(p.buyer)}">Ver plan</a>`]), vacio || (S.f[base === 'o' ? 'op' : 'ms'] !== 'todos' || (base === 'm' && S.f.mp !== 'todos') || (base === 'o' && S.f.q) ? 'No hay planes con este filtro. Prueba con «Todos».' : 'Todavía no hay planes.'));
const EST = [['todos', 'Todos'], ['curso', 'En curso'], ['mora', 'Cuota fallida'], ['completado', 'Completos'], ['cerrado', 'Caídos y cancelados']];
const porEstado = (p, s) => s === 'todos' || (s === 'curso' && (p.status === 'activo' || p.status === 'pausado')) || (s === 'mora' && p.status === 'mora') || (s === 'completado' && p.status === 'completado') || (s === 'cerrado' && cerrado(p));

V['m-planes'] = () => { const ps = tienda().filter(p => (S.f.mp === 'todos' || p.kind === S.f.mp) && porEstado(p, S.f.ms)).sort((a, b) => a.created < b.created ? 1 : -1);
  return shell('m-planes', head('Planes', 'Cada venta de tus clientes, con su tipo y su avance. aCuotas cobra en la fecha de cada plan y el dinero llega a tu cuenta.') +
 `<div class="ac-filterbar">${seg('mp', [['todos', 'Todos']].concat(Object.keys(KIND).map(k => [k, KIND[k][2]])), 'Tipo de producto')}${seg('ms', EST, 'Estado')}</div><div class="ac-tablewrap">${planesTabla(ps, 'm')}<div class="ac-tablefoot"><span>${ps.length} ${ps.length === 1 ? 'plan' : 'planes'}</span></div></div>`); };

/* Solo un plan de este comercio: si el elegido es de otro (p. ej. tras cambiar de comercio en el selector), vuelve a la lista. */
const conId = (v, p) => { if (PROD && p && location.hash.slice(1) !== v + '/' + p.id) history.replaceState(null, '', '#' + v + '/' + p.id); };
V['m-plan'] = () => { const p = plan(S.sel); if (!(p && p.merchant === comercio().name)) return V['m-planes'](); conId('m-plan', p); return shell('m-planes', detalle(p, false)); };

V['m-cobros'] = () => { const xs = cobros(tienda()).filter(x => S.f.mc === 'todos' || (S.f.mc === 'ok') === x.ok);
  return shell('m-cobros', head('Cobros', 'Cada intento de cobro (tarjeta o Yappy) a tus clientes. Los de tarjeta aprobados los deposita tu banco en tu cuenta; los de Yappy llegan a tu cuenta Yappy.') +
 `<div class="ac-filterbar">${seg('mc', [['todos', 'Todos'], ['ok', 'Aprobados'], ['no', 'Rechazados']], 'Resultado')}</div><div class="ac-tablewrap">${tabla([['Fecha'], ['Comprador'], ['Compra'], ['Concepto'], ['Tipo'], ['Monto', 1], ['Resultado'], ['Referencia']], xs.map(x => [largo(x.f), `<a href="#m-plan" data-sel="${x.p.id}"><strong>${esc(x.p.buyer)}</strong></a>`, esc(x.p.title), concepto(x), TIPO[x.tipo], usd(x.m), resultado(x), refCelda(x)]), S.f.mc === 'todos' ? 'Todavía no hay cobros. Aparecen aquí cuando tus clientes paguen su primera cuota.' : 'No hay cobros con este filtro. Prueba con «Todos».')}<div class="ac-tablefoot"><span>${xs.length} ${xs.length === 1 ? "cobro" : "cobros"}</span></div></div>`); };

/* Sin reporte de la pasarela cargado, la conciliación muestra solo lo que registró aCuotas: nunca «Cuadra». */
/* Ronda 7: en /admin/ (operación) no se le dice «escríbele a operación»: se dice qué revisar. */
const sinReporte = ops => `<div class="ac-alert ac-alert--info" role="status">${ic('info')}<div class="ac-alert__body"><span class="ac-alert__title">Sin reporte de la pasarela: se muestra lo registrado por aCuotas</span>${ops ? 'Compáralo con el reporte de la pasarela o del banco del comercio. Si algo no coincide, revisa los intentos de cobro del plan y su referencia.' : 'Compáralo con el reporte de tu pasarela o de tu banco. Si algo no coincide, escríbele a operación de aCuotas.'}</div></div>`;
/* Ronda 8: bloque «yappy» de la conciliación (GET /v1/comercio/conciliacion y /v1/interno/conciliacion, por comercio):
   {filas, recibido_de_mas, devuelto, por_devolver, pagos_tarde}. Es Yappy que llegó y no se aplicó al plan (sobró, o llegó
   con el plan completo o cerrado) y su devolución. Mientras no llega del servidor (y en la demo) se arma con las mismas
   reglas que vistas.yappy_movimientos. */
const yappyMovLocal = (ps, mes) => { const fs = [];
  ps.forEach(p => (p.yappy || []).forEach(y => { if (!y.dev || !y.fc) return; const pc = !y.aplicado && p.status === 'completado';
    const base = {plan: p.id, comercio: p.merchant, comprador: p.buyer, compra: p.title, ref: y.ref, pago: y.m, aplicado: y.aplicado || 0, tarde: !!y.tarde, plan_completo: pc};
    const que = !y.aplicado ? (pc ? 'Pago con Yappy que llegó con el plan ya completo' : 'Pago con Yappy que llegó con el plan cerrado') + (y.tarde ? ' (registrado tarde)' : '') + ': no se aplicó nada' : 'Pago con Yappy de ' + usd(y.m) + ': se aplicaron ' + usd(y.aplicado) + ' y sobraron ' + usd(y.dev);
    if (y.fc.slice(0, 7) === mes) fs.push(Object.assign({}, base, {tipo: 'Yappy recibido', f: y.fc, m: y.dev, referencia: y.referencia || '', concepto: que, st: 'recibido', st_txt: 'Recibido, sin aplicar al plan'}));
    const hecha = y.dev_st === 'devuelto', fd = hecha ? (y.dev_fc || y.fc) : y.fc;
    if (fd.slice(0, 7) === mes) fs.push(Object.assign({}, base, {tipo: 'Devolución Yappy', f: fd, m: y.dev, referencia: hecha ? y.dev_ref || '' : '', concepto: 'Devolución por Yappy de ' + y.ref, st: hecha ? 'hecha' : 'pendiente', st_txt: hecha ? 'Hecha' : 'Pendiente'})); }));
  fs.sort((a, b) => a.f !== b.f ? (a.f < b.f ? 1 : -1) : a.ref !== b.ref ? (a.ref < b.ref ? 1 : -1) : (a.tipo === 'Yappy recibido' ? -1 : 1));
  const suma = (t, st) => r2(fs.filter(x => x.tipo === t && (!st || x.st === st)).reduce((a, x) => a + x.m, 0));
  return {filas: fs, recibido_de_mas: suma('Yappy recibido'), devuelto: suma('Devolución Yappy', 'hecha'), por_devolver: suma('Devolución Yappy', 'pendiente'), pagos_tarde: fs.filter(x => x.tipo === 'Yappy recibido' && x.tarde)}; };
const yappyConc = (srv, ps, mes) => srv && Array.isArray(srv.filas) ? srv : yappyMovLocal(ps, mes);
const yMovBadge = x => x.tipo === 'Yappy recibido' ? badge('info', 'dollar', 'Recibido sin aplicar') : x.st === 'hecha' ? badge('success', 'check', 'Devuelto') : x.devuelta_el ? badge('neutral', 'lock', x.st_txt || 'Pendiente al cierre') : badge('warning', 'clock', 'Por devolver');  /* mes cerrado: la devolución se hizo después (contrato ronda 7 n.º 4) */
const tablaYappyMov = (fs, ops) => tabla([['Fecha'], ['Movimiento'], ['Comprador'], ['Monto', 1], ['Estado'], ['Referencia']], fs.map(x => [largo(x.f),
  `<strong>${esc(x.tipo === 'Yappy recibido' ? 'Yappy recibido de más' : 'Devolución por Yappy')}</strong><span class="ac-help u-block">${esc(x.concepto)}</span>` + (ops ? `<span class="ac-help u-block">${esc(x.comercio)}</span>` : ''),
  `<a href="#${ops ? 'o' : 'm'}-plan" data-sel="${esc(x.plan)}"><strong>${esc(x.comprador)}</strong></a><span class="ac-help u-block">${esc(x.compra)}</span>`,
  `<span class="p-nowrap">${x.tipo === 'Yappy recibido' ? '' : '−'}${usd(x.m)}</span>`, yMovBadge(x) + (x.tipo === 'Yappy recibido' && (x.tarde || x.plan_completo) ? `<span class="ac-help u-block">${x.tarde ? (x.plan_completo ? 'Pago tarde: el plan ya estaba completo' : 'Registrado tarde') : 'Llegó con el plan ya completo'}</span>` : ''),
  `<span class="ac-num p-ref">${esc(x.ref)}</span>${x.referencia ? `<span class="ac-help u-block">Referencia Yappy: <span class="ac-num p-ref">${esc(x.referencia)}</span></span>` : ''}`]), 'Sin movimientos');
const bloqueYappy = (y, mes, ops) => { const fs = (y && y.filas) || [], nt = (y && y.pagos_tarde || []).length; if (!fs.length) return '';
  return `<section class="ac-stack p-conc-yappy" id="conc-yappy" aria-labelledby="conc-yappy-h"><h2 class="u-h3" id="conc-yappy-h">Yappy recibido de más · ${mesTxt(mes)}</h2>
 <p class="ac-help">Pagos con Yappy que no se aplicaron al plan (sobró, o llegaron con el plan completo o cerrado) y su devolución${ops ? ' desde la cuenta Yappy del comercio' : ' desde tu cuenta Yappy'}. No son cobros: no llevan tarifa de aCuotas.</p>
 <div class="ac-grid ac-grid--kpi">${stat('dollar', 'Recibido de más', usd(y.recibido_de_mas || 0), 'Llegó por Yappy y no se aplicó')}${stat('check', 'Devuelto', usd(y.devuelto || 0), 'Devoluciones por Yappy hechas en el mes')}${stat('clock', 'Por devolver', usd(y.por_devolver || 0), y.por_devolver ? (ops ? 'Regístrala en Pagos con Yappy al devolverla' : 'aCuotas la registra cuando la devuelvas desde tu cuenta Yappy') : 'Nada pendiente')}${stat('calendar', 'Pagos tarde', nt, nt ? 'Registrados tarde: habían vencido' : 'Ninguno')}</div>
 <div class="ac-tablewrap">${tablaYappyMov(fs, ops)}</div></section>`; };
V['m-conciliacion'] = () => { if (!S.f.mag) S.f.mag = 'dia'; const ps = tienda(), xs = meses(comercio().desde), m = mesDe('mes', xs), c = cobrado(ps, m), dv = devuelto(ps, m), tv = tarifaMes(comercio(), m), cg = tv ? tv.cargo : cargoMes(ps, m), dias_ = {};
  cobros(ps).filter(x => x.ok && x.f.slice(0, 7) === m).forEach(x => { (dias_[x.f] = dias_[x.f] || {n: 0, c: 0, r: 0}).n++; dias_[x.f].c += x.m; });
  ps.forEach(p => { const r = p.refund, fr = r && (r.fi || r.f); if (r && r.st !== 'por_iniciar' && fr.slice(0, 7) === m) (dias_[fr] = dias_[fr] || {n: 0, c: 0, r: 0}).r += r.m; });
  const fst = factSt(comercio().id, m), slug = comercio().id;
  return shell('m-conciliacion', head('Conciliación', 'Lo que aCuotas cobró en tu cuenta cada día y la tarifa de aCuotas del mes.', csv('conciliacion-' + slug + '-' + m + '.csv', '/v1/comercio/conciliacion.csv?mes=' + m)) +
 `<div class="ac-filterbar">${mesSel('mes', xs)}${seg('mag', [['dia', 'Por día'], ['afil', 'Por afiliación']], 'Agrupar')}</div>
 <div class="ac-grid ac-grid--kpi">${stat('card', 'Cobrado', usd(c), 'Incluye ' + usd(cg) + ' de cargo por servicio de cuotas')}${stat('refresh', 'Reembolsos', usd(dv), 'Salen de tu cuenta al mismo medio con que se pagó: la tarjeta o Yappy')}${stat('dollar', 'Neto del mes', usd(r2(c - dv)), 'Antes de la comisión de tu banco')}${stat('file', 'Tarifa de aCuotas', tv ? usd(tv.total) : '…', tarifaTxt(tv))}</div>
 ${sinReporte()}
 ${S.f.mag === 'afil' ? `<div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Cobros por afiliación</h2><span class="ac-help">Cada evento cobra con la afiliación de quien cobra ante el banco: la tuya o la del promotor. Tu banco lo reporta por afiliación.</span></div></div>${tablaAfil(ps, m)}</div>` : ''}
 ${S.f.mag === 'afil' ? '' : `<div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Cobros por día</h2><span class="ac-help">Registrado por aCuotas en ${mesTxt(m)}</span></div></div>${tabla([['Fecha'], ['Cobros', 1], ['Cobrado', 1], ['Reembolsos', 1], ['Neto', 1]], Object.keys(dias_).sort().reverse().map(f => { const x = dias_[f]; return [largo(f), x.n, usd(x.c), usd(x.r), usd(r2(x.c - x.r))]; }), 'No hubo cobros en ' + mesTxt(m))}</div>`}
 ${bloqueYappy(yappyConc(PROD && typeof usar === 'function' ? (usar('/v1/comercio/conciliacion?mes=' + m).data || {}).yappy : null, ps, m), m, false)}
 ${card('Factura de aCuotas · ' + mesTxt(m), !tv ? `<p class="ac-help" aria-busy="true">${cargandoTv}</p>` : kv([['Precio de las cuotas cobradas', usd(tv.base), 'Lo cobrado (' + usd(tv.cobrado) + ') sin el cargo por servicio de cuotas (' + usd(tv.cargo) + ')'], ['Tarifa', usd(tv.monto), tasasTxt(tv) + (tv.tasas.length > 1 ? ': la tarifa cambió en el mes y cada cobro lleva la suya' : '')], ['ITBMS', usd(tv.itbms), pct(ITBMS) + ' % de la tarifa'], ['Total', usd(tv.total)]]) + `<p class="ac-help">La tarifa se gana por cada cuota cobrada y no se revierte con un reembolso. Se factura al cierre del mes.</p>`, fst === 'en_curso' ? badge('neutral', 'clock', 'Se emite al cierre') : factBadge(fst))}`); };

/* Máximo de cuotas que se ofrece por omisión según el tipo (sin nombres ni precios de ejemplo: el formulario empieza vacío). */
const DEF = {evento: {maxN: 4}, producto: {maxN: 4}, servicio: {maxN: 3}, suscripcion: {maxN: 0}};
/* Fechas de un evento: «last» entero de 7 a 365 días antes, «cut» entero ≥ 1, entre los dos al menos GRACIA días y la última
   cuota no puede quedar en el pasado. Igual que el servidor. Devuelve el mensaje de error ('' si está bien). */
const errFechasEv = (e, ls, cs) => { ls = String(ls).trim(); cs = String(cs).trim();
  if (!/^\d+$/.test(ls)) return 'Escribe los días antes para la última cuota con un número entero, del 7 al 365.';
  const l = Number(ls); if (l < 7 || l > 365) return 'La última cuota va entre 7 y 365 días antes del evento.';
  if (!/^\d+$/.test(cs)) return 'Escribe los días antes para el corte con un número entero, desde 1.';
  const c = Number(cs); if (c < 1) return 'El corte va al menos 1 día antes del evento.';
  if (l - c < GRACIA) return 'Entre la última cuota y el corte van al menos ' + GRACIA + ' días: con la última cuota ' + l + ' días antes, el corte va a ' + (l - GRACIA) + ' días antes o menos.';
  if (add(e.date, -l) < hoy) return 'Con ' + l + ' días antes, la última cuota caería el ' + largo(add(e.date, -l)) + ', que ya pasó. Usa menos días.';
  if (e.status === 'programado' && cabenEv(Object.assign({}, e, {last: l})) < 2) return 'Con estas fechas no caben 2 cuotas: la última cuota caería el ' + largo(add(e.date, -l)) + ' y tus clientes no podrían pagar a cuotas. Usa menos días antes de la última cuota.';
  return ''; };
const fechasEvPrev = (e, ls, cs) => errFechasEv(e, ls, cs) ? '' : 'Última cuota el <b>' + largo(add(e.date, -Number(ls))) + '</b> y corte el <b>' + largo(add(e.date, -Number(cs))) + '</b>.';
document.addEventListener('input', e => { const t = e.target; if (t.id !== 'e-last' && t.id !== 'e-cut') return; const ev = S.events.find(x => x.id === (document.getElementById('f-ev') || {}).dataset.ev); if (!ev) return;
  const l = document.getElementById('e-last').value, c = document.getElementById('e-cut').value, er = errFechasEv(ev, l, c), o = document.getElementById('e-e'), pv = document.getElementById('e-prev');
  o.innerHTML = er ? ic('alert', 1) + esc(er) : ''; o.hidden = !er; pv.innerHTML = fechasEvPrev(ev, l, c);
  ['e-last', 'e-cut'].forEach(id => { const i = document.getElementById(id); if (er) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); }); });
/* Cuotas que caben en un evento: la primera hoy y la última antes de su fecha límite, con el día de cobro que más deje.
   Ronda 7: el número del servidor (cuotas_max_efectivo de GET /v1/comercio/productos, el mismo que arma el checkout); si no
   llegó, o si se prueban otros días antes (last), las mismas reglas aquí: solo con el día 15 y el 30 (antes probaba del 1 al 28). */
const cabenLocal = e => { let mx = 0; for (let n = 2; n <= 4; n++) if ([15, 30].some(dd => fechas(n, dd, hoy, limite(e)))) mx = n; return mx; };
const cabenEv = e => { if (!e) return 4; const sv = e.id ? srvDe('eventos', e.id) : {}, orig = e.id ? S.events.find(x => x.id === e.id) : null;
  const mismo = !orig || (orig.last === e.last && orig.date === e.date), c = e.cuotas_max_efectivo != null ? e.cuotas_max_efectivo : sv.cuotas_max_efectivo;
  return mismo && typeof c === 'number' ? Math.min(4, c) : cabenLocal(e); };
const cabenTxt = (e, max) => { const c = cabenEv(e); return c >= max ? '' : c < 2 ? 'Ya no caben dos cuotas antes de la última fecha de pago del evento (' + largo(limite(e)) + '): solo se puede vender de contado.' : 'Antes de la última fecha de pago del evento (' + largo(limite(e)) + ') caben hasta ' + c + ' cuotas: tu cliente verá hasta ' + c + '.'; };
const alCompletar = k => k === 'evento' ? 'Boleto liberado' : k === 'producto' ? 'Entregas la compra' : k === 'servicio' ? 'No se retiene nada' : 'Sin cuota final';
/* Planes de un producto: el conteo del servidor (incluye los que llegaron por enlace o por orden de la API); si no viene, los del estado. */
const vendidos = pr => { const sv = srvDe('productos', pr.id), n = [pr.planes, sv.planes, pr.vendidos, sv.vendidos].find(x => typeof x === 'number'); if (n != null) return n;
  return S.plans.filter(p => p.pid === pr.id || (!p.pid && p.merchant === pr.merchant && (p.title === pr.title || (pr.ev && p.ev === pr.ev && String(p.title).indexOf(pr.title) >= 0)))).length; };
const campo = (id, label, input, help) => `<div class="ac-field"><label class="ac-label" for="${id}">${label}</label>${input}${help ? `<span class="ac-help">${help}</span>` : ''}</div>`;
const selectF = (id, k, opts, v) => `<div class="ac-select"><select id="${id}" data-k="${k}">${opts.map(o => `<option value="${esc(o[0])}"${String(o[0]) === String(v) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>${ic('chevron-down')}</div>`;
const inputF = (id, k, v, extra) => `<input class="ac-input" id="${id}" data-k="${k}" value="${esc(v == null ? '' : v)}" ${extra || ''}>`;

V['m-productos'] = () => { const m = comercio(), prs = prodsDe(m.name), evs = S.events.filter(e => e.merchant === m.name).sort((a, b) => a.date < b.date ? -1 : 1), e = evs.find(x => x.id === S.f.prod) || evs.find(x => x.status !== 'realizado') || evs[0], dev = tienda().filter(revendible);
  const cuenta = (id, st) => tienda().filter(p => p.ev === id && p.entrega === st).reduce((t, p) => t + p.qty, 0);
  const fila = pr => { const ev_ = pr.ev ? S.events.find(x => x.id === pr.ev) : null;
    return [`<strong>${esc(pr.title)}</strong><span class="ac-help u-block">${ev_ ? esc(medio(ev_.date)) + ' · ' + esc(ev_.lugar) : esc(pr.meta || '')}</span>`, tipo(pr), usd(pr.price) + (sub(pr) ? ' al mes' : ''), sub(pr) ? 'Cada mes' : (c => c < pr.maxN ? (c < 2 ? 'Ya no caben' : 'Hasta ' + c) + `<span class="ac-help u-block">De ${pr.maxN}: no caben más antes del ${corto(limite(ev_))}</span>` : 'Hasta ' + pr.maxN)(ev_ ? cabenEv(ev_) : 9), alCompletar(pr.kind), String(vendidos(pr)),
      `<label class="ac-switch"><input type="checkbox" data-act="m-activo" data-id="${esc(pr.id)}"${pr.activo ? ' checked' : ''} aria-label="A la venta: ${esc(pr.title)}"><span>${!pr.activo && !prodMotivo(pr) ? 'Pausado' : prodMotivo(pr) ? 'No se vende: ' + esc(prodMotivo(pr)) : prodVende(pr) ? 'A la venta' : 'No se vende'}</span></label>`,
      `<button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-act="m-editar" data-id="${esc(pr.id)}">Editar</button>`]; };
  return shell('m-productos', head('Productos y eventos', 'Lo que vendes a cuotas. Lo que está a la venta aparece en tu tienda con el botón PÁGALO; si lo pausas, deja de ofrecerse y los planes que ya existen siguen igual.', `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="m-nuevo-ev">${ic('event', 1)}Nuevo evento</button><button class="ac-btn ac-btn--primary ac-btn--sm" type="button" data-act="m-nuevo">${ic('plus', 1)}Nuevo producto</button>`) +
 `<div class="ac-tablewrap">${tabla([['Producto'], ['Tipo'], ['Precio', 1], ['Cuotas'], ['Al completar'], ['Planes', 1], ['Estado'], ['']], prs.map(fila), 'Todavía no vendes nada a cuotas. Crea tu primer producto.')}<div class="ac-tablefoot"><span>${prs.filter(aLaVenta).length} a la venta de ${prs.length}${prs.length && !cuentaActiva(m) ? ' · ' + (m.st === 'suspendido' ? 'tu cuenta está suspendida' : 'se venden cuando aCuotas active tu cuenta') : ''}</span></div></div>
 ${e ? `<div class="ac-filterbar"><div class="ac-seg" role="group" aria-label="Evento">${evs.map(x => `<button type="button" data-f="prod" data-v="${esc(x.id)}" aria-pressed="${x.id === e.id}">${esc(x.title)}</button>`).join('')}</div></div>
 <div class="ac-grid p-two"><form class="ac-card ac-stack" id="f-ev" data-ev="${esc(e.id)}" novalidate><div class="ac-card__head"><h2>${esc(e.title)}</h2>${e.status === 'programado' ? badge('success', 'check', 'Programado') : e.status === 'realizado' ? badge('neutral', 'check', 'Realizado') : badge('warning', 'clock', e.status === 'pospuesto' ? 'Pospuesto' : 'Cancelado')}</div>${kv([['Fecha del evento', medio(e.date), esc(e.lugar) + ' · ' + esc(e.promotor)], ['Última cuota', largo(limite(e)), 'Ninguna cuota vence después'], ['Corte', largo(corte(e)), 'Los boletos de planes incompletos vuelven a tu inventario'], ['Cobra ante el banco', morTxt(e), morDe(e).afil ? 'Afiliación ' + esc(morDe(e).afil) : 'Sin afiliación']])}${e.status === 'programado' || e.status === 'pospuesto' ? `<div><button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="m-mor" data-id="${esc(e.id)}">Cambiar quién cobra ante el banco</button></div>` : ''}
   ${e.status === 'programado' || e.status === 'pospuesto' ? `<div class="ac-alert ac-alert--info" role="note">${ic('info')}<div class="ac-alert__body"><span class="ac-alert__title">Solo cambia los planes nuevos</span>Los planes que ya existen conservan la última cuota y el corte que aceptó cada comprador.</div></div>
   <div class="p-row"><div class="ac-field"><label class="ac-label" for="e-last">Días antes para la última cuota</label><input class="ac-input" id="e-last" inputmode="numeric" maxlength="3" autocomplete="off" value="${e.last}" aria-describedby="e-e e-h"></div><div class="ac-field"><label class="ac-label" for="e-cut">Días antes para el corte</label><input class="ac-input" id="e-cut" inputmode="numeric" maxlength="3" autocomplete="off" value="${e.cut}" aria-describedby="e-e e-h"></div></div><span class="ac-error" id="e-e" role="alert" hidden></span><p class="ac-help" id="e-prev" aria-live="polite">${fechasEvPrev(e, e.last, e.cut)}</p>
   <span class="ac-help" id="e-h">Última cuota de 7 a 365 días antes del evento. Entre la última cuota y el corte van al menos ${GRACIA} días: es el plazo que tiene tu cliente para pagar una cuota que no pasó.</span><div><button class="ac-btn ac-btn--primary ac-btn--sm" type="submit">Guardar fechas</button></div>` : ''}</form>
  ${card('Boletos de ' + esc(e.title), kv([['Apartados', cuenta(e.id, 'apartado'), 'De planes en curso'], ['Liberados', cuenta(e.id, 'liberado'), 'De planes completos'], e.status === 'cancelado' ? ['Anulados', cuenta(e.id, 'devuelto'), 'El evento se canceló: no hay reventa y cada comprador recibe su devolución'] : ['Devueltos a tu inventario', cuenta(e.id, 'devuelto'), 'Para la reventa']]))}</div>
 <div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Boletos para la reventa</h2><span class="ac-help">Vuelven a tu inventario cuando un plan se cae o se cancela. La reventa es tuya. Los de eventos cancelados no se revenden.</span></div></div>${tabla([['Evento'], ['Boletos', 1], ['Comprador anterior'], ['Devuelto el'], ['Motivo'], ['Precio', 1]], dev.map(p => [esc(p.title), p.qty, esc(p.buyer), largo((p.hist.find(h => h.t === 'entrega.devuelta') || p).f || p.created), MOTIVO[p.motivo], usd(p.price)]), 'No tienes boletos devueltos')}</div>` : ''}`); };

/* Ronda 8: recién creado el enlace, el formulario vacío no se valida con otro Enter (LINK_LIMPIO hasta que se escriba). */
let LINK_LIMPIO = false;
/* Borrador del enlace: sobrevive a los redibujos (cambiar el tipo, el sondeo). */
document.addEventListener('input', e => { const f = e.target.closest && e.target.closest('#f-link'); if (!f) return; LINK_LIMPIO = false; const v = id => { const x = document.getElementById(id); return x ? x.value : undefined; };
  S.linkDraft = Object.assign({}, S.linkDraft, {title: v('l-t'), price: v('l-m'), ev: v('l-ev'), pid: v('l-b')}, e.target.id === 'l-n' ? {maxN: v('l-n')} : {}); });
document.addEventListener('change', e => { if (e.target.id === 'l-ev' || e.target.id === 'l-n') { S.linkDraft = Object.assign(S.linkDraft || {}, {[e.target.id === 'l-ev' ? 'ev' : 'maxN']: e.target.value}, e.target.id === 'l-ev' ? {pid: '', price: ''} : {});
  if (e.target.id === 'l-ev') { draw(); const i = document.getElementById('l-ev'); if (i) i.focus({preventScroll: true}); } }
/* Ronda 6: en un enlace de evento se elige el boleto (manda «pid»): su nombre y su precio salen del boleto. */
  if (e.target.id === 'l-b') { const pr = S.productos.find(x => x.id === e.target.value); S.linkDraft = Object.assign(S.linkDraft || {}, {pid: e.target.value, price: pr ? String(pr.price) : '', title: pr ? pr.title : ''}); draw(); const i = document.getElementById('l-b'); if (i) i.focus({preventScroll: true}); } });
/* GET /v1/comercio/productos (solo el panel del comercio): conteo de planes, «vende» y la fecha mínima de un evento nuevo. */
const prodSrv = () => PROD && APP.app === 'comercio' && typeof usar === 'function' ? (usar('/v1/comercio/productos', 8000).data || {}) : {};
const srvDe = (k, id) => ((prodSrv()[k] || []).find(x => x.id === id)) || {};
/* Un evento vende si está programado y todavía caben 2 cuotas antes de su fecha límite (o lo dice el servidor: vende / a_la_venta). */
const evVende = e => { if (!e) return false; const v = e.vende != null ? e.vende : srvDe('eventos', e.id).vende; return v != null ? !!v : (e.status === 'programado' || e.status === 'pospuesto') && cabenEv(e) >= 2; };
const prodVende = x => { if (!x || !x.activo) return false; const v = x.vende != null ? x.vende : srvDe('productos', x.id).vende; return v != null ? !!v : x.kind !== 'evento' || evVende(S.events.find(e => e.id === x.ev)); };
/* Ronda 6: por qué un producto activo no se vende. El servidor manda «motivo» (o «motivo_txt»); si no, el mismo criterio aquí:
   cuenta suspendida o en revisión, evento cancelado o realizado, o ya no caben 2 cuotas antes de la fecha límite. */
const prodMotivo = pr => { if (!pr) return ''; if (pr.kind === 'evento') { const e = S.events.find(x => x.id === pr.ev); if (e && e.status === 'cancelado') return 'evento cancelado'; if (e && e.status === 'realizado') return 'el evento ya pasó'; }
  if (!pr.activo) return ''; const sv = srvDe('productos', pr.id), s = pr.motivo_txt || pr.motivo || sv.motivo_txt || sv.motivo;
  if (s && typeof s === 'string' && !/^pausad/i.test(s)) return s.replace(/^No se vende:\s*/i, '').replace(/\.$/, '');
  const m = S.merchants.find(x => x.name === pr.merchant); if (m && m.st === 'suspendido') return 'cuenta suspendida'; if (m && m.st === 'alta') return 'cuenta en revisión';
  if (pr.kind === 'evento') { const e = S.events.find(x => x.id === pr.ev); if (e && e.status === 'cancelado') return 'evento cancelado'; if (e && e.status === 'realizado') return 'el evento ya pasó'; if (e && !evVende(e)) return 'no caben 2 cuotas'; }
  return ''; };
const aLaVenta = pr => prodVende(pr) && !prodMotivo(pr);
/* Listo para vender sin mirar el estado del comercio (servidor: «listo»): el requisito del alta. */
const prodListo = x => { if (!x || !x.activo) return false; const v = x.listo != null ? x.listo : srvDe('productos', x.id).listo; return v != null ? !!v : x.kind !== 'evento' || evVende(S.events.find(e => e.id === x.ev)); };
const evsVenta = () => S.events.filter(e => e.merchant === comercio().name && evVende(e)).sort((a, b) => a.date < b.date ? -1 : 1);
V['m-enlace'] = () => { const l = S.link, k = l ? l.kind : S.linkKind, s = k === 'suscripcion', evs = evsVenta(), B = S.linkDraft || {}, sinEv = k === 'evento' && !evs.length;
  const mios_ = S.links.filter(x => x.merchant === comercio().name && x.origen !== 'api').slice().reverse(), act = cuentaActiva(comercio());
  const bols = k === 'evento' && B.ev ? prodsDe(comercio().name).filter(x => x.kind === 'evento' && x.ev === B.ev && aLaVenta(x)) : [], bol = bols.find(x => x.id === B.pid);
  return shell('m-enlace', head(PROD ? 'Enlaces de plan' : 'Enlace de plan', 'Arma un plan de cualquier tipo y mándalo por WhatsApp o correo. Tu cliente confirma en aCuotas.') + avisoCuenta(comercio()) +
 `<div class="ac-grid p-two"><form class="ac-card ac-stack" id="f-link" novalidate><div class="ac-field"><label class="ac-label" for="l-k">Tipo de producto</label><div class="ac-select"><select id="l-k">${Object.keys(KIND).map(x => `<option value="${x}"${k === x ? ' selected' : ''}>${KIND[x][0]}</option>`).join('')}</select>${ic('chevron-down')}</div><span class="ac-help">${{evento: 'El boleto se entrega al completar las cuotas. Usa las fechas límite del evento.', producto: 'Tú defines cuándo entregas: al completar el pago o antes.', servicio: 'Las cuotas siguen el calendario que acuerdes con tu cliente.', suscripcion: 'Se cobra cada mes, sin cuota final, hasta que tu cliente la pause o la cancele.'}[k]}</span></div>
  ${k === 'evento' ? (evs.length ? `<div class="ac-field"><label class="ac-label" for="l-ev">Evento</label><div class="ac-select"><select id="l-ev"><option value="">Elige el evento</option>${evs.map(e => `<option value="${esc(e.id)}"${B.ev === e.id ? ' selected' : ''}>${esc(e.title)} · ${corto(e.date)}</option>`).join('')}</select>${ic('chevron-down')}</div><span class="ac-help">De ahí salen la última cuota y el corte.</span></div>${B.ev ? (bols.length ? `<div class="ac-field"><label class="ac-label" for="l-b">Boleto</label><div class="ac-select"><select id="l-b" aria-describedby="l-b-h"><option value="">Elige el boleto</option>${bols.map(x => `<option value="${esc(x.id)}"${B.pid === x.id ? ' selected' : ''}>${esc(x.title)} · ${usd(x.price)}</option>`).join('')}</select>${ic('chevron-down')}</div><span class="ac-help" id="l-b-h">Tu cliente lo ve al confirmar. El plan queda contado en ese boleto.</span></div>` : `<div class="ac-alert ac-alert--warning" role="status" id="l-sin-boletos">${ic('alert')}<div class="ac-alert__body"><span class="ac-alert__title">Este evento no tiene boletos a la venta</span>Crea o activa un boleto en Productos y eventos.<div class="p-row p-gap"><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#m-productos">Ir a Productos y eventos</a></div></div></div>`) : ''}`
    : `<div class="ac-alert ac-alert--warning" role="status">${ic('alert')}<div class="ac-alert__body"><span class="ac-alert__title">No tienes eventos programados</span>Para vender boletos a cuotas, primero crea el evento.<div class="p-row p-gap"><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#m-productos">Ir a Productos y eventos</a></div></div></div>`) : ''}
  ${k === 'evento' ? '' : `<div class="ac-field"><label class="ac-label" for="l-t">¿Qué vendes?</label><input class="ac-input" id="l-t" maxlength="${TITULO_MAX}" autocomplete="off" value="${esc(B.title || '')}" placeholder="Lo que compra tu cliente" aria-describedby="l-t-h"><span class="ac-help" id="l-t-h">Hasta ${TITULO_MAX} caracteres. Tu cliente lo ve al confirmar.</span></div>`}
  <div class="ac-field"><label class="ac-label" for="l-m">${s ? 'Monto de cada mes en dólares' : 'Precio en dólares'}</label>${montoF('l-m', '', B.price || '')}${s ? '' : `<span class="ac-help">Tu cliente paga además el cargo por servicio de cuotas del ${pct(tasa(comercio().name, 'cargo'))} %, visible aparte.</span>`}</div>
  ${s ? '' : (() => { const ev = k === 'evento' ? evs.find(e => e.id === B.ev) : null, cab = ev ? cabenEv(ev) : 9, ns = (k === 'evento' ? [2, 3, 4] : [2, 3, 4, 6]).filter(n => n <= cab && (!bol || !bol.maxN || n <= bol.maxN)), sel = ns.includes(Number(B.maxN)) ? Number(B.maxN) : Math.min(Number(B.maxN || DEF[k].maxN), ns[ns.length - 1] || 2), av = ev ? cabenTxt(ev, 4) : '';
    return `<div class="ac-field"><label class="ac-label" for="l-n">Máximo de cuotas</label><div class="ac-select"><select id="l-n"${ns.length ? '' : ' disabled'} aria-describedby="l-n-h">${ns.map(n => `<option${sel === n ? ' selected' : ''}>${n}</option>`).join('') || '<option value="0">—</option>'}</select>${ic('chevron-down')}</div><span class="${av ? 'ac-help p-aviso-cuotas' : 'ac-help'}" id="l-n-h">${av ? ic('alert', 1) + esc(av) : 'Tu cliente elige entre 2 y este máximo.'}</span></div>`; })()}
  <span class="ac-error" id="l-e" role="alert" hidden></span>
  <div><button class="ac-btn ac-btn--primary" type="submit"${sinEv || !act ? ' disabled' : ''}${act ? '' : ' aria-describedby="l-no"'}>Crear enlace</button>${act ? '' : `<span class="ac-help u-block" id="l-no">${porQueNoEnlace(comercio())}</span>`}</div></form>
  <div class="ac-card ac-stack">${l ? `<div class="ac-card__head"><h2 id="l-listo" tabindex="-1">Tu enlace está listo</h2></div><p class="p-link" id="l-url">${esc(urlEnlace(l.code))}</p><p class="ac-help">${KIND[l.kind][0]} · ${esc(l.title)} · ${l.kind === 'suscripcion' ? usd(l.price) + ' al mes' : usd(l.price) + ' · hasta ' + l.maxN + ' cuotas'}.</p><div class="p-row">${act ? `<button class="ac-btn ac-btn--secondary ac-btn--plain" type="button" data-act="copiar">Copiar enlace</button><a class="ac-btn ac-btn--accent" ${abrirEnlace(l.code)}>Abrirlo como cliente</a>` : `<span class="ac-help">${porQueNoEnlace(comercio())}</span>`}<button class="ac-btn ac-btn--ghost ac-btn--plain" type="button" data-act="otro">Crear otro</button></div>` : `<div class="ac-card__head"><h2>Cómo funciona</h2></div><p class="ac-help">Al crear el enlace, tu cliente lo abre, elige sus cuotas y paga la primera. El plan aparece en tu panel, aCuotas cobra las demás y el dinero llega a tu cuenta. Cada enlace sirve para un plan y dura 7 días.</p>${PROD ? '<p class="ac-help">Las órdenes que crea tu sitio con la API están en <a href="#m-integracion">Integración y PÁGALO</a>.</p>' : ''}`}</div></div>
 <div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Tus enlaces</h2><span class="ac-help">Un enlace sin usar vence a los 7 días.</span></div></div>${tabla([['Enlace'], ['Qué vendes'], ['Monto', 1], ['Creado'], ['Vence'], ['Estado'], ['']], mios_.map(x => { const st = estLink(x), pl = x.plan ? plan(x.plan) : null;
   return [`<span class="ac-num">${esc(urlEnlace(x.id))}</span>`, `<strong>${esc(x.title)}</strong><span class="ac-help u-block">${KIND[x.kind][0]}</span>`, x.kind === 'suscripcion' ? usd(x.price) + ' al mes' : usd(x.price), corto(x.created), corto(add(x.created, 7)), st === 'pagado' ? badge('success', 'check', 'Usado') : st === 'vencido' ? badge('neutral', 'clock', 'Vencido') : st === 'anulado' ? badge('neutral', 'x', 'Anulado') : badge('info', 'external', 'Abierto'),
    st === 'pagado' && pl ? `<a class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" href="#m-plan" data-sel="${pl.id}">Ver plan de ${esc(pl.buyer)}</a>` : st === 'abierto' ? `<span class="p-row u-tight">${act ? `<a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" ${abrirEnlace(x.id)}>Abrir como cliente</a>` : ''}<button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-act="l-anular" data-id="${esc(x.id)}">Anular</button></span>` : '']; }), 'Todavía no has creado enlaces. Crea uno arriba y mándaselo a tu cliente.')}</div>`); };

V['m-boton'] = () => { const hs = allHooks().filter(h => h.merchant === comercio().name).sort((a, b) => a.f < b.f ? 1 : -1).slice(0, 6);
  return shell('m-boton', head('Botón PÁGALO', 'Un solo botón para eventos, productos, servicios y suscripciones. No lleva montos: solo cambia la orden que le mandas a aCuotas.') +
 `<div class="ac-grid p-two"><div class="ac-card ac-stack"><div class="ac-card__head"><h2>Así se ve en tu checkout</h2></div><div class="p-btnbox"><a class="ac-paybtn" href="#c-tienda" aria-label="Págalo a cuotas con aCuotas"><span>Págalo</span><img src="${IMG.logoAmarillo}" alt=""></a></div><p class="ac-help">52 px de alto y el ancho de tu columna de pago. Va junto a tus otros botones de pago.</p><div><a class="ac-btn ac-btn--secondary ac-btn--plain" href="#c-tienda" data-act="ver-tienda">Probarlo en tu tienda</a></div></div>
  ${card('Qué manda tu tienda', `<ul class="ac-paylist"><li><span><b>Tipo de producto</b><span class="ac-help">Evento, producto, servicio o suscripción</span></span></li><li><span><b>Precio acordado</b><span class="ac-help">El precio de la compra, o el monto de cada mes</span></span></li><li><span><b>Descripción y referencia</b><span class="ac-help">Qué compró tu cliente y tu número de orden</span></span></li><li><span><b>Evento</b><span class="ac-help">Solo para boletos: de ahí salen las fechas límite</span></span></li><li><span><b>Regreso</b><span class="ac-help">aCuotas devuelve la orden procesada a tu tienda</span></span></li></ul>`)}</div>
 <div class="ac-grid p-two">${card('Llaves y avisos a tu sistema', kv([['Llave pública', '<span class="ac-num">pk_prueba_ejemplo</span>', 'Va en tu checkout'], ['Llave secreta', '<span class="ac-num">sk_prueba_••••</span>', 'Solo en tu servidor'], ['URL de avisos', '<span class="ac-num">tienda.ejemplo/acuotas</span>', 'Firmados y con reintentos']]) + `<p class="ac-help">aCuotas avisa a tu sistema: plan creado, cuota pagada, cuota fallida, plan completado, plan caído y plan cancelado. Con «plan completado» entregas; con «plan caído» o «plan cancelado» liberas el boleto.</p>`, badge('neutral', 'lock', 'Modo de pruebas'))}
 <div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Últimos avisos enviados</h2></div></div>${tabla([['Fecha'], ['Aviso'], ['Plan'], ['Estado']], hs.map(h => [largo(h.f), `<span class="ac-num">${h.t}</span>`, h.plan.toUpperCase(), h.st === 'entregado' ? badge('success', 'check', 'Entregado') : badge('serious', 'alert', 'Falló · ' + h.n + ' intentos')]))}</div></div>`); };

/* En producción, el número y el estado de cada factura salen de GET /v1/comercio/facturas (el estado del comercio no trae el número). */
const facturasSrv = () => { if (!PROD || typeof usar !== 'function') return {}; const o = {}; (((usar('/v1/comercio/facturas') || {}).data || {}).facturas || []).forEach(f => { o[f.mes] = f; }); return o; };
const facturasTabla = m => { const xs = meses(m.desde), FS = facturasSrv(); if (PROD && !tarifaMes(m, hoy.slice(0, 7))) return cargandoBloque();
  return `<div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Facturas de aCuotas</h2><span class="ac-help">Desde ${m.desde ? mesTxt(String(m.desde).slice(0, 7)) : 'tu alta'}, el mes en que empezaste con aCuotas</span></div></div>${tabla([['Factura'], ['Mes'], ['Precio cobrado', 1], ['Tarifa', 1], ['ITBMS', 1], ['Total', 1], ['Estado']], xs.map(([x]) => { const t = tarifaMes(m, x) || TV0, fs = FS[x] || {}, st = fs.estado || factSt(m.id, x), fv = Object.assign({}, factVal(m.id + '|' + x), fs.numero ? {numero: fs.numero} : {});
    return [`<span class="ac-num">${esc(fv.numero || 'FEE-' + String(m.id).toUpperCase() + '-' + x)}</span>`, mesTxt(x), usd(t.base), usd(t.monto) + `<span class="ac-help u-block">${t.base ? esc(tasasTxt(t)) : t.tasa ? pct(t.tasa) + ' %' : ''}</span>`, usd(t.itbms), usd(t.total), st === 'en_curso' ? badge('neutral', 'clock', 'Se emite al cierre') : factBadge(st)]; }), 'Todavía no hay facturas')}</div>`; };
/* Cuenta de Yappy del comercio: sin cuenta, Yappy no se ofrece a sus compradores para abonar. */
const yappyCard = m => { const y = m.yappy_cuenta || '';
  return `<form class="ac-card ac-stack" id="f-yappy" novalidate><div class="ac-card__head"><h2>Yappy</h2>${y ? badge('success', 'check', 'Se ofrece') : badge('neutral', 'minus', 'No se ofrece')}</div>
   <p class="ac-help">${y ? 'Tus clientes pueden abonar a sus planes con Yappy. El pago llega a esta cuenta.' : 'Sin cuenta de Yappy, tus clientes solo abonan con tarjeta.'}</p>
   <div class="ac-field"><label class="ac-label" for="y-c">Tu cuenta de Yappy Comercial</label><input class="ac-input" id="y-c" maxlength="40" autocomplete="off" value="${esc(y)}" placeholder="@tucomercio o 6000-0000" aria-describedby="y-h y-e"><span class="ac-help" id="y-h">El nombre de tu comercio en el directorio de Yappy (con @) o el celular de la cuenta.</span><span class="ac-error" id="y-e" role="alert" hidden></span></div>
   <div class="p-row u-tight"><button class="ac-btn ac-btn--primary ac-btn--sm" type="submit">${y ? 'Guardar cambio' : 'Guardar cuenta'}</button>${y ? '<button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-act="m-yappy-quitar">Quitar Yappy</button>' : ''}</div></form>`; };
/* Yappy: @usuario (3 o más letras o números, sin espacios) o el celular de la cuenta (6123-4567). Se revisa en línea al salir del campo y mientras corriges. */
/* Ronda 7: igual que el servidor (rutas._yappy_cuenta): en el celular se ignoran paréntesis, espacios, puntos y guiones («6123.4567», «(507) 6123-4567»). */
const yappyCel = v => /^(?:\+?507)?6\d{7}$/.test(String(v || '').replace(/[\s().-]/g, ''));
const errYappy = v => !v ? 'Escribe tu cuenta de Yappy.' : yappyCel(v) ? '' : /^[+(\d]/.test(v) ? 'El celular de Yappy tiene 8 dígitos y empieza con 6, por ejemplo 6123-4567.' : !/^@/.test(v) ? 'El usuario de Yappy empieza con @ y va sin espacios, por ejemplo @tucomercio.' : /^@[A-Za-z0-9][A-Za-z0-9_.]{2,39}$/.test(v) ? '' : 'Después de la @ van al menos 3 letras o números, sin espacios: por ejemplo @tucomercio.';
const yappyEnLinea = (forzar) => { const i = document.getElementById('y-c'), o = document.getElementById('y-e'); if (!i || !o || (!forzar && o.hidden)) return; const er = i.value.trim() ? errYappy(i.value.trim()) : '';
  o.innerHTML = er ? ic('alert', 1) + esc(er) : ''; o.hidden = !er; if (er) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); };
document.addEventListener('input', e => { if (e.target.id === 'y-c') yappyEnLinea(false); });
document.addEventListener('focusout', e => { if (e.target.id === 'y-c') yappyEnLinea(true); });
V['m-cuenta'] = () => { const m = comercio(), prueba = modoPagos(m) === 'prueba';
  return shell('m-cuenta', head('Cuenta de cobro', 'Con aCuotas cobras en tu propia cuenta. aCuotas programa y ejecuta los cobros, y nunca recibe el dinero.') + avisoCuenta(m) +
 `${prueba ? `<div class="ac-alert ac-alert--warning" role="status">${ic('alert')}<div class="ac-alert__body"><span class="ac-alert__title">Tu cuenta está en «Pagos de prueba»</span>Los cobros no mueven dinero real${rielClave(m.riel) === 'simulado' || !rielClave(m.riel) ? ': cobras con el riel simulado' : ': los cobros reales todavía no están encendidos'}. aCuotas la pasa a pagos reales cuando tu pasarela esté conectada y probada.</div></div>` : ''}
 <div class="ac-grid p-two">${card('Tu cuenta', kv([['Pasarela', esc(rielTxt(m.riel)), 'Guarda las tarjetas de tus clientes y cobra en tu cuenta'], ['Afiliación', m.afil ? `<span class="ac-num">${esc(m.afil)}</span>` : 'Sin afiliación', 'El número de comercio que te da tu banco'], ['Pagos', prueba ? 'De prueba' : 'Reales', prueba ? 'No se mueve dinero real' : 'Cada cobro llega a tu cuenta']]) + `<p class="ac-help">Los contracargos y los reembolsos son de tu cuenta, igual que en tus ventas de contado. Para cambiar la pasarela o la afiliación, escríbele a operación de aCuotas.</p>`, prueba ? badge('warning', 'alert', 'Pagos de prueba') : badge('success', 'check', 'Pagos reales'))}
 ${card('Tu tarifa', kv([['Tarifa de aCuotas', pct(m.fee) + ' % del precio de cada cuota cobrada, más ITBMS', (m.nota ? esc(m.nota) + '. ' : '') + 'Sin contar el cargo por servicio de cuotas. Se factura cada mes, aparte'], ['Cargo por servicio de cuotas', pct(m.cargo) + ' % del precio', 'Lo paga tu cliente, visible aparte, repartido en cada cuota. Las suscripciones no lo llevan'], ['ITBMS sobre la tarifa', pct(ITBMS) + ' %', 'Va en la factura de aCuotas'], ['Si un plan se cae o se cancela', 'Se devuelve lo abonado', 'Solo se retiene la parte del cargo ya cobrada']]) + `<p class="ac-help">La tarifa general es del ${pct(FEE)} %. Puede ser menor por contrato. La tuya es la que dice tu contrato.</p>`)}</div>
 ${PROD ? '' : facturasTabla(m)}
 <div class="ac-grid p-two">${yappyCard(m)}
 ${PROD ? card('Usuarios y avisos', `<p class="ac-help">Quién entra a este panel y tu clave. Los recordatorios a tus clientes están en «Avisos a tus compradores».</p><div class="p-row u-tight"><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#m-usuarios">Ver usuarios</a><a class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" href="#m-avisos">Avisos a tus compradores</a></div>`) : card('Usuarios', kv([['Dueño', 'Administrador', 'Ve todo y cambia la cuenta'], ['Caja', 'Solo lectura', 'Ve planes y cobros']]))}</div>`); };
/* Avisos a tus compradores: su propia sección, aparte del banco y la tarifa. */
V['m-avisos'] = () => { const m = comercio();
  return shell('m-avisos', head('Avisos a tus compradores', 'Lo que aCuotas le manda a tus clientes por correo y WhatsApp. Los recordatorios antes de cada cobro los eliges tú.') +
 `<div class="ac-grid p-two">${avisosComercio(m)}
 ${card('Los demás avisos', `<ul class="ac-paylist">${[['Plan confirmado', 'Con el calendario, el total y la política'], ['Cobro hecho', 'Con el comprobante'], ['Cobro fallido', 'El mismo día, con un enlace para pagar con otra tarjeta'], ['Plan completo', 'Con la entrega'], ['Plan caído o cancelado', 'Con el monto que se devuelve'], ['Suscripción cancelada', 'Constancia de que no habrá más cobros']].map(x => `<li><span><b>${x[0]}</b><span class="ac-help">${x[1]}</span></span></li>`).join('')}</ul><p class="ac-help">Estos van siempre: no se pueden apagar.</p>`)}</div>`); };

/* ---------- Operación (back office) ---------- */
const porCobrar = () => S.plans.flatMap(p => !viva(p) && !(sub(p) && p.status === 'activo') || p.dispute || p.choice === 'pendiente' ? [] : sub(p) ? (p.next <= hoy ? [{p, i: -1, f: p.next, m: p.price}] : []) : p.cuotas.map((c, i) => ({p, i, f: c.f, m: mc(p, c), st: c.st})).filter(x => x.st === 'pendiente' && x.f <= hoy));
/* Día en que la tarea diaria da el plan por caído: al día siguiente del plazo, o el mismo día si el plazo es el corte del evento. */
const caeEl = p => { const e = evOf(p), z = plazo(p); return e && (p.corte || corte(e)) <= z ? z : add(z, 1); };
const reembolsos = () => S.plans.filter(p => p.refund).sort((a, b) => a.refund.f < b.refund.f ? 1 : -1);
const merchantPlans = m => S.plans.filter(p => p.merchant === m.name);
const oPlanes = () => { const q = S.f.q.trim().toLowerCase(); return planesTabla(S.plans.filter(p => porEstado(p, S.f.op) && (!q || [p.buyer, p.doc, p.id, p.title, p.mail].some(x => x.toLowerCase().includes(q)))).sort((a, b) => a.created < b.created ? 1 : -1), 'o'); };

/* Partes de Yappy de reembolsos iniciados que faltan por devolver (Resumen y «Por devolver» de Pagos con Yappy cuentan lo mismo). */
const yRefPend = () => reembolsos().flatMap(p => p.refund.st === 'iniciado' ? partesReemb(p).filter(x => x.yappy && x.st === 'pendiente').map(x => [p, x]) : []);
V['o-resumen'] = () => { const yRef = yRefPend().sort((a, b) => (b[1].atrasada - a[1].atrasada) || (a[1].lim < b[1].lim ? -1 : 1)), yDev = yappys().filter(y => y.dev && y.dev_st === 'pendiente'), pc = porCobrar(), mora = S.plans.filter(p => p.status === 'mora'), rs = reembolsos().filter(p => p.refund.st === 'por_iniciar'), mit = S.plans.flatMap(p => p.intents.filter(x => x.tipo === 'MIT')), ap = mit.length ? Math.round(mit.filter(x => x.ok).length * 100 / mit.length) : null, hf = allHooks().filter(h => h.st === 'fallido'), cortes = S.events.filter(e => e.status === 'programado' && dias(corte(e)) >= 0 && dias(corte(e)) <= 30), alta = S.merchants.filter(m => m.st === 'alta'), disp = S.plans.filter(p => p.dispute);
  const it = (tone, icon, t, x, href, sel) => `<div class="ac-alert ac-alert--${tone}" role="status">${ic(icon)}<div class="ac-alert__body"><span class="ac-alert__title">${t}</span>${x}</div><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#${href}"${sel ? ` data-sel="${sel}"` : ''}>Revisar</a></div>`;
  return shell('o-resumen', head('Resumen de operación', `Todos los comercios · ${medio(hoy)}`) +
 `<div class="ac-grid ac-grid--kpi">${stat('card', 'Cobros de hoy', pc.length, pc.length ? usd(r2(pc.reduce((t, x) => t + x.m, 0))) + ' por cobrar' : 'No quedan cobros por correr')}${stat('chart', 'Aprobación al primer intento', ap == null ? '—' : ap + ' %', 'Cobros automáticos')}${stat('alert', 'Planes con cuota fallida', mora.length, 'En el plazo de ' + GRACIA + ' días')}${stat('refresh', 'Reembolsos por iniciar', rs.length, rs.length ? (rs.some(p => p.refund.lim < hoy) ? rs.filter(p => p.refund.lim < hoy).length + ' fuera de plazo' : 'El más cercano vence el ' + corto(rs.map(p => p.refund.lim).sort()[0])) : 'Todos iniciados')}</div>
 <div class="ac-grid p-two">${card('Tarea diaria de cobro', kv([['Última corrida', horaTarea() || 'Todavía no corre', 'Hora de Panamá'], ['Cobros en esa corrida', S.tarea.n || 0], ['Pendientes de hoy', pc.length, 'Correrla dos veces no cobra dos veces']]) + `<div class="p-row"><button class="ac-btn ac-btn--primary ac-btn--sm" type="button" data-act="o-run"${pc.length || PROD ? '' : ' disabled'}>Correr los cobros de hoy</button>${PROD ? '' : '<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="dia-sig">Pasar al día siguiente</button>' + ''}</div>${PROD ? '<p class="ac-help">Corre sola todos los días a las 6:00 de Panamá. Correrla a mano es seguro: no cobra dos veces.</p>' : ''}${S.tarea.f === hoy && S.tarea.aprob != null ? `<p class="ac-help">Última corrida: ${resumenTarea(S.tarea)}</p>` : ''}`, S.tarea.ok ? `<span class="ac-live">${ic('check', 1)}Al día</span>` : badge('critical', 'alert', 'No corrió'))}
 ${card('Próximos cortes de eventos', `<ul class="ac-paylist">${cortes.map(e => { const n = S.plans.filter(p => p.ev === e.id && viva(p)).length; return `<li><span><b>${esc(e.title)} · corte el ${corto(corte(e))}</b><span class="ac-help">${n} ${n === 1 ? 'plan' : 'planes'} sin completar · ${esc(e.merchant)}</span></span><strong>${dias(corte(e))} días</strong></li>`; }).join('') || '<li><span class="ac-help">Ningún corte en los próximos 30 días.</span></li>'}</ul>`)}</div>
 <h2 class="u-h3">Requiere atención</h2>
 ${mora.map(p => it('critical', 'alert', esc(p.buyer) + ' · cuota fallida de ' + usd(mc(p, fallida(p))), esc(p.title) + '. El plan se cae el ' + largo(caeEl(p)) + ' si no se paga.', 'o-plan', p.id)).join('')}
 ${rs.sort((a, b) => a.refund.lim < b.refund.lim ? -1 : 1).map(p => p.refund.lim < hoy ? it('critical', 'alert', 'Reembolso atrasado: ' + usd(p.refund.m) + ' a ' + esc(p.buyer), 'Había que iniciarlo a más tardar el ' + largo(p.refund.lim) + '. La política promete 3 días hábiles.', 'o-reembolsos') : it('warning', 'clock', 'Reembolso de ' + usd(p.refund.m) + ' a ' + esc(p.buyer), 'Hay que iniciarlo a más tardar el ' + largo(p.refund.lim) + '.', 'o-reembolsos')).join('')}
 ${yRef.map(([p, x]) => x.atrasada ? it('critical', 'alert', 'Devolución por Yappy atrasada: ' + usd(x.m) + ' a ' + esc(p.buyer), 'Parte de Yappy del reembolso de ' + esc(p.title) + ' (' + esc(p.merchant) + '). Debía devolverse a más tardar el ' + largo(x.lim) + ': el comercio la devuelve desde su cuenta Yappy y tú la cierras con su referencia.', 'o-reembolsos') : it('warning', 'clock', 'Devolución por Yappy por hacer: ' + usd(x.m) + ' a ' + esc(p.buyer), 'Parte de Yappy del reembolso de ' + esc(p.title) + '. Hay que devolverla a más tardar el ' + largo(x.lim) + '.', 'o-reembolsos')).join('')}
 ${yDev.map(y => it('warning', 'dollar', 'Devolución por Yappy pendiente: ' + usd(y.dev) + ' a ' + esc(y.p.buyer), esc(y.ref) + ' · ' + esc(y.p.merchant) + '. El pago llegó cuando el plan ya no lo necesitaba entero: el comercio lo devuelve desde su cuenta Yappy y tú registras la referencia.', 'o-yappy')).join('')}
 ${disp.map(p => it('warning', 'pause', 'Contracargo abierto · ' + esc(p.buyer), 'Los cobros del plan están en pausa.', 'o-plan', p.id)).join('')}
 ${(ys => ys.length ? it('warning', 'dollar', ys.length + (ys.length === 1 ? ' pago con Yappy por confirmar' : ' pagos con Yappy por confirmar'), usd(r2(ys.reduce((t, y) => t + y.m, 0))) + ' en total. Vencen solos a las 24 horas si nadie los paga.', 'o-yappy') : '')(yappys().filter(y => y.st === 'pendiente_confirmacion'))}
 ${hf.length ? it('warning', 'bell', hf.length + (hf.length === 1 ? ' webhook sin entregar' : ' webhooks sin entregar'), 'El sistema del comercio no respondió.', 'o-avisos') : ''}
 ${(ms => ms.length ? `<div class="ac-alert ac-alert--warning" role="status">${ic('file')}<div class="ac-alert__body"><span class="ac-alert__title">${ms.length} ${ms.length === 1 ? 'mes por cerrar' : 'meses por cerrar'}: ${ms.map(mesTxt).join(', ')}</span>Ciérralos en Conciliación para emitir las facturas de la tarifa.</div><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#o-conciliacion" data-f="mes" data-v="${ms[ms.length - 1]}">Revisar</a></div>` : '')(mesesPorCerrar())}
 ${alta.map(m => it('info', 'store', esc(m.name) + ' está en alta', !rielClave(m.riel) || !m.afil ? 'Falta ' + [!rielClave(m.riel) ? 'su pasarela' : '', !m.afil ? 'su afiliación' : ''].filter(Boolean).join(' y ') + ' para activarlo.' : 'Revisa los requisitos y actívalo.', 'o-comercios')).join('')}`, 1); };
/* Hora real de la última corrida (si el servidor la guarda); si no, solo el día. */
const horaTarea = () => { const t = S.tarea || {}, real = t.en || t.t || t.ts || t.fin || t.hora_real || t.corrida || t.cuando;
  if (real && typeof fechaHora === 'function') return fechaHora(real); return t.f ? largo(t.f) + (PROD ? '' : t.h ? ' · ' + t.h : '') : ''; };
/* Meses ya terminados, con cobros, que nadie cerró (para emitir las facturas). */
const mesesPorCerrar = () => { const ini = S.merchants.filter(m => m.st !== 'alta').map(m => m.desde).filter(Boolean).sort()[0];
  return meses(ini).map(x => x[0]).filter(k => !enCurso(k) && !mesCerrado(k) && cobrado(S.plans, k) > 0).reverse(); };

V['o-planes'] = () => shell('o-planes', head('Planes', 'Busca por comprador, cédula, correo o número de plan. Cada acción pide un motivo y queda en el historial.') +
 `<div class="ac-filterbar"><div class="ac-search">${ic('search')}<input class="ac-input" id="o-q" type="search" placeholder="Comprador, cédula o plan" aria-label="Buscar planes" value="${esc(S.f.q)}"></div>${seg('op', EST, 'Estado')}</div><div class="ac-tablewrap" id="o-list">${oPlanes()}</div>`, 1);

V['o-plan'] = () => { const p = plan(S.sel); if (!p) return V['o-planes']();  /* el plan todavía no llega (o no existe): la lista, sin cambiar la dirección */ conId('o-plan', p); return shell('o-planes', detalle(p, true), 1); };

V['o-cobros'] = () => { const k = S.f.oc, pc = porCobrar(), mora = S.plans.filter(p => p.status === 'mora');
  const t = k === 'hoy' ? tabla([['Vence'], ['Comprador'], ['Comercio'], ['Concepto'], ['Monto', 1], ['Estado']], pc.map(x => [largo(x.f), `<a href="#o-plan" data-sel="${x.p.id}"><strong>${esc(x.p.buyer)}</strong></a>`, esc(x.p.merchant), x.i < 0 ? 'Cobro mensual' : 'Cuota ' + (x.i + 1) + ' de ' + x.p.cuotas.length, usd(x.m), badge('next', 'clock', 'En cola')]), 'No quedan cobros por correr hoy')
   : k === 'fallidos' ? tabla([['Falló el'], ['Comprador'], ['Comercio'], ['Motivo'], ['Intentos', 1], ['Monto', 1], ['El plan se cae el'], ['']], mora.map(p => { const c = fallida(p), i = p.cuotas.indexOf(c), xs = p.intents.filter(x => x.i === i && !x.ok); return [largo(c.ff), `<strong>${esc(p.buyer)}</strong>`, esc(p.merchant), RECHAZO[xs[xs.length - 1].cod], xs.length, usd(mc(p, c)), largo(caeEl(p)), `<a class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" href="#o-plan" data-sel="${p.id}">Ver plan</a>`]; }), 'Ninguna cuota fallida')
   : tabla([['Fecha'], ['Comprador'], ['Comercio'], ['Concepto'], ['Tipo'], ['Monto', 1], ['Resultado'], ['Referencia']], cobros(S.plans).slice(0, 25).map(x => [largo(x.f), `<a href="#o-plan" data-sel="${x.p.id}"><strong>${esc(x.p.buyer)}</strong></a>`, esc(x.p.merchant), concepto(x), TIPO[x.tipo], usd(x.m), resultado(x), refCelda(x)]));
  return shell('o-cobros', head('Cobros', 'La cola de hoy, las cuotas fallidas en reintento y los últimos intentos de todos los comercios.', k === 'hoy' && pc.length ? `<button class="ac-btn ac-btn--primary ac-btn--sm" type="button" data-act="o-run">Correr los cobros de hoy</button>` : '') +
 `<div class="ac-filterbar">${seg('oc', [['hoy', 'Cola de hoy · ' + pc.length], ['fallidos', 'Fallidos · ' + mora.length], ['todos', 'Últimos intentos']], 'Vista')}</div><div class="ac-tablewrap">${t}</div>
 <p class="ac-help">Reintentos automáticos a los 2 y a los 5 días de la falla, dentro del plazo de ${GRACIA} días. Nunca se reintenta un rechazo marcado como «No reintentar».</p>`, 1); };

V['o-eventos'] = () => shell('o-eventos', head('Eventos', 'Las fechas límite de cada evento y sus planes. Marcar un evento como cancelado o pospuesto actúa sobre todos sus planes de una vez.') +
 `<div class="ac-tablewrap">${tabla([['Evento'], ['Fechas'], ['Ante el banco'], ['Planes'], ['Estado'], ['']], S.events.map(e => { const ps = S.plans.filter(p => p.ev === e.id), n = s => ps.filter(p => p.status === s).length;
   return [`<strong>${esc(e.title)}</strong><span class="ac-help u-block">${esc(e.merchant)} · ${esc(e.promotor)}</span>`, `<span class="p-nw">${medio(e.date)}</span><span class="ac-help u-block p-nw">Última cuota ${largo(limite(e))}</span><span class="ac-help u-block p-nw">Corte ${largo(corte(e))}</span>`, `${morTxt(e)}<span class="ac-help u-block ac-num">${esc(morDe(e).afil || 'Sin afiliación')}</span>${e.status === 'programado' || e.status === 'pospuesto' ? `<button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-act="o-mor" data-id="${e.id}">Cambiar</button>` : ''}`, `<span class="p-nw">${n('activo')} en curso</span><span class="ac-help u-block p-nw">${n('mora')} con cuota fallida</span><span class="ac-help u-block p-nw">${n('completado')} completos</span>`, e.status === 'programado' ? badge('success', 'check', 'Programado') : e.status === 'realizado' ? badge('neutral', 'check', 'Realizado') : e.status === 'pospuesto' ? badge('warning', 'clock', 'Pospuesto') : badge('critical', 'x', 'Cancelado'),
    e.status === 'programado' || e.status === 'pospuesto' ? `<span class="p-row u-tight"><button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="o-ev-posponer" data-id="${e.id}" aria-label="Posponer ${esc(e.title)}">Posponer</button><button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-act="o-ev-cancelar" data-id="${e.id}" aria-label="Cancelar ${esc(e.title)}">Cancelar</button></span>` : '']; }))}</div>
 <div class="ac-grid p-two">${card('Evento cancelado', `<p class="ac-help">Se cancelan todos los planes, se anulan las cuotas pendientes y a cada comprador se le devuelve todo lo pagado, con el cargo incluido. El reembolso sale de la cuenta del comercio.</p>`)}${card('Evento pospuesto', `<p class="ac-help">Los cobros de sus planes quedan en pausa. Cada comprador elige entre mantener su plan o la devolución total, y tiene 30 días desde el aviso para pedirla.</p>`)}</div>`, 1);

/* Referencias del reembolso: la de inicio en la pasarela y, al completarse, la del banco y la fecha de cierre. */
const rCierre = r => [r.ref && r.st !== 'por_iniciar' ? `<span class="ac-help u-block">Inicio: <span class="ac-num">${esc(r.ref)}</span>${r.fi ? ' · ' + largo(r.fi) : ''}</span>` : '', r.st === 'completado' || r.ref_cierre ? `<span class="ac-help u-block">Cierre: <span class="ac-num">${esc(r.ref_cierre || '—')}</span>${r.fc ? ' · ' + largo(r.fc) : ''}</span>` : ''].join('');
V['o-reembolsos'] = () => { const rs = reembolsos(), disp = S.plans.filter(p => p.dispute);
  return shell('o-reembolsos', head('Reembolsos y disputas', 'Cada reembolso sale de la cuenta del comercio al mismo medio con que se pagó (la tarjeta o Yappy) y se inicia en un máximo de 3 días hábiles.') +
 `<div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Reembolsos</h2></div></div>${tabla([['Calculado'], ['Comprador'], ['Motivo'], ['Se devuelve', 1], ['Se retiene', 1], ['Estado'], ['']], rs.map(p => { const r = p.refund; return [largo(r.f), `<a href="#o-plan" data-sel="${p.id}"><strong>${esc(p.buyer)}</strong></a><span class="ac-help u-block">${esc(p.merchant)}</span>`, MOTIVO[p.motivo], usd(r.m), usd(r.ret), rEstado(p) + partesEstado(p) + rCierre(r), r.st === 'por_iniciar' ? `<span class="p-row u-tight"><button class="ac-btn ac-btn--primary ac-btn--sm" type="button" data-act="o-r-iniciar" data-id="${p.id}" aria-label="Iniciar el reembolso de ${esc(p.buyer)}">Iniciar</button><button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-act="o-r-transfer" data-id="${p.id}" aria-label="Registrar devolución por transferencia a ${esc(p.buyer)}">Transferencia</button></span>` : r.st === 'iniciado' ? (pp => pp.length ? `<span class="p-row u-tight">${pp.map(x => `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="o-r-completar" data-id="${p.id}" data-parte="${x.i}" aria-label="Cerrar la parte ${x.yappy ? 'de Yappy' : 'a la ' + esc(x.etiqueta)} del reembolso de ${esc(p.buyer)}">${x.yappy ? 'Cerrar Yappy' : 'Cerrar tarjeta'}</button>`).join('')}</span>` : `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="o-r-completar" data-id="${p.id}" aria-label="Marcar completado el reembolso de ${esc(p.buyer)}">Completar</button>`)(partesReemb(p).some(x => x.yappy) ? partesReemb(p).filter(x => x.st && x.st !== 'completada') : []) : '']; }), 'No hay reembolsos pendientes ni hechos todavía')}</div>
 <div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Contracargos abiertos</h2><span class="ac-help">Un contracargo abierto pausa los cobros del plan. Es del comercio; aCuotas entrega la evidencia.</span></div></div>${tabla([['Comprador'], ['Comercio'], ['Compra'], ['Cobrado', 1], ['']], disp.map(p => [`<strong>${esc(p.buyer)}</strong>`, esc(p.merchant), esc(p.title), usd(pagado(p)), `<a class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" href="#o-plan" data-sel="${p.id}">Ver evidencia</a>`]), 'No hay contracargos abiertos')}</div>`, 1); };

const ST_COM = m => m.st === 'activo' ? badge('success', 'check', 'Activo') : m.st === 'suspendido' ? badge('critical', 'pause', 'Suspendido') : badge('warning', 'clock', 'En alta');
/* Porcentajes que escribe operación: de 0 a 10, con hasta 2 decimales (coma o punto). NaN si no vale. */
const leerPct = t => { const v = String(t == null ? '' : t).trim().replace(/\s*%$/, '').replace(',', '.'); if (!/^\d+(\.\d+)?$/.test(v)) return NaN;
  const x = Number(v), dec = (v.split('.')[1] || '').replace(/0+$/, ''); return dec.length > 2 || x > 10 || (x > 0 && x < 0.1) ? NaN : x; };
/* Igual que el servidor: 0, o de 0.1 a 10 con hasta 2 decimales (3 es 3 %; 2.5 es 2.5 %). */
const errCom = x => { if ((x.name || '').length < 2) return 'Escribe el nombre comercial.'; if ((x.name || '').length > 80) return 'El nombre va hasta 80 caracteres.';
  /* Ronda 8: como el servidor (contrato ronda 7 n.º 3): ni etiquetas ni fórmulas en el nombre. */
  if (/[<>]/.test(x.name || '') || /^[=+\-@]/.test(x.name || '')) return 'Escribe el nombre comercial sin los signos < ni >, y que no empiece con =, +, - ni @.';
  if (Number.isNaN(leerPct(x.fee))) return 'La tarifa va de 0 a 10 %: 0 %, o desde 0.1 %, con hasta 2 decimales (por ejemplo 3 o 2.5).'; if (Number.isNaN(leerPct(x.cargo))) return 'El cargo al comprador va de 0 a 10 %: 0 %, o desde 0.1 %, con hasta 2 decimales.';
  if (x.yappy_cuenta && errYappy(x.yappy_cuenta)) return 'Cuenta de Yappy: ' + errYappy(x.yappy_cuenta); if (x.afil && !/^[A-Za-z0-9-]{3,40}$/.test(x.afil)) return 'La afiliación lleva solo letras, números y guiones.'; return ''; };
const datosCom = x => ({name: x.name, ruc: x.ruc || '', giro: x.giro || '', riel: x.riel, afil: x.afil || '', yappy_cuenta: /^(\(?\+?507\)?[\s-]?)?6\d/.test(String(x.yappy_cuenta || '').trim()) ? normCel(x.yappy_cuenta) : (x.yappy_cuenta || '').trim(), soporte: x.soporte || '', fee: leerPct(x.fee), cargo: leerPct(x.cargo)});  /* en %: el servidor guarda la fracción */
const rielSelect = (id, v) => selectF(id, 'riel', RIELES, rielClave(v) || 'simulado');
V['o-comercios'] = () => shell('o-comercios', head('Comercios', 'Cada comercio cobra en su propia cuenta, con su pasarela y su afiliación. aCuotas le factura su tarifa aparte.') +
 `<div class="ac-tablewrap">${tabla([['Comercio'], ['Pasarela'], ['Pagos'], ['Tarifa', 1], ['Cargo al comprador', 1], ['Planes', 1], ['Estado'], ['']], S.merchants.map(m => [`<strong>${esc(m.name)}</strong><span class="ac-help u-block">RUC ${esc(m.ruc || '—')}${m.giro ? ' · ' + esc(m.giro) : ''}</span>`,
   esc(rielTxt(m.riel)) + `<span class="ac-help u-block ac-num">${m.afil ? 'Afiliación ' + esc(m.afil) : 'Sin afiliación'}</span>` + (m.yappy_cuenta ? `<span class="ac-help u-block">Yappy ${esc(m.yappy_cuenta)}</span>` : ''),
   pagosBadge(m), pct(m.fee) + ' %' + (m.nota ? `<span class="ac-help u-block">${esc(m.nota)}</span>` : ''), pct(m.cargo) + ' %', merchantPlans(m).length, ST_COM(m),
   `<span class="p-row u-tight"><button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-act="o-com-editar" data-id="${esc(m.id)}" aria-label="Editar ${esc(m.name)}">Editar</button>${m.st === 'alta' ? `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="o-activar" data-id="${esc(m.id)}" aria-label="Activar ${esc(m.name)}">Activar</button>` : PROD ? `<button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-act="o-com-suspender" data-id="${esc(m.id)}" aria-label="${m.st === 'suspendido' ? 'Reactivar' : 'Suspender'} ${esc(m.name)}">${m.st === 'suspendido' ? 'Reactivar' : 'Suspender'}</button>` : ''}</span>`]), 'Todavía no hay comercios. Da de alta el primero abajo.')}</div>
 <div class="ac-grid p-two"><form class="ac-card ac-stack" id="f-com" novalidate><div class="ac-card__head"><h2>Dar de alta un comercio</h2></div>
  <div class="ac-field"><label class="ac-label" for="k-n">Nombre comercial</label><input class="ac-input" id="k-n" data-k="name" maxlength="80" autocomplete="off" required></div>
  <div class="ac-field"><label class="ac-label" for="k-r">RUC</label><input class="ac-input" id="k-r" data-k="ruc" maxlength="30" autocomplete="off"></div>
  <div class="ac-field"><label class="ac-label" for="k-p">Pasarela</label>${rielSelect('k-p', 'simulado')}<span class="ac-help">Con el riel simulado, todo cobro es de prueba. Las credenciales de la pasarela se cargan aparte y se guardan cifradas.</span></div>
  <div class="ac-field"><label class="ac-label" for="k-a">Afiliación con su banco</label><input class="ac-input" id="k-a" data-k="afil" maxlength="40" autocomplete="off"><span class="ac-help">Opcional ahora; es obligatoria para activarlo.</span></div>
  <div class="p-row"><div class="ac-field"><label class="ac-label" for="k-f">Tarifa de aCuotas, en %</label><input class="ac-input" id="k-f" data-k="fee" inputmode="decimal" value="${pct(FEE)}"></div><div class="ac-field"><label class="ac-label" for="k-c">Cargo al comprador, en %</label><input class="ac-input" id="k-c" data-k="cargo" inputmode="decimal" value="${pct(CARGO)}"></div></div>
  <span class="ac-help">Tarifa y cargo: 0, o de 0.1 a 10 %, con hasta 2 decimales. La tarifa se cobra sobre el precio de cada cuota cobrada, más ITBMS.</span>
  <span class="ac-error" id="k-e" role="alert" hidden></span>
  <div><button class="ac-btn ac-btn--primary" type="submit">Crear comercio</button></div></form>
  ${card('Qué se necesita para activar', `<ul class="ac-paylist"><li><span><b>Pasarela y afiliación del comercio con su banco</b><span class="ac-help">Con permiso para cobros sin el comprador presente</span></span></li><li><span><b>Credenciales de la pasarela</b><span class="ac-help">Primero de pruebas, después de producción</span></span></li><li><span><b>Contrato con aCuotas</b><span class="ac-help">Tarifa, cargo y política de cancelación</span></span></li><li><span><b>Cobro de prueba</b><span class="ac-help">Uno aprobado y uno rechazado antes de vender</span></span></li></ul><p class="ac-help">País Panamá, moneda USD y zona horaria de Panamá por omisión. Mientras el riel sea el simulado o los rieles reales estén apagados, el comercio queda en «Pagos de prueba».</p>`)}</div>`, 1);
const altaComercio = f => { const x = {}; f.querySelectorAll('[data-k]').forEach(i => { x[i.dataset.k] = i.value.trim(); }); const er = errCom(x), o = document.getElementById('k-e');
  /* Ronda 8: cada error marca su campo (con el foco) y se quitan las marcas del error anterior. */
  f.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid'));
  o.innerHTML = er ? ic('alert', 1) + esc(er) : ''; o.hidden = !er;
  if (er) { const k = /nombre/i.test(er) ? 'name' : /tarifa/i.test(er) ? 'fee' : /cargo/i.test(er) ? 'cargo' : /Yappy/.test(er) ? 'yappy_cuenta' : /afiliaci/i.test(er) ? 'afil' : '', i = k && f.querySelector('[data-k="' + k + '"]');
    if (i) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', 'k-e'); i.focus(); } return; }
  /* Ronda 8: RUC o afiliación repetidos (409 ruc_repetido / afiliacion_repetida) y nombre_invalido van debajo del formulario, con el foco en su campo. */
  servidorDlg('POST', '/v1/interno/comercios', {comercio: datosCom(x)}, () => { f.reset && f.reset(); }).then(r => { if (!(r && r.e)) { draw(); return; }
    const i = document.getElementById(CAMPO_COM[(r.e.detalle || {}).campo] ? 'k-' + CAMPO_COM[r.e.detalle.campo] : '');
    f.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
    o.innerHTML = ic('alert', 1) + esc(errorTxt(r.e)); o.hidden = false; if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); } }); };
const CAMPO_COM = {name: 'n', ruc: 'r', afil: 'a'};
const comercioDialog = m => ask({title: 'Editar ' + esc(m.name), ok: 'Guardar cambios',
  body: campo('ce-n', 'Nombre comercial', inputF('ce-n', 'name', m.name, 'maxlength="80" autocomplete="off"'), '') + campo('ce-r', 'RUC', inputF('ce-r', 'ruc', m.ruc || '', 'maxlength="30" autocomplete="off"'), '') +
    campo('ce-g', 'Giro', inputF('ce-g', 'giro', m.giro || '', 'maxlength="60" autocomplete="off"'), 'Qué vende: eventos, tienda, academia…') +
    campo('ce-p', 'Pasarela', rielSelect('ce-p', m.riel), 'Simulado: todo cobro es de prueba.') + campo('ce-a', 'Afiliación con su banco', inputF('ce-a', 'afil', m.afil || '', 'maxlength="40" autocomplete="off"'), 'Obligatoria para activarlo.') +
    campo('ce-y', 'Cuenta de Yappy', inputF('ce-y', 'yappy_cuenta', m.yappy_cuenta || '', 'maxlength="40" autocomplete="off" placeholder="@comercio o 6000-0000"'), 'Vacía: no se ofrece Yappy a sus compradores.') +
    campo('ce-s', 'Soporte para sus compradores', inputF('ce-s', 'soporte', m.soporte && typeof m.soporte === 'object' ? m.soporte.correo || m.soporte.whatsapp || '' : m.soporte || '', 'maxlength="80" autocomplete="off"'), 'Correo o WhatsApp que ven sus compradores.') +
    `<div class="p-row">${campo('ce-f', 'Tarifa, en %', inputF('ce-f', 'fee', pct(m.fee != null ? m.fee : FEE), 'inputmode="decimal"'), '')}${campo('ce-c', 'Cargo al comprador, en %', inputF('ce-c', 'cargo', pct(m.cargo != null ? m.cargo : CARGO), 'inputmode="decimal"'), '')}</div><p class="ac-help">0, o de 0.1 a 10 %, con hasta 2 decimales. La tarifa nueva vale para los cobros desde hoy; el cargo al comprador, solo para planes nuevos.</p>`,
  check: x => errCom(x) || (m.st === 'activo' && (!x.afil || !x.riel) ? 'Un comercio activo necesita pasarela y afiliación.' : ''),
  mantener: 1, run: async (_, x) => { const d = datosCom(x), o = await servidorDlg('PUT', '/v1/interno/comercios/' + enc(m.id), Object.assign({comercio: d}, d)); return o && o.e ? Object.assign(o, {campo: CAMPO_COM[(o.e.detalle || {}).campo] ? 'ce-' + CAMPO_COM[o.e.detalle.campo] : ''}) : o; }});
/* Ronda 6: los montos de la factura salen del servidor (o, en la demo, de la tarifa congelada de cada cobro): nunca de la tarifa de hoy. */
const totalFactura = (m, mes) => { const t = tarifaMes(m, mes); return t ? {base: t.base, fee: t.monto, itbms: t.itbms, total: t.total, t} : null; };
V['o-conciliacion'] = () => { const ini = S.merchants.filter(x => x.st !== 'alta').map(x => x.desde).filter(Boolean).sort()[0], xs = meses(ini), m = mesDe('mes', xs), cerr = mesCerrado(m); if (!S.f.oag) S.f.oag = 'comercio';
  const ms = S.merchants.filter(x => x.st !== 'alta' && (!x.desde || String(x.desde).slice(0, 7) <= m));
  return shell('o-conciliacion', head('Conciliación y tarifa', 'Por comercio y por mes: lo cobrado, la tarifa sobre el precio cobrado, el ITBMS y el total de cada factura.', csv('conciliacion-' + m + '.csv', '/v1/interno/conciliacion.csv?mes=' + m)) +
 `<div class="ac-filterbar">${mesSel('mes', xs)}${seg('oag', [['comercio', 'Por comercio'], ['afil', 'Por afiliación']], 'Agrupar')}</div>
 <div class="p-row u-tight p-cierre">${enCurso(m) ? '<span class="ac-help">El mes en curso se cierra al terminar. Ahí se emiten las facturas.</span>' : cerr ? `${badge('success', 'lock', 'Mes cerrado')}<span class="ac-help">${cerr === true ? '' : 'Cerrado el ' + esc(fechaCierre(cerr)) + '. '}Ya puedes marcar las facturas como emitidas.</span>` : `<button class="ac-btn ac-btn--primary ac-btn--sm" type="button" data-act="o-cerrar-mes" data-id="${m}">Cerrar ${mesTxt(m)}</button><span class="ac-help">Las facturas se emiten con el mes cerrado.</span>`}</div>
 ${sinReporte(1)}
 ${S.f.oag === 'afil' ? `<div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Por afiliación · ${mesTxt(m)}</h2><span class="ac-help">Lo cobrado con la afiliación de cada comercio o promotor ante su banco, para cuadrar con el reporte de cada pasarela.</span></div></div>${tablaAfil(S.plans, m)}</div>` : ''}
 <div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Facturas de ${mesTxt(m)}</h2><span class="ac-help">Tarifa sobre el precio de las cuotas cobradas, sin el cargo por servicio de cuotas</span></div></div>${tabla([['Comercio'], ['Cobros', 1], ['Cobrado', 1], ['Reembolsos', 1], ['Precio cobrado', 1], ['Tarifa', 1], ['ITBMS', 1], ['Total factura', 1], ['Factura']], ms.map(x => { const ps = merchantPlans(x), c = cobrado(ps, m), n = cobros(ps).filter(i => i.ok && i.f.slice(0, 7) === m).length, k = x.id + '|' + m, st = c > 0 || enCurso(m) ? factSt(x.id, m) : 'sin', t = totalFactura(x, m), fv = factVal(k) || {}, q = v => t ? usd(v) : '…';
   return [`<strong>${esc(x.name)}</strong><span class="ac-help u-block">${t && t.t.base ? tasaCorta(t.t) : pct(x.fee) + ' %'}</span>`, n, usd(t && t.t.cobrado ? t.t.cobrado : c), usd(devuelto(ps, m)), q(t && t.base), q(t && t.fee) + (t && t.t.tasas.length > 1 ? `<span class="ac-help u-block">${esc(tasasTxt(t.t))}</span>` : ''), q(t && t.itbms), `<strong>${q(t && t.total)}</strong>`, `<div class="p-fact">${(st === 'sin' ? badge('neutral', 'minus', 'Sin cobros') : factBadge(st)) + (fv.numero ? `<span class="ac-num p-fact__n">${esc(fv.numero)}</span>` : '')}` +
    (st === 'por_emitir' ? (cerr ? `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="o-factura" data-id="${k}">Marcar emitida</button>` : '<span class="ac-help">Cierra el mes para emitirla</span>') : st === 'emitida' ? `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="o-factura" data-id="${k}">Marcar pagada</button>` : '') + '</div>']; }), 'No hay comercios activos en ' + mesTxt(m))}</div>
 ${concYappyOps(ms, m)}
 <p class="ac-help">La tarifa lleva ITBMS del ${pct(ITBMS)} % y no se revierte con un reembolso.</p>`, 1); };
/* Ronda 8: el bloque «yappy» de cada comercio en GET /v1/interno/conciliacion (comercios[].yappy): una fila por comercio con
   Yappy recibido de más, devuelto, por devolver y pagos tarde, y debajo los movimientos. Sin respuesta aún, con las mismas reglas. */
const concYappyOps = (ms, m) => { const d = PROD && typeof usar === 'function' ? usar('/v1/interno/conciliacion?mes=' + m).data : null;
  const xs = ms.map(x => ({x, y: yappyConc(d && (d.comercios || []).find(c => c.id === x.id) ? (d.comercios.find(c => c.id === x.id) || {}).yappy : null, merchantPlans(x), m)})).filter(o => o.y.filas.length);
  if (!xs.length) return '';
  const tot = k => r2(xs.reduce((t, o) => t + (o.y[k] || 0), 0)), nt = xs.reduce((t, o) => t + (o.y.pagos_tarde || []).length, 0);
  return `<div class="ac-tablewrap p-conc-yappy" id="conc-yappy"><div class="ac-tablewrap__bar"><div><h2>Yappy recibido de más · ${mesTxt(m)}</h2><span class="ac-help">Por comercio: pagos con Yappy que no se aplicaron al plan y su devolución desde la cuenta Yappy del comercio. No son cobros: no llevan tarifa.</span></div></div>${tabla([['Comercio'], ['Recibido de más', 1], ['Devuelto', 1], ['Por devolver', 1], ['Pagos tarde', 1], ['']], xs.map(o => [`<strong>${esc(o.x.name)}</strong>`, usd(o.y.recibido_de_mas || 0), usd(o.y.devuelto || 0), o.y.por_devolver ? `<strong>${usd(o.y.por_devolver)}</strong>` : usd(0), (o.y.pagos_tarde || []).length, o.y.por_devolver ? `<a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#o-yappy" data-f="oy" data-v="dev">Ver en Pagos con Yappy</a>` : '']).concat(xs.length > 1 ? [['<strong>Total</strong>', usd(tot('recibido_de_mas')), usd(tot('devuelto')), usd(tot('por_devolver')), nt, '']] : []))}</div>
 <div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Movimientos de Yappy</h2><span class="ac-help">Lo recibido de más y cada devolución, con su referencia de Yappy</span></div></div>${tablaYappyMov(xs.flatMap(o => o.y.filas), true)}</div>`; };
const fechaCierre = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? largo(v) : typeof fechaHora === 'function' ? fechaHora(v) : String(v);

V['o-avisos'] = () => shell('o-avisos', head('Avisos y notificaciones', 'Lo que el sistema le dice al comprador y al sistema del comercio. Si un webhook no llega, se reintenta y aparece aquí.') +
 `<div class="ac-grid p-two">${avisosOperacion()}</div>
 <div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Webhooks al comercio</h2><span class="ac-help">Firmados y con reintentos. «Simulado» quiere decir que el comercio no tiene URL: no salió.</span></div></div>${tabla([['Fecha'], ['Comercio'], ['Evento'], ['Plan'], ['Intentos', 1], ['Estado'], ['Detalle'], ['']], allHooks().slice().sort((a, b) => (a.st === 'fallido' ? 0 : 1) - (b.st === 'fallido' ? 0 : 1) || (a.f < b.f ? 1 : -1)).slice(0, 15).map(h => [largo(h.f), esc(h.merchant), `<span class="ac-num">${esc(h.t)}</span>`, `<a href="#o-plan" data-sel="${esc(h.plan)}">${esc(String(h.plan).toUpperCase())}</a>`, h.n || 1, hookBadge(h), hookDetalle(h), h.st === 'fallido' ? `<button class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" type="button" data-act="o-hook" data-id="${esc(h.id)}">Reenviar</button>` : '']), 'Todavía no hay webhooks')}</div>
 <div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Avisos al comprador</h2><span class="ac-help">Últimos 10. Mientras no esté conectado el envío real, quedan como «Simulado» en la bandeja de salida.</span></div></div>${tabla([['Fecha'], ['Comprador'], ['Plantilla'], ['Canal'], ['Estado']], allAvisos().slice().sort((a, b) => a.f < b.f ? 1 : -1).slice(0, 10).map(a => [largo(a.f), esc(a.buyer || ''), esc(a.t), esc(a.canal || ''), avisoBadge(a)]), 'Todavía no hay avisos')}</div>
 ${card('Plantillas de aviso', `<ul class="ac-paylist">${[['Plan confirmado', 'Con el calendario, el total y la política'], ['Recordatorio', (diasPlataforma().length ? diasTxt(diasPlataforma()) + ' antes de cada cobro' : 'Sin recordatorios predeterminados') + ', o los días propios del comercio'], ['Cobro exitoso', 'Con el comprobante'], ['Cobro fallido', 'El mismo día, con enlace para pagar con otra tarjeta'], ['Plan completado', 'Con la entrega'], ['Plan caído o cancelado', 'Con el monto que se devuelve'], ['Evento pospuesto o cancelado', 'Con las opciones del comprador']].map(x => `<li><span><b>${x[0]}</b><span class="ac-help">${x[1]}</span></span><strong class="u-val">Correo y WhatsApp</strong></li>`).join('')}</ul>`)}`, 1);

/* Estado honesto de cada webhook y de cada aviso: «Simulado» (no salió) no es «Entregado» ni «Enviado». */
const hookSim = h => 'Simulado: no salió';
const hookBadge = h => h.st === 'entregado' ? badge('success', 'check', 'Entregado') : h.st === 'simulado' ? badge('neutral', 'minus', hookSim(h)) : h.st === 'pendiente' ? badge('neutral', 'clock', 'Por enviar') : h.st === 'fallido' ? badge('serious', 'alert', 'Falló') : badge('neutral', 'minus', esc(h.st || 'Sin estado'));
const hookDetalle = h => { const e = h.e || {}, cod = e.http || h.http || h.codigo_http, mot = e.motivo || h.motivo || h.error, url = e.url || h.url;
  return [url ? `<span class="ac-num p-url">${esc(url)}</span>` : '', cod ? `<span class="ac-help u-block">HTTP ${esc(cod)}</span>` : '', mot ? `<span class="ac-help u-block">${esc(mot)}</span>` : ''].join('') || '<span class="ac-help">—</span>'; };
/* Un aviso cuyos mensajes quedaron todos «simulado» no salió, aunque el aviso diga «enviado». */
const avisoSt = a => Array.isArray(a.mensajes) && a.mensajes.length && a.mensajes.every(x => x.st === 'simulado') ? 'simulado' : a.st;
const avisoBadge = a => (a = Object.assign({}, a, {st: avisoSt(a)})).st === 'enviado' || a.st === 'entregado' ? badge('success', 'check', 'Enviado') : a.st === 'fallido' ? badge('serious', 'alert', 'Falló') : a.st === 'pendiente' ? badge('neutral', 'clock', 'Por enviar') : badge('neutral', 'minus', 'Simulado');

/* ---------- Acciones de operación que no son del plan ---------- */
const A_OPS = {
  /* Pausar y reanudar mandan {pausa: true|false} explícito: el botón dice lo que va a pasar según el estado. */
  'o-sub-pausar': p => { const pausar = p.status !== 'pausado';
    ask({title: pausar ? 'Pausar la suscripción' : 'Reanudar la suscripción', body: `<p>${esc(p.buyer)} · ${esc(p.title)}. ${pausar ? 'No se cobra el próximo mes mientras esté en pausa.' : 'Los cobros mensuales vuelven a correr desde el próximo mes.'} Se le avisa al comprador.</p>`, motivo: 1, ok: pausar ? 'Pausar suscripción' : 'Reanudar suscripción', mantener: 1,
      run: m => servidorDlg('POST', '/v1/interno/planes/' + enc(p.id) + '/pausa', {pausa: pausar, motivo: m})}); },
  /* Confirmar Yappy: si la referencia ya se usó, se dice en el campo y el diálogo sigue abierto. */
  'o-yappy-ok': (p, a) => { const y = yappys().find(x => x.ref === a.dataset.ref); if (!y) return;
    ask({title: 'Confirmar el pago con Yappy', body: `<p>${esc(y.ref)} · ${usd(y.m)} de ${esc(y.p.buyer)}. Confírmalo solo si el pago aparece en el extracto de Yappy. Se aplica como abono a ${esc(y.p.title)}.</p>` + campo('dlg-yr', 'Referencia del extracto de Yappy', inputF('dlg-yr', 'referencia', '', 'maxlength="60" autocomplete="off"'), 'El número de la transacción en Yappy. Es obligatorio y queda en el historial del plan.'), ok: 'Confirmar pago', mantener: 1,
      check: x => (x.referencia || '').length < 3 ? ['dlg-yr', 'Escribe la referencia de la transacción en el extracto de Yappy.'] : '',
      run: async (_, x) => { const o = await servidorDlg('POST', '/v1/interno/yappy/' + enc(y.ref) + '/confirmacion', {ok: true, referencia: x.referencia});
        if (o && o.e && (o.e.codigo === 'referencia_repetida' || o.e.http === 409 && /referencia/i.test(errorTxt(o.e)))) { o.e = {mensaje: 'Esa referencia de Yappy ya se usó para confirmar otro pago. Revisa el extracto: cada pago tiene su propia referencia.'}; o.campo = 'dlg-yr'; } return o; }}); },
  'o-sub-cancelar': p => ask({title: 'Cancelar la suscripción', body: `<p>${esc(p.buyer)} · ${esc(p.title)}. No se harán más cobros. Lo ya cobrado, incluido el mes en curso, no se devuelve. Se le avisa al comprador y no se puede deshacer.</p>`, motivo: 1, ok: 'Cancelar suscripción', danger: 1,
    run: m => servidor('POST', '/v1/interno/planes/' + enc(p.id) + '/cancelacion', {motivo: m})}),
  'o-com-editar': (p, a) => { const m = S.merchants.find(x => x.id === a.dataset.id); if (m) comercioDialog(m); },
  'o-com-suspender': (p, a) => { const m = S.merchants.find(x => x.id === a.dataset.id); if (!m) return; const sus = m.st !== 'suspendido';
    ask({title: (sus ? 'Suspender ' : 'Reactivar ') + esc(m.name), body: sus ? '<p>Deja de vender a cuotas: su tienda, sus enlaces y su botón PÁGALO ya no crean planes nuevos. Los planes que ya existen siguen su curso.</p>' : '<p>Vuelve a vender a cuotas con su pasarela y su afiliación.</p>', motivo: 1, ok: sus ? 'Suspender comercio' : 'Reactivar comercio', danger: sus ? 1 : 0,
      run: mo => servidor('POST', '/v1/interno/comercios/' + enc(m.id) + '/suspension', {motivo: mo, activo: !sus})}); }
};

/* ---------- Anexo: pantallas, datos y endpoints propuestos ---------- */
const AX = {
 pantallas: [
  {rol: 'Consumidor', nota: 'Web adaptable hoy; es la base de la app. La tarjeta se captura en campos de la pasarela, nunca en campos propios.', items: [
   ['c-tienda', 'Botón PÁGALO en el checkout del comercio', 'Piloto', 'Orden del comercio: tipo, precio, descripción, referencia y evento. La página es del comercio; aCuotas solo aporta el botón.', 'Tocar PÁGALO', ['POST /v1/ordenes', 'GET /v1/ordenes/{id}']],
   ['c-confirmar', 'Confirma tu plan', 'Piloto', 'Comercio y producto. Opciones de cuotas que caben antes de la fecha límite. Calendario. Precio, cargo por servicio de cuotas, total y lo que se paga hoy. Fecha de corte del evento. Fecha en que vence la devolución total. Texto y versión de la política. Si no caben dos cuotas, no se ofrece.', 'Elegir cuotas y día de cobro. Capturar tarjeta. Aceptar autorización y política. Confirmar.', ['GET /v1/ordenes/{id}/opciones?dia=15', 'POST /v1/ordenes/{id}/captura', 'POST /v1/planes']],
   ['c-verificar', 'Verificación del banco (3D Secure)', 'Piloto', 'La muestra el banco. El prototipo la simula con aprobar o rechazar.', 'Aprobar o rechazar', ['GET /v1/planes/{id}/estado']],
   ['c-listo', 'Plan confirmado', 'Piloto', 'Monto pagado (primera cuota con su parte del cargo), próxima cuota y fecha.', 'Ver el plan', ['GET /v1/planes/{id}/estado']],
   ['c-enlace', 'Abrir un enlace de plan', 'Después', 'Ruta acuotas.com/p/{código}. Si el enlace está abierto, muestra la confirmación del plan. Si se usó, venció (7 días) o se anuló, lo dice y deja escribir otro código.', 'Abrir por código', ['GET /v1/enlaces/{codigo}']],
   ['c-entrar', 'Entrar con código de un solo uso', 'Piloto', 'Correo o celular; código de 6 dígitos con vencimiento.', 'Pedir código. Verificar código.', ['POST /v1/acceso/codigo', 'POST /v1/acceso/verificar']],
   ['c-planes', 'Mis planes', 'Piloto', 'Planes del comprador con tipo, comercio, estado, avance y monto. Avisos de cuota fallida y de evento pospuesto. Próximos cobros.', 'Abrir un plan', ['GET /v1/mis/planes']],
   ['c-plan', 'Detalle del plan', 'Piloto', 'Cuotas con estado y fecha. Precio, cargo, pagado y pendiente. Próxima cuota. Entrega (apartado o liberado). Fechas del evento. Tarjeta. Comprobantes. Estado del reembolso si el plan se cerró.', 'Pagar ahora. Pagar el saldo. Reintentar. Mantener el plan o pedir la devolución (evento pospuesto).', ['GET /v1/mis/planes/{id}', 'POST /v1/mis/planes/{id}/pagos', 'POST /v1/mis/planes/{id}/eleccion']],
   ['c-tarjeta', 'Cambiar tarjeta o pagar con otra', 'Después', 'Tarjeta actual y campos de la pasarela. Si hay una cuota fallida, la paga con la tarjeta nueva. En el piloto solo el enlace del aviso de cobro fallido.', 'Guardar tarjeta. Pagar la cuota fallida.', ['POST /v1/mis/planes/{id}/captura', 'POST /v1/mis/planes/{id}/medio-de-pago']],
   ['c-abonar', 'Abonar a tu plan', 'Piloto', 'Monto libre desde US$5 (o lo que quede; en mora, al menos la cuota vencida) hasta el saldo. Montos sugeridos. Tarjeta o Yappy. Vista previa: mascotitas, saldo, cuotas que quedan, fecha de la última cuota y a qué cuotas va el abono (desde la última hacia atrás).', 'Abonar con tarjeta (se aplica en el acto). Pagar con Yappy (crea una solicitud por confirmar).', ['GET /v1/mis/planes/{id}/abonos', 'GET /v1/mis/planes/{id}/abonos/vista-previa?monto=', 'POST /v1/mis/planes/{id}/abonos']],
   ['c-yappy', 'Pagar con Yappy', 'Piloto', 'Referencia Y-…, QR, monto, cuenta del comercio y vencimiento (24 horas). Estado de la solicitud: por confirmar, confirmado, rechazado o vencido; lo aplicado y lo devuelto.', 'Simular pago en Yappy (solo demo).', ['POST /v1/demo/yappy/{ref}/pago']],
   ['c-cancelar', 'Cancelar el plan', 'Piloto', 'Lo pagado, el cargo que se retiene o se devuelve, el monto a devolver, la tarjeta y la fecha máxima de inicio del reembolso.', 'Cancelar el plan', ['GET /v1/mis/planes/{id}/cancelacion', 'POST /v1/mis/planes/{id}/cancelacion']],
   ['c-plan', 'Detalle de la suscripción', 'Después', 'Monto mensual, próximo cobro, últimos cobros y estado.', 'Pausar, reanudar o cancelar', ['GET /v1/mis/planes/{id}', 'POST /v1/mis/planes/{id}/pausa', 'DELETE /v1/mis/planes/{id}/pausa', 'POST /v1/mis/planes/{id}/cancelacion']]]},
  {rol: 'Comercio', nota: 'Panel web. En el piloto el comercio es uno solo y basta con Planes, Cobros y Conciliación; lo demás viene después.', items: [
   ['m-resumen', 'Resumen', 'Después', 'Ventas a cuotas, cobrado del mes, por cobrar y cuotas fallidas. Planes por tipo. Tarifa del mes. Próximos cobros. Boletos devueltos y compras por entregar.', 'Ir a cada sección', ['GET /v1/comercio/resumen']],
   ['m-planes', 'Planes', 'Piloto', 'Lista con comprador, tipo, compra, avance, cobrado, total y estado. Filtros por tipo y estado.', 'Filtrar. Abrir un plan.', ['GET /v1/comercio/planes?tipo=&estado=']],
   ['m-plan', 'Detalle del plan', 'Piloto', 'Cuotas, intentos de cobro con referencia, historial, comprador, entrega, fechas del evento y reembolso.', 'Marcar como entregado (productos)', ['GET /v1/comercio/planes/{id}', 'POST /v1/comercio/planes/{id}/entrega']],
   ['m-cobros', 'Cobros', 'Piloto', 'Cada intento: fecha, comprador, concepto, tipo, monto, resultado con motivo normalizado y referencia de la pasarela.', 'Filtrar por resultado', ['GET /v1/comercio/cobros?resultado=&desde=&hasta=']],
   ['m-conciliacion', 'Conciliación', 'Piloto', 'Por mes: cobrado, reembolsos, neto, cuadre diario contra el reporte de la pasarela, tarifa de aCuotas con ITBMS y estado de la factura.', 'Cambiar de mes. Exportar CSV.', ['GET /v1/comercio/conciliacion?mes=&agrupar=afiliacion', 'GET /v1/comercio/conciliacion.csv?mes=', 'GET /v1/comercio/facturas']],
   ['m-productos', 'Productos y eventos', 'Después', 'Catálogo con tipo, precio, cuotas y entrega. Por evento: fecha, última cuota, corte y boletos apartados, liberados y devueltos. Boletos para la reventa.', 'Cambiar los días de última cuota y de corte. Cambiar quién cobra ante el banco (comercio o promotor, con su afiliación).', ['GET /v1/comercio/productos', 'GET /v1/comercio/eventos/{id}', 'PATCH /v1/comercio/eventos/{id}', 'PUT /v1/comercio/eventos/{id}/mor', 'GET /v1/comercio/boletos?estado=devuelto']],
   ['m-enlace', 'Enlace de plan', 'Después', 'Formulario: tipo, descripción, precio y máximo de cuotas. Enlace creado. Tabla de enlaces: abierto, usado (con su plan), vencido a los 7 días o anulado.', 'Crear, copiar, abrir y anular el enlace', ['POST /v1/comercio/enlaces', 'GET /v1/comercio/enlaces', 'POST /v1/comercio/enlaces/{codigo}/anulacion']],
   ['m-boton', 'Botón PÁGALO e integración', 'Piloto', 'Vista del botón, datos de la orden, llaves, URL de avisos y últimos webhooks enviados.', 'Probar el botón', ['GET /v1/comercio/integracion', 'GET /v1/comercio/webhooks/envios']],
   ['m-cuenta', 'Cuenta de cobro', 'Después', 'Banco, pasarela, afiliación y modo. Tarifa de aCuotas y cargo al comprador. Facturas. Recordatorios a sus compradores (días antes de cada cobro). Usuarios.', 'Cambiar los días de recordatorio o volver a los de aCuotas', ['GET /v1/comercio/cuenta', 'GET /v1/comercio/facturas', 'GET /v1/comercio/usuarios', 'GET /v1/comercio/avisos', 'PUT /v1/comercio/avisos']]]},
  {rol: 'Operación', nota: 'La hoja de ruta pide Django admin con doble factor para el piloto. Estas pantallas muestran qué debe poder hacer ese admin; se pueden construir aparte después.', items: [
   ['o-resumen', 'Resumen de operación', 'Piloto', 'Cobros de hoy, aprobación al primer intento, planes con cuota fallida, reembolsos por iniciar, estado de la tarea diaria, próximos cortes y lista de atención. La tarea diaria cobra las cuotas del día, reintenta a los 2 y 5 días, cancela al vencer los 7 días de gracia o al llegar el corte del evento, avisa antes de cada cobro (por omisión 7 y 2 días antes; los días los edita operación y cada comercio), vence los enlaces de más de 7 días, mantiene los planes de eventos pospuestos sin elección tras 30 días y marca los reembolsos que el banco ya acreditó.', 'Correr la tarea diaria', ['GET /v1/interno/resumen', 'POST /v1/interno/tarea-diaria']],
   ['o-planes', 'Planes', 'Piloto', 'Búsqueda por comprador, cédula, correo o plan. Filtro por estado.', 'Buscar. Abrir un plan.', ['GET /v1/interno/planes?q=&estado=']],
   ['o-plan', 'Detalle del plan', 'Piloto', 'Todo lo del comercio más cédula, consentimiento (fecha, versión, IP y cobro inicial) y avisos enviados.', 'Reintentar cobro. Dar por caído. Cancelar. Registrar o cerrar contracargo. Agregar nota. Todas con motivo obligatorio.', ['GET /v1/interno/planes/{id}', 'POST /v1/interno/planes/{id}/reintento', 'POST /v1/interno/planes/{id}/caida', 'POST /v1/interno/planes/{id}/cancelacion', 'POST /v1/interno/planes/{id}/contracargo', 'POST /v1/interno/planes/{id}/notas']],
   ['o-cobros', 'Cobros', 'Piloto', 'Cola de hoy, cuotas fallidas con motivo, intentos y fecha de caída, y últimos intentos.', 'Correr la cola', ['GET /v1/interno/cobros?vista=hoy|fallidos|todos']],
   ['o-reembolsos', 'Reembolsos y disputas', 'Piloto', 'Reembolsos con motivo, monto a devolver, monto retenido, fecha límite y estado. Contracargos abiertos.', 'Iniciar. Registrar por transferencia. Marcar completado.', ['GET /v1/interno/reembolsos', 'POST /v1/interno/reembolsos/{id}/inicio', 'POST /v1/interno/reembolsos/{id}/transferencia', 'POST /v1/interno/reembolsos/{id}/cierre']],
   ['o-yappy', 'Pagos con Yappy', 'Piloto', 'Solicitudes de Yappy con referencia, comprador, comercio, afiliación, monto, vencimiento y estado. Totales por estado.', 'Confirmar un pago (se aplica como abono; en mora, primero a la cuota fallida). Rechazarlo, con motivo.', ['GET /v1/interno/yappy?estado=', 'POST /v1/interno/yappy/{ref}/confirmacion']],
   ['o-eventos', 'Eventos', 'Piloto', 'Fecha, última cuota, corte y planes por estado de cada evento.', 'Cambiar quién cobra ante el banco. Cancelar o posponer un evento, con motivo. Actúa sobre todos sus planes. Al cancelar, sus productos salen de la venta y sus enlaces abiertos se anulan. Al posponer, quien no elige en 30 días mantiene su plan.', ['GET /v1/interno/eventos', 'PUT /v1/interno/eventos/{id}/mor', 'POST /v1/interno/eventos/{id}/cancelacion', 'POST /v1/interno/eventos/{id}/posposicion']],
   ['o-comercios', 'Comercios', 'Piloto', 'Comercio, RUC, pasarela, modo, tarifa, cargo y estado. Formulario de alta.', 'Crear comercio. Activarlo con los cuatro requisitos marcados y al menos un producto a la venta.', ['GET /v1/interno/comercios', 'POST /v1/interno/comercios', 'POST /v1/interno/comercios/{id}/activacion']],
   ['o-conciliacion', 'Conciliación y tarifa', 'Piloto', 'Por comercio y mes: cobros, cobrado, reembolsos, reporte de la pasarela, diferencia, tarifa y factura.', 'Exportar CSV. Cerrar el mes: emite una factura por comercio con cobros. Marcar factura emitida o pagada.', ['GET /v1/interno/conciliacion?mes=&agrupar=afiliacion', 'GET /v1/interno/conciliacion.csv?mes=', 'POST /v1/interno/cierres', 'PATCH /v1/interno/facturas/{id}']],
   ['o-avisos', 'Avisos y notificaciones', 'Piloto', 'Webhooks con intentos y estado. Avisos al comprador con plantilla y canal. Recordatorios antes de cada cobro: días predeterminados (7 y 2) y comercios con días propios. Plantillas.', 'Reenviar un webhook · Cambiar los días de recordatorio', ['GET /v1/interno/webhooks/envios', 'POST /v1/interno/webhooks/envios/{id}/reenvio', 'GET /v1/interno/avisos', 'GET /v1/interno/ajustes/avisos', 'PUT /v1/interno/ajustes/avisos']]]}],
 recursos: [
  ['Orden', 'id, comercio, tipo, precio, moneda, descripción, referencia del comercio, evento, URL de regreso', 'Nueva. Es lo que manda el botón o el enlace antes de que exista el plan.'],
  ['Opción de cuotas', 'número de cuotas, fechas y montos, cargo, total, monto de hoy, fecha de devolución total, política y versión', 'Se calcula con PlantillaPlan y Evento. No se guarda.'],
  ['Plan', 'id, tipo, comercio, comprador, producto, evento, precio, cargo, total, estado, motivo de cierre, cobrador, versión de términos, fecha de devolución total, elección pendiente', 'Plan'],
  ['Cuota', 'número, fecha, monto, estado, fecha de pago, fecha del fallo', 'Cuota'],
  ['Intento de cobro', 'referencia, fecha, cuota, monto, tipo (CIT, MIT, reintento, comprador, saldo), resultado, motivo normalizado', 'IntentoDeCobro'],
  ['Evento del historial', 'fecha, tipo, detalle, quién', 'EventoPlan'],
  ['Consentimiento', 'tipo, texto, versión, fecha, IP, cobro inicial', 'Consentimiento'],
  ['Entrega', 'estado (apartado, liberado, devuelto al inventario, listo para entregar, entregado), boletos', 'Entrega'],
  ['Reembolso', 'plan, motivo, monto a devolver, monto retenido, estado, fecha de cálculo, fecha límite, vía', 'Nueva. La hoja de ruta lo trata como operación del riel; la interfaz necesita su estado.'],
  ['Medio de pago', 'marca, últimos 4, vencimiento; el token nunca sale del servidor', 'MedioDePago'],
  ['Comprador', 'nombre, cédula, correo, celular', 'Comprador'],
  ['Comercio', 'nombre, RUC, país, zona horaria, pasarela, modo, afiliación, tarifa, cargo al comprador, estado', 'Comercio y Riel'],
  ['Producto', 'tipo, título, precio, máximo de cuotas, frecuencia, entrega retenida', 'Producto y PlantillaPlan'],
  ['Evento', 'título, fecha, lugar, promotor, días para la última cuota, días para el corte, estado, fecha anterior y fecha del anuncio si se pospuso', 'Evento y PlantillaPlan'],
  ['Conciliación', 'comercio, mes, cobros, cobrado, reembolsos, reporte de la pasarela, diferencia', 'Conciliacion'],
  ['Factura de tarifa', 'comercio, mes, base, tarifa, impuesto, total, estado', 'FacturaFee'],
  ['Envío de webhook', 'fecha, evento, plan, intentos, estado', 'WebhookEnvio'],
  ['Aviso', 'fecha, plan, plantilla, canal, estado', 'Aviso']],
 estados: [
  ['Plan', 'activo, en mora (la interfaz dice «cuota fallida»), completado, caído, cancelado. Suscripción: activo, pausado, cancelado.'],
  ['Cuota', 'pendiente, cobrando, pagada, fallida, anulada. El prototipo no dibuja «cobrando»: dura segundos.'],
  ['Entrega', 'apartado, liberado, devuelto al inventario. Para productos: listo para entregar y entregado.'],
  ['Reembolso', 'por iniciar, iniciado, completado. Falta dibujar «falló en la pasarela».'],
  ['Evento', 'programado, pospuesto, cancelado, realizado.'],
  ['Comercio', 'en alta, activo.'],
  ['Factura de tarifa', 'por emitir, emitida, pagada.']],
 webhooks: ['plan.creado', 'cuota.pagada', 'cuota.fallida', 'plan.completado', 'plan.caido', 'plan.cancelado', 'cobrador.cambiado (financieras, apagado en el piloto)'],
 publicas: [
  ['GET /v1/publico/condiciones', 'Cargo al comprador, cuotas permitidas por tipo, día de cobro (15 o 30), días de recordatorio antes de cada cobro (por omisión 7 y 2; con ?comercio=, los de ese comercio), reintentos, gracia, última cuota E−37 y corte E−30. Nunca la tarifa del comercio. Las dos páginas la leen al cargar (con respaldo local).', 'Páginas de producto (comprador y comercio)'],
  ['GET /v1/publico/simulacion?precio=&cuotas=&tipo=&dia=&fecha_evento=', 'Vista del comprador, sin tarifa ni neto: cuotas con fecha y monto, cargo y total, con la misma función que GET /v1/ordenes/{id}/opciones (en eventos, nada después de E−37). También POST con los datos en el cuerpo.', 'Calculadora de la página del comprador'],
  ['GET /v1/publico/simulacion-comercio?precio=&cuotas=&tipo=', 'Sin sesión: lo mismo más la tarifa (3 % o la del comercio), el ITBMS y el neto por cuota y del plan. La tarifa es pública (decisión del 14 dic). También POST.', 'Calculadora de la página de comercios'],
  ['POST /v1/publico/solicitudes-comercio', 'Solicitud de alta de un comercio desde su página: negocio, contacto, RUC, tipo de venta, correo y teléfono. Crea el comercio «en alta» que operación activa y, en ERPNext, un Lead (fuente «aCuotas web»).', 'Página del comercio, sección «Empezar»']],
 reglas: [
  ['Cargo por servicio de cuotas', '4 % del precio, repartido en partes iguales en cada cuota', 'Aprobado el 14 dic 2026. Configurable por comercio. Las suscripciones no lo llevan.'],
  ['Tarifa de aCuotas', '3 % de cada cuota cobrada, más ITBMS del 7 %', 'Aprobado el 14 dic 2026. Configurable por comercio: puede ser menor para algunos comercios (en la demo, Boletos Mar Azul). Se factura por mes y no se revierte con un reembolso.'],
  ['Total por plan en cuotas', '7 %: 4 % del comprador y 3 % del comercio', 'Aprobado el 14 dic 2026.'],
  ['Última cuota de un evento', '37 días antes del evento', 'Decidido. Configurable por evento.'],
  ['Corte de un evento', '30 días antes del evento', 'Decidido. Configurable por evento.'],
  ['Calendario', 'Primera cuota al confirmar y una por mes, el 15 o el 30. Si la última pasa de la fecha límite, se mueve a esa fecha cuando quedan al menos 14 días desde la anterior; si no, ese número de cuotas no se ofrece.', 'Supuesto de este prototipo.'],
  ['Cuota fallida', '7 días desde el aviso para pagarla, sin pasar del corte del evento. Hasta 3 reintentos.', 'Los 7 días vienen de la política. Los reintentos son supuesto de la hoja de ruta.'],
  ['Devolución total', 'Hasta 3 días hábiles desde la compra', 'Propuesta, pendiente de opinión legal. El prototipo cuenta de lunes a viernes, sin feriados.'],
  ['Cancelación posterior o plan caído', 'Se devuelve lo abonado y se retiene solo la parte del cargo ya cobrada; la que falta ya no se cobra', 'Aprobado el 14 dic 2026, pendiente de opinión legal.'],
  ['Productos y servicios', 'Igual que eventos, sin corte E−30: 100 % en los primeros 3 días hábiles; después, lo pagado menos el cargo ya cobrado. Se puede cancelar hasta recibir la compra.', 'Aprobado el 14 dic 2026, pendiente de opinión legal.'],
  ['Suscripciones', 'Sin cargo para el comprador; solo la tarifa al comercio. Se cancelan en cualquier momento, sin devolución del mes en curso.', 'Aprobado el 14 dic 2026.'],
  ['Evento cancelado', 'Se devuelve todo, con el cargo', 'Propuesta, pendiente de opinión legal.'],
  ['Evento pospuesto', 'El comprador mantiene el plan o pide la devolución total en 30 días', 'Propuesta. El prototipo pausa los cobros hasta que el comprador elige: es un supuesto.'],
  ['Inicio del reembolso', 'Máximo 3 días hábiles, a la misma tarjeta, desde la cuenta del comercio', 'Propuesta.'],
  ['Recordatorio de cobro', '7 y 2 días antes, editable', 'operación fija los predeterminados y cada comercio puede tener los suyos.']],
 pendientes: [
  'Yappy y cuenta de banco aparecen como «pronto»: la versión 1 cobra solo con tarjeta.',
  'Los abonos parciales no están dibujados. La hoja de ruta los deja fuera de la versión 1.',
  'Falta el estado «el reembolso falló en la pasarela» y la acción de anular un cobro desde operación.',
  'Financieras y cambio de cobrador no tienen pantalla: están apagados en el piloto.',
  'Evento pospuesto a una fecha anterior: el recálculo del calendario no está dibujado. El prototipo solo acepta fechas posteriores.',
  'Las reglas de pausa y cancelación de suscripciones son de ejemplo.',
  'Todos los textos legales son de ejemplo y esperan la opinión del abogado.',
  'Los endpoints son una propuesta de nombres para conversar: el equipo de desarrollo decide la forma final.']
};

V['x-anexo'] = () => (location.replace('#c-tienda'), ''); const _anexoNoPublico = () => `<main class="ac-site u-wide"><div class="ac-pagehead"><div><h1>Anexo para desarrollo</h1><p>Lista de pantallas de este prototipo, con los datos que muestra cada una y los endpoints que necesitaría. Los nombres siguen la hoja de ruta del motor de cobro. Todo es propuesta para conversar.</p></div><a class="ac-btn ac-btn--secondary ac-btn--plain" href="#x-galeria">Ver la galería</a></div>
 <div class="ac-alert ac-alert--info" role="status">${ic('info')}<div class="ac-alert__body"><span class="ac-alert__title">Cómo leerlo</span>«Piloto» es lo que pide la hoja de ruta para la versión 1 con eventos. «Después» es el producto completo, con los cuatro tipos. El prototipo no tiene backend: guarda datos de ejemplo en el navegador.</div></div>
 ${AX.pantallas.map(g => `<div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>${g.rol} · ${g.items.length} pantallas</h2><span class="ac-help">${g.nota}</span></div></div>${tabla([['Pantalla'], ['Fase'], ['Datos que muestra'], ['Acciones'], ['Endpoints propuestos']], g.items.map(i => [`<a href="#${i[0]}"><strong>${i[1]}</strong></a><span class="ac-help u-block ac-num">#${i[0]}</span>`, i[2] === 'Piloto' ? badge('info', 'check', 'Piloto') : badge('neutral', 'clock', 'Después'), i[3], i[4], i[5].map(e => `<span class="u-ep">${esc(e)}</span>`).join('')]))}</div>`).join('')}
 <div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Recursos</h2><span class="ac-help">Lo que la interfaz lee y escribe, y la tabla de la hoja de ruta de donde sale</span></div></div>${tabla([['Recurso'], ['Campos que usa la interfaz'], ['Tabla de la hoja de ruta']], AX.recursos.map(r => [`<strong>${r[0]}</strong>`, r[1], r[2]]))}</div>
 <div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Páginas públicas</h2><span class="ac-help">Endpoints sin sesión para las páginas de producto del comprador y del comercio</span></div></div>${tabla([['Endpoint'], ['Qué devuelve o hace'], ['Dónde se usa']], AX.publicas.map(r => [`<span class="u-ep">${esc(r[0])}</span>`, r[1], r[2]]))}</div>
<div class="ac-grid p-two">${card('Estados', kv(AX.estados.map(e => [e[0], '', e[1]])))}${card('Webhooks al comercio', `<ul class="ac-paylist">${AX.webhooks.map(w => `<li><span class="ac-num">${w}</span></li>`).join('')}</ul><p class="ac-help">Firmados y con reintentos. Con «plan.completado» el comercio entrega; con «plan.caido» o «plan.cancelado» libera el boleto.</p>`)}</div>
 <div class="ac-tablewrap"><div class="ac-tablewrap__bar"><div><h2>Reglas que usa el prototipo</h2><span class="ac-help">Valores de configuración, no constantes del código</span></div></div>${tabla([['Regla'], ['Valor en el prototipo'], ['Estado']], AX.reglas.map(r => [`<strong>${r[0]}</strong>`, r[1], r[2]]))}</div>
 ${card('Lo que falta o es supuesto', `<ul class="u-list">${AX.pendientes.map(x => `<li>${x}</li>`).join('')}</ul>`)}</main>`;

/* ---------- Galería de pantallas con lightbox ----------
   Capturas en galeria/m (celular) y galeria/d (computadora); miniaturas en galeria/tm y galeria/td.
   Las genera test/capture.js con los datos de ejemplo. */
const GAL = (() => { const seen = {}; return AX.pantallas.flatMap(g => g.items.map(i => { const k = seen[i[0]] ? i[0] + '-sub' : i[0]; seen[i[0]] = 1; return {k, r: i[0], name: i[1], rol: g.rol, fase: i[2], desc: i[3]}; })); })();
let LB = {xs: [], i: 0, d: 'm'};
const galLista = () => { const r = S.f.grol || 'todos'; return GAL.filter(x => r === 'todos' || x.rol === r); };
V['x-galeria'] = () => (location.replace('#c-tienda'), ''); const _galeriaNoPublica = () => { const d = S.f.gdev || 'm', xs = galLista();
  return `<main class="ac-site u-wide"><div class="ac-pagehead"><div><h1>Galería de pantallas</h1><p>Las ${GAL.length} pantallas de la interfaz con los datos de ejemplo. Toca una para verla completa y pasar a la siguiente.</p></div></div>
 <div class="ac-filterbar">${seg('grol', [['todos', 'Todas'], ['Consumidor', 'Comprador'], ['Comercio', 'Comercio'], ['Operación', 'Operación']], 'Rol')}${seg('gdev', [['m', 'Celular'], ['d', 'Computadora']], 'Dispositivo')}<span class="ac-help">${xs.length} ${xs.length === 1 ? 'pantalla' : 'pantallas'}</span></div>
 <ul class="p-gal p-gal--${d}" role="list">${xs.map((x, i) => `<li><button type="button" class="p-gal__item" data-lb="${i}" aria-label="Ver ${esc(x.name)}"><span class="p-gal__img"><img src="galeria/t${d}/${x.k}.jpg" alt="" loading="lazy" width="${d === 'm' ? 300 : 480}" height="${d === 'm' ? 420 : 300}"></span><span class="p-gal__cap"><b>${esc(x.name)}</b><span>${x.rol === 'Consumidor' ? 'Comprador' : x.rol} · ${x.fase}</span></span></button></li>`).join('')}</ul></main>`; };
const lbPintar = () => { const dl = document.getElementById('lb'), x = LB.xs[LB.i], n = LB.xs.length;
  dl.innerHTML = `<div class="p-lb__bar"><div class="p-lb__t"><span class="ac-help">${x.rol === 'Consumidor' ? 'Comprador' : x.rol} · ${LB.i + 1} de ${n}</span><h2>${esc(x.name)}</h2></div>
  <div class="p-lb__act"><a class="ac-btn ac-btn--secondary ac-btn--plain ac-btn--sm" href="#${x.r}" data-lb-ir>Abrir en la demo</a><button class="ac-btn ac-btn--ghost ac-btn--plain ac-btn--sm" type="button" data-lb-x aria-label="Cerrar">${ic('x')}</button></div></div>
  <div class="p-lb__view p-lb__view--${LB.d}" tabindex="0" aria-label="Captura de ${esc(x.name)}"><img src="galeria/${LB.d}/${x.k}.jpg" alt="Captura de la pantalla ${esc(x.name)}"></div>
  <p class="p-lb__desc">${esc(x.desc)}</p>
  <button class="p-lb__nav p-lb__nav--prev" type="button" data-lb-paso="-1" aria-label="Anterior"${LB.i === 0 ? ' disabled' : ''}>${ic('chevron-left')}</button><button class="p-lb__nav p-lb__nav--next" type="button" data-lb-paso="1" aria-label="Siguiente"${LB.i === n - 1 ? ' disabled' : ''}>${ic('chevron-right')}</button>`;
  const nx = LB.xs[LB.i + 1]; if (nx) new Image().src = `galeria/${LB.d}/${nx.k}.jpg`; };
const lbAbrir = i => { let dl = document.getElementById('lb'); if (!dl) { dl = document.createElement('dialog'); dl.id = 'lb'; dl.className = 'p-lb'; dl.setAttribute('aria-label', 'Pantalla'); document.body.appendChild(dl);
    dl.addEventListener('click', e => { if (e.target === dl || e.target.closest('[data-lb-x]') || e.target.closest('[data-lb-ir]')) { dl.close(); return; } const b = e.target.closest('[data-lb-paso]'); if (b) lbPaso(+b.dataset.lbPaso); });
    dl.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); lbPaso(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); lbPaso(-1); } });
    let x0 = null; dl.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive: true}); dl.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 60) lbPaso(dx < 0 ? 1 : -1); }); }
  LB = {xs: galLista(), i, d: S.f.gdev || 'm'}; lbPintar(); if (!dl.open) dl.showModal(); dl.querySelector('.p-lb__view').focus(); };
const lbPaso = s => { const i = LB.i + s; if (i < 0 || i >= LB.xs.length) return; LB.i = i; lbPintar(); document.querySelector('#lb .p-lb__view').focus(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-lb]'); if (b) lbAbrir(+b.dataset.lb); });

/* ---------- Pantallas y acciones ----------
   Las acciones que cambian dinero o estado de negocio llaman al servidor (servidor() en 15-data.js) con la ruta del contrato.
   El servidor es la autoridad: devuelve el toast y el estado nuevo. Aquí solo quedan las acciones de interfaz. */
const lento = () => `<main class="ac-site"><div class="ac-empty">${mascot('sonrisa')}<div><h1 class="ac-empty__title">Los datos están tardando en llegar</h1><p>Revisa tu conexión. La página se actualiza sola cuando lleguen.</p></div></div></main>`;
const INICIO = {c: 'c-planes', m: 'm-resumen', o: 'o-resumen', x: 'x-anexo'};
const DONDE = {c: 'Comprador: compra en una tienda, entra a sus planes, paga y cancela.', m: 'Comercio: arma lo que vende y sigue sus ventas y cobros.', o: 'Operación: el equipo de aCuotas atiende a todos los comercios.', x: 'Anexo: pantallas, datos y endpoints para desarrollo.'};
const sinDatos = () => `<main class="ac-site"><div class="ac-empty">${mascot('sonrisa')}<div><h1 class="ac-empty__title">No pudimos abrir los datos de la demo</h1><p>Para usarla, entra con tu cuenta de Claude y pide acceso a este Artifact a quien te lo compartió.</p></div></div></main>`;
const vacio = () => `<main class="ac-site"><div class="ac-empty">${mascot('sonrisa')}<div><h1 class="ac-empty__title">La demo todavía no tiene datos</h1><p>${EDIT ? 'Carga los datos iniciales: comercios, productos, eventos y algunos planes en curso.' : 'Pide a quien administra la demo que cargue los datos iniciales.'}</p></div>${EDIT ? '<button class="ac-btn ac-btn--primary" type="button" data-act="reiniciar">Cargar los datos iniciales</button>' : ''}</div></main>`;
/* Celular de Panamá: acepta espacios, guion y el prefijo +507 (o 507); queda como 6123-4567. */
const normCel = v => { let x = String(v || '').replace(/\D/g, ''); if (x.length === 11 && x.slice(0, 3) === '507') x = x.slice(3); return x.length === 8 ? x.slice(0, 4) + '-' + x.slice(4) : String(v || '').trim(); };
const celOk = v => /^[\s()+\d-]*$/.test(String(v || '')) && /^6\d{3}-\d{4}$/.test(normCel(v));
const borrador = () => ({n: 3, day: 15, ok: false, pol: false, err: false, b: S.me ? {name: S.me.name || '', doc: S.me.doc || '', mail: S.me.mail || '', cel: S.me.cel || ''} : {}, be: {}});
const view = () => { if (PROD) return vistaProd();  /* 78-prod.js: cada app abre solo sus vistas */
  const h = location.hash.slice(1); if (h.slice(0, 2) === 'p/') { S.f.cod = decodeURIComponent(h.slice(2)).toUpperCase(); return 'c-enlace'; } if (h === 'c-enlace') S.f.cod = ''; return V[h] ? h : 'c-tienda'; };
const vista = v => { try { return V[v](); } catch (e) { console.error(e); return `<main class="ac-site"><div class="ac-empty">${mascot('sonrisa')}<div><h1 class="ac-empty__title">Esta pantalla no se pudo mostrar</h1><p>Vuelve al inicio e inténtalo otra vez.</p></div><a class="ac-btn ac-btn--primary" href="#c-tienda">Ir al inicio</a></div></main>`; } };
const draw = () => { if (PROD) return drawProd();  /* 78-prod.js: encabezado propio, sin barra de demo */
  const v = view(), role = v[0], app = document.getElementById('app');
  app.innerHTML = NET.st === 'sin-db' ? sinDatos() : !listo() ? (NET.lento ? lento() : cargando()) : !S.merchants.length ? vacio() : vista(v);
  status(); const rb = document.getElementById('p-reset'); if (rb) rb.hidden = !EDIT;
  const ck = document.getElementById('p-clock'); if (ck) ck.innerHTML = listo() && S.merchants.length ? `<span><span class="p-lbl">Hoy es </span><b class="p-lbl">${medio(hoy)}</b><b class="p-lbl-m" aria-label="Hoy es ${medio(hoy)}">Hoy ${corto(hoy)}</b></span>${RO ? '' : `<button class="ac-btn ac-btn--primary ac-btn--sm" type="button" data-act="dia-sig" aria-label="Pasar al día siguiente">${ic('arrow-right', 1)}<span class="p-lbl">Día siguiente</span><span class="p-lbl-m">+1 día</span></button>`}` : '';
  document.querySelectorAll('[data-role]').forEach(b => b.setAttribute('aria-pressed', b.dataset.role === role ? 'true' : 'false'));
  document.getElementById('p-where').textContent = DONDE[role]; const rs = document.getElementById('p-rol'); if (rs) rs.value = role; if (API.ocupado) bloquear(true); };
const go = h => { if (location.hash === '#' + h) draw(); else location.hash = h; };
/* « (cuotas 2 y 3)» o « (cuota 3)»: las cuotas que paga el saldo. */
const numsAbiertas = p => { const xs = p.cuotas.map((c, k) => c.st === 'pendiente' || c.st === 'fallida' ? k + 1 : 0).filter(Boolean);
  return !xs.length ? '' : ' (' + (xs.length === 1 ? 'cuota ' + xs[0] : 'cuotas ' + xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]) + ')'; };
const A = {
  elegir: (p, a) => { const pr = S.productos.find(x => x.id === a.dataset.k); if (pr) { S.order = orderDe(pr); S.draft = borrador(); } },
  pagalo: (p, a) => { const pr = S.productos.find(x => x.id === a.dataset.k); if (pr && (!S.order || S.order.pid !== pr.id)) S.order = orderDe(pr); S.draft = Object.assign(borrador(), {b: Object.assign(borrador().b, S.draft.b || {})}); },
  verificar: () => { S.draft.err = false; const okD = validarDatos(), okT = !PROD || pagosDe(S.order && S.order.merchant) === 'real' || (tj('ck').srv = '', !Object.keys(errTarjeta('ck')).length);
    if (!okD || !okT) { draw(); setTimeout(() => { const el = document.querySelector('#app [aria-invalid="true"]'); if (el) { el.focus(); el.scrollIntoView({block: 'center'}); } }, 0); toast(okT ? 'Revisa tus datos' : 'Revisa tu tarjeta', okT ? 'Falta algo en la sección «Tus datos».' : 'Falta algo en los datos de la tarjeta.', 'critical'); return; }
    if (PROD) { confirmarProd(); return; } go('c-verificar'); },
  'ver-comercio': p => { if (p) S.f.com = p.merchant; },
  'ver-tienda': () => { S.f.tienda = comercio().name; S.order = null; },
  'm-activo': (p, a) => { const pr = S.productos.find(x => x.id === a.dataset.id); if (pr) servidor('PATCH', '/v1/comercio/productos/' + enc(pr.id), {activo: !pr.activo}, () => { if (!pr.activo && typeof cuentaActiva === 'function' && !cuentaActiva(comercio())) toast('Listo para la venta', pr.title + ': aparece en tu tienda cuando aCuotas active tu cuenta.', 'info'); }); },
  'm-nuevo': () => prodDialog(null),
  'm-editar': (p, a) => prodDialog(S.productos.find(x => x.id === a.dataset.id)),
  'm-nuevo-ev': () => evDialog(),
  rechazar: () => { S.draft.err = true; go('c-confirmar'); },
  confirmar: async () => { if (S.order && S.order.link) { const l = S.links.find(x => x.id === S.order.link); if (!l || estLink(l) !== 'abierto') { toast('Este enlace ya no está disponible', 'Pídele al comercio uno nuevo.', 'critical'); S.order = null; go('p/' + (l ? l.id : '')); return; } }
    if (API.ocupado) return; const o = S.order, f = S.draft, b = f.b || {}; if (!o) { go('c-tienda'); return; }
    const comprador = {name: (b.name || '').trim(), doc: normCed(b.doc), mail: (b.mail || '').trim().toLowerCase(), cel: normCel(b.cel)};
    /* 1) la orden (desde el producto o el enlace), 2) la captura simulada de la tarjeta, 3) el plan. Cada paso lo valida el servidor. */
    const r1 = await servidor('POST', '/v1/ordenes', o.link ? {link: o.link} : {pid: o.pid}); if (!r1) return;
    const ord = r1.orden && typeof r1.orden === 'object' ? r1.orden.id : r1.orden;
    const r2 = await servidor('POST', '/v1/ordenes/' + enc(ord) + '/captura', {}); if (!r2) return;
    await servidor('POST', '/v1/planes', {orden: ord, comprador, n: f.n, day: f.day, card: r2.card || undefined}, r => { const id = r.plan || (r.resumen && r.resumen.id);
      if (r.acceso) API.comprador = {id: comprador.mail, token: r.acceso};
      S.me = comprador; S.lastNew = id; S.sel = id; S.draft = borrador(); S.order = null; go('c-listo'); }); },
  'l-anular': (p, a) => { const l = S.links.find(x => x.id === a.dataset.id); if (!l || l.st !== 'abierto') return;
    ask({title: 'Anular este enlace', body: `<p>${esc(l.title)} · ${usd(l.price)}${l.kind === 'suscripcion' ? ' al mes' : ''}.</p><p>Tu cliente ya no podrá confirmar su plan con este enlace: si lo abre, verá que no está disponible. No se puede deshacer; si te equivocaste, crea otro enlace.</p>`, ok: 'Anular enlace', danger: 1,
      run: () => servidor('POST', '/v1/comercio/enlaces/' + enc(l.id) + '/anulacion', {}, () => { if (S.link && S.link.code === l.id) S.link = null; })}); },

  salir: () => { if (PROD) { salirProd(); return; } S.me = null; API.comprador = null; S.auth = {step: 1, id: '', code: ''}; },
  'otro-codigo': () => { S.auth = {step: 1, id: '', code: ''}; },
  pagar: p => { const i = idx(p), m = montoCobro(p, i); ask({title: sub(p) ? 'Pagar el mes ahora' : 'Pagar la cuota ahora', body: `<p>Vas a pagar ${usd(m)} de ${esc(p.title)} con tu ${p.card}.</p>`, ok: 'Pagar ' + usd(m), run: () => servidor('POST', '/v1/mis/planes/' + enc(p.id) + '/pagos', {tipo: 'cuota'})}); },
  saldo: p => { const m = saldo(p); ask({title: 'Pagar el saldo', body: `<p>Vas a pagar ${usd(m)} con tu ${p.card}. Con este pago completas tu plan de ${esc(p.title)}${numsAbiertas(p)}.</p>` + avisoYappyPend(p, 'Si pagas el saldo con tarjeta'), ok: 'Pagar ' + usd(m), run: () => servidor('POST', '/v1/mis/planes/' + enc(p.id) + '/pagos', {tipo: 'saldo'})}); },
  tarjeta: p => PROD ? cambiarTarjetaProd(p) : servidor('POST', '/v1/mis/planes/' + enc(p.id) + '/medio-de-pago', {card: 'Mastercard terminada en 5454'}, () => go('c-plan')),
  /* Cancelar pide confirmación con el monto que se devuelve; después, la entrada «c-cancelar» se reemplaza por el plan
     (Atrás no vuelve a ofrecer cancelar). */
  'cancelar-plan': p => { if (!p || !viva(p)) return; const r = cancelacionDe(p);
    ask({title: 'Cancelar tu plan', body: `<p>Vas a cancelar ${esc(p.title)} con ${escSP(p.merchant)}. Se anulan las cuotas que faltan${p.kind === 'evento' ? ' y el boleto deja de estar apartado a tu nombre' : ''}.</p>` + kv([['Te devolvemos', usd(r.dev), (r.via || 'A tu ' + esc(p.card)) + ', a más tardar el ' + largo(r.inicio)], r.ret ? ['Cargo retenido', usd(r.ret), 'La parte ya cobrada del cargo por servicio de cuotas'] : null]) + avisoYappyPend(p, 'Si cancelas tu plan') + '<p class="ac-help">Esto no se puede deshacer.</p>',
      ok: 'Sí, cancelar mi plan', danger: 1, run: () => servidor('POST', '/v1/mis/planes/' + enc(p.id) + '/cancelacion', {}, () => { location.replace('#c-plan'); })}); },
  mantener: p => servidor('POST', '/v1/mis/planes/' + enc(p.id) + '/eleccion', {eleccion: 'mantener'}),
  devolucion: p => ask({title: 'Pedir la devolución total', body: `<p>Cancelamos tu plan de ${esc(p.title)} y te devolvemos ${usd(pagado(p))} a tu ${p.card}.</p>`, ok: 'Pedir la devolución', danger: 1, run: () => servidor('POST', '/v1/mis/planes/' + enc(p.id) + '/eleccion', {eleccion: 'devolucion'})}),
  'cobrar-sub': p => servidor('POST', '/v1/mis/planes/' + enc(p.id) + '/cobro', {}),  // solo demo
  pausar: p => servidor('POST', '/v1/mis/planes/' + enc(p.id) + '/pausa', {pausa: p.status !== 'pausado'}),  /* explícito: repetirlo no alterna */
  'cancelar-sub': p => ask({title: 'Cancelar la suscripción', body: `<p>No se harán más cobros de ${esc(p.title)}. Se puede cancelar en cualquier momento. Lo ya cobrado, incluido el mes en curso, no se devuelve.</p>`, ok: 'Cancelar suscripción', danger: 1, run: () => servidor('POST', '/v1/mis/planes/' + enc(p.id) + '/cancelacion', {})}),
  otro: () => { S.link = null; S.linkDraft = null; setTimeout(() => { const i = document.getElementById('l-t'); if (i) { i.focus(); i.scrollIntoView({block: 'center'}); } }, 0); },
  copiar: () => { const t = document.getElementById('l-url').textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Enlace copiado', t), () => toast('Copia el enlace a mano', t, 'info')); },
  'm-entregar': p => ask({title: 'Marcar como entregado', body: `<p>Confirmas que ${esc(p.buyer)} ya recibió ${esc(p.title)}${p.kind === 'evento' ? ' (' + p.qty + (p.qty === 1 ? ' boleto' : ' boletos') + ')' : ''}.</p><p>Queda en el historial del plan con tu usuario y no se puede deshacer. Hazlo solo cuando la entrega ya ocurrió.</p>`, ok: 'Sí, ya se entregó',
    run: () => servidor('POST', '/v1/comercio/planes/' + enc(p.id) + '/entrega', {})}),
  'm-yappy-quitar': () => ask({title: 'Quitar Yappy', body: '<p>Tus clientes ya no verán Yappy para abonar a sus planes. Los pagos con Yappy que estén por confirmar se resuelven igual.</p>', ok: 'Quitar Yappy', danger: 1,
    run: () => servidor('PUT', '/v1/comercio/yappy', {cuenta: ''})}),
  'o-run': () => servidor('POST', '/v1/interno/tarea-diaria', PROD ? {} : {fecha: hoy}),
  'dia-sig': () => { if (RO) { toast('Solo puedes mirar', 'Tu acceso es de lectura.', 'info'); return; } servidor('POST', '/v1/demo/dia-siguiente', {}); },
  'o-sim': p => ask({title: 'Resultado del próximo cobro', body: `<p>Solo para la demo: decide qué responde el banco en el próximo cobro de ${esc(p.buyer)}.</p>` + campo('s-r', 'Resultado', selectF('s-r', 'res', [['', 'Lo que diga el banco'], ['ok', 'Aprobado'], ['fondos', 'Rechazado: fondos insuficientes'], ['vencida', 'Rechazado: tarjeta vencida'], ['no_reintentar', 'Rechazado: no reintentar']], p.sim || ''), ''), ok: 'Guardar', run: (_, x) => servidor('POST', '/v1/interno/planes/' + enc(p.id) + '/simulacion', {res: x.res || null})}),
  'o-reintentar': p => { if (!reintentoHoy(p)) { toast('Hoy no se puede reintentar', 'Esta cuota ya se intentó cobrar hoy. Vuelve a intentarlo mañana.', 'info'); return; }
    ask({title: 'Reintentar el cobro', body: `<p>Se intenta cobrar ${usd(mc(p, fallida(p)))} a la ${esc(p.card)} de ${esc(p.buyer)}${PROD ? ', con la pasarela del comercio. El resultado lo da la pasarela' : ''}.</p>` + (PROD ? '' : `<div class="ac-field"><label class="ac-label" for="dlg-r">Resultado simulado</label><div class="ac-select"><select id="dlg-r" data-k="res"><option value="ok">Aprobado</option><option value="fondos">Rechazado: fondos insuficientes</option></select>${ic('chevron-down')}</div></div>`), motivo: 1, ok: 'Reintentar', mantener: 1, run: async (m, x) => { const o = await servidorDlg('POST', '/v1/interno/planes/' + enc(p.id) + '/reintento', PROD ? {motivo: m} : {res: x.res, motivo: m});
      if (o && o.e && o.e.codigo === 'rechazo_sin_reintento') o.e = {mensaje: 'La tarjeta no se puede reintentar: el comprador debe cambiarla. El banco la rechazó con «no reintentar»; se le avisó para que ponga otra en Mis planes.'}; return o; }}); },
  'o-caer': p => { const r = calc(p, 'impago', hoy); if (PROD && plazo(p) && hoy < plazo(p)) { toast('Todavía no', 'Se podrá dar por caído desde el ' + largo(plazo(p)) + '.', 'info'); return; } ask({title: 'Dar el plan por caído', body: `<p>Se anulan las cuotas pendientes${p.kind === 'evento' ? ', el boleto vuelve al inventario' : ''} y se devuelven ${usd(r.dev)}. Se retiene la parte ya cobrada del cargo: ${usd(r.ret)}.</p>${hoy < plazo(p) ? `<div class="ac-alert ac-alert--warning" role="status">${ic('alert')}<div class="ac-alert__body">El plazo del comprador vence el ${largo(plazo(p))}. La política no permite caer el plan antes.</div></div>` : ''}`, motivo: 1, ok: 'Dar por caído', danger: 1, run: m => servidor('POST', '/v1/interno/planes/' + enc(p.id) + '/caida', {motivo: m})}); },
  'o-cancelar': p => ask({title: 'Cancelar el plan', body: `<p>${esc(p.buyer)} · ${esc(p.title)}. Lleva pagado ${usd(pagado(p))}.</p><div class="ac-field"><label class="ac-label" for="dlg-d">Devolución</label><div class="ac-select"><select id="dlg-d" data-k="dev"><option value="operador">Según la política: ${usd(calc(p, 'operador', hoy).dev)}</option><option value="total">Total, con el cargo: ${usd(pagado(p))}</option></select>${ic('chevron-down')}</div></div>`, motivo: 1, ok: 'Cancelar plan', danger: 1, run: (m, x) => servidor('POST', '/v1/interno/planes/' + enc(p.id) + '/cancelacion', {dev: x.dev, motivo: m})}),
  'o-disputa': p => ask({title: p.dispute ? 'Cerrar el contracargo' : 'Registrar un contracargo', body: `<p>${p.dispute ? 'Los cobros del plan vuelven a correr.' : 'Los cobros del plan quedan en pausa hasta que se resuelva.'}</p>`, motivo: 1, ok: p.dispute ? 'Cerrar contracargo' : 'Registrar', run: m => servidor('POST', '/v1/interno/planes/' + enc(p.id) + '/contracargo', {motivo: m})}),
  'o-nota': p => ask({title: 'Agregar una nota', body: '', motivo: 1, ok: 'Guardar nota', run: m => servidor('POST', '/v1/interno/planes/' + enc(p.id) + '/notas', {motivo: m})}),
  'o-ev-cancelar': (p, a) => { const e = S.events.find(x => x.id === a.dataset.id), ps = S.plans.filter(x => x.ev === e.id && (viva(x) || x.status === 'completado')); /* Ronda 8: cuenta los planes que de verdad se cancelan (en curso o completos), por estado; los ya cerrados no cambian. */
    const nv = ps.filter(viva).length, nc = ps.length - nv, nx = S.plans.filter(x => x.ev === e.id && !viva(x) && x.status !== 'completado').length;
    ask({title: 'Cancelar ' + esc(e.title), body: `<p>${ps.length ? `Se ${ps.length === 1 ? 'cancela' : 'cancelan'} ${[nv ? nv + (nv === 1 ? ' plan en curso' : ' planes en curso') : '', nc ? nc + (nc === 1 ? ' plan completo' : ' planes completos') : ''].filter(Boolean).join(' y ')}` : 'No hay planes en curso ni completos que cancelar'}${nx ? ` (${nx === 1 ? 'el plan que ya estaba cerrado no cambia' : 'los ' + nx + ' planes que ya estaban cerrados no cambian'}: su boleto queda anulado)` : ''} y se devuelven ${usd(r2(ps.reduce((t, x) => t + pagado(x), 0)))} en total, con el cargo incluido. Los boletos salen de la tienda y se anulan los enlaces abiertos. No se puede deshacer.</p>`, motivo: 1, ok: 'Cancelar evento', danger: 1, run: m => servidor('POST', '/v1/interno/eventos/' + enc(e.id) + '/cancelacion', {motivo: m})}); },
  'o-ev-posponer': (p, a) => { const e = S.events.find(x => x.id === a.dataset.id), ps = S.plans.filter(x => x.ev === e.id && (viva(x) || x.status === 'completado')); ask({title: 'Posponer ' + esc(e.title), check: x => !x.fecha || x.fecha <= e.date ? 'La nueva fecha tiene que ser posterior a la actual.' : '', body: `<p>Fecha actual: ${medio(e.date)}. Se avisa a ${ps.length} ${ps.length === 1 ? 'comprador para que elija' : 'compradores para que elijan'}.</p><div class="ac-field"><label class="ac-label" for="dlg-f">Nueva fecha</label><input class="ac-input" id="dlg-f" type="date" data-k="fecha" required min="${add(e.date, 1)}" value="${add(e.date, 28)}"><span class="ac-help">Tiene que ser posterior a la actual.</span></div>`, motivo: 1, ok: 'Posponer evento', run: (m, x) => servidor('POST', '/v1/interno/eventos/' + enc(e.id) + '/posposicion', {fecha: x.fecha, motivo: m})}); },
  /* Reembolso con parte en Yappy: el diálogo dice qué va por la pasarela y qué devuelve el comercio desde su Yappy. */
  'o-r-iniciar': p => { const r = p.refund; if (!r) return; const ps = partesReemb(p), hayY = ps.some(x => x.yappy), cy = (S.merchants.find(m => m.name === p.merchant) || {}).yappy_cuenta;
    const lista = ps.length > 1 || hayY ? `<ul class="ac-paylist" id="dlg-partes">${ps.map(x => `<li><span><b>${usd(x.m)} ${x.yappy ? 'por Yappy' : 'a la ' + esc(x.etiqueta)}</b><span class="ac-help">${x.yappy ? 'Devuélvelo desde la cuenta Yappy de ' + esc(p.merchant) + (cy ? ' (' + esc(cy) + ')' : '') + ' y cierra esa parte con su referencia de Yappy.' : 'Por la pasarela del comercio: aCuotas guarda su referencia.'}</span></span></li>`).join('')}</ul>` : '';
    ask({title: 'Iniciar el reembolso', body: `<p>${lista ? 'Se devuelven <b>' + usd(r.m) + '</b> en ' + ps.length + ' partes.' : r.texto || (p.devolucion_previa || {}).texto ? esc(r.texto || p.devolucion_previa.texto).replace(/\.?$/, '.') : 'Se devuelven <b>' + usd(r.m) + '</b> a la ' + esc(r.via || p.card) + '.'} Es el reembolso de ${esc(p.buyer)}, desde la cuenta de ${escSP(p.merchant)}.</p>${lista}<p>${PROD ? (hayY ? 'La pasarela procesa la parte a tarjeta. La parte de Yappy queda pendiente hasta que la cierres con su referencia. ' : 'La pasarela del comercio procesa la devolución y aCuotas guarda su referencia. ') : ''}No se puede deshacer.</p>`, ok: 'Iniciar reembolso',
    run: () => servidor('POST', '/v1/interno/reembolsos/' + enc(p.id) + '/inicio', {})}); },
  /* Cierre manual: con partes, se cierra una parte a la vez con su referencia (la de Yappy o la del banco). */
  'o-r-completar': (p, a) => { const r = p.refund; if (!r) return; const ps = partesReemb(p), pend = ps.filter(x => x.st && x.st !== 'completada'), porParte = !!(a && a.dataset.parte != null && a.dataset.parte !== '' && ps.length && ps.every(x => x.st));  /* sin parte elegida: se cierran todas las que faltan */
    const k0 = a && a.dataset.parte != null && a.dataset.parte !== '' ? Number(a.dataset.parte) : (pend[0] || {}).i, x0 = ps.find(x => x.i === k0);
    /* Ronda 6: la parte de Yappy la devuelve el comercio desde su cuenta Yappy: el diálogo no habla de banco ni de la referencia de inicio de la pasarela. */
    const refLbl = x => x && x.yappy ? 'Referencia de la devolución en Yappy' : 'Referencia del banco';
    const cta = p.yappy_cuenta || (S.merchants.find(m => m.name === p.merchant) || {}).yappy_cuenta || '';
    const parteTxt = x => usd(x.m) + (x.yappy ? ' por Yappy' : ' a la ' + x.etiqueta) + ' a ' + p.buyer + '. ' + (x.yappy ? 'Ciérrala cuando el comercio le haya devuelto el dinero desde su cuenta Yappy' + (cta ? ' (' + cta + ')' : '') + '.' : 'Ciérrala cuando la pasarela o el banco confirmen la devolución.');
    const ayuda = x => x && x.yappy ? 'La de la transacción de devolución en la app de Yappy del comercio (no la del pago original). Es obligatoria y queda en el historial del plan.' : 'La que da el banco o la pasarela al confirmar la devolución (no la de inicio). Es obligatoria y queda en el historial del plan.';
    const sel = porParte && pend.length > 1 ? campo('dlg-parte', 'Parte que cierras', selectF('dlg-parte', 'parte', pend.map(x => [x.i, usd(x.m) + (x.yappy ? ' por Yappy' : ' a la ' + x.etiqueta)]), k0), '') : '';
    const soloYappy = porParte ? !!(x0 && x0.yappy) : pend.length > 0 && pend.every(x => x.yappy);
    ask({title: porParte ? (x0 && x0.yappy ? 'Cerrar la devolución por Yappy' : 'Cerrar una parte del reembolso') : 'Marcar el reembolso como completado', body: (porParte && x0 ? `<p id="dlg-parte-txt">${esc(parteTxt(x0))}</p>` : `<p>${usd(r.m)} a ${esc(p.buyer)}. ${soloYappy ? 'Hazlo solo cuando el comercio le haya devuelto el dinero desde su cuenta Yappy.' : 'Hazlo solo cuando la pasarela o el banco confirmen la devolución.'}</p>`) + sel + (r.ref && !/^Y-/i.test(r.ref) && !(soloYappy && pend.every(x => x.yappy)) ? `<p class="ac-help" id="dlg-ref-ini"${soloYappy ? ' hidden' : ''}>Referencia de inicio en la pasarela: <span class="ac-num">${esc(r.ref)}</span>. No sirve para cerrarlo.</p>` : '') + campo('dlg-ref', soloYappy ? refLbl({yappy: 1}) : refLbl(x0), inputF('dlg-ref', 'referencia', '', 'maxlength="60" autocomplete="off"'), `<span id="dlg-ref-ayuda">${esc(ayuda(soloYappy ? {yappy: 1} : x0))}</span>`), ok: porParte ? (x0 && x0.yappy ? 'Cerrar la devolución por Yappy' : 'Cerrar esta parte') : 'Marcar completado', mantener: 1,
    alAbrir: dl => { const s_ = dl.querySelector('#dlg-parte'); if (s_) s_.addEventListener('change', () => { const x = ps.find(y => y.i === Number(s_.value)); if (!x) return; const l = dl.querySelector('label[for=dlg-ref]'); if (l) l.textContent = refLbl(x); const t = dl.querySelector('#dlg-parte-txt'); if (t) t.textContent = parteTxt(x);
      const h = dl.querySelector('#dlg-ref-ayuda'); if (h) h.textContent = ayuda(x); const ini = dl.querySelector('#dlg-ref-ini'); if (ini) ini.hidden = !!x.yappy; }); },
    check: x => { const sx = porParte ? ps.find(y => y.i === Number(x.parte != null && x.parte !== '' ? x.parte : k0)) : null, yp = sx ? sx.yappy : soloYappy;
      return (x.referencia || '').length < 3 ? ['dlg-ref', yp ? 'Escribe la referencia de la devolución que hizo el comercio por Yappy.' : 'Escribe la referencia de la devolución.'] : !yp && r.ref && x.referencia.toUpperCase() === String(r.ref).toUpperCase() ? ['dlg-ref', 'Esa es la referencia de inicio. Escribe la que da el banco al confirmar la devolución.'] : ''; },
    run: async (_, x) => { const parte = porParte ? Number(x.parte != null && x.parte !== '' ? x.parte : k0) : undefined;
      const o = await servidorDlg('POST', '/v1/interno/reembolsos/' + enc(p.id) + '/cierre', Object.assign({referencia: x.referencia}, parte != null && !isNaN(parte) ? {parte} : {})); return o && o.e ? Object.assign(o, {campo: /referencia/.test(o.e.codigo || '') || o.e.http === 422 ? 'dlg-ref' : ''}) : o; }}); },
  'o-r-transfer': p => ask({title: 'Registrar devolución por transferencia', body: `<p>Úsalo solo si la tarjeta ya no existe. El comercio devuelve ${usd(p.refund.m)} a ${esc(p.buyer)} por transferencia.</p>`, motivo: 1, ok: 'Registrar', run: m => servidor('POST', '/v1/interno/reembolsos/' + enc(p.id) + '/transferencia', {motivo: m})}),
  'o-activar': (p, a) => { const m = S.merchants.find(x => x.id === a.dataset.id); if (!m) return; const n = typeof m.listos === 'number' ? m.listos : m.st === 'activo' && typeof m.a_la_venta === 'number' ? m.a_la_venta : prodsDe(m.name).filter(prodListo).length;
    ask({title: 'Activar ' + esc(m.name), body: `<p>Al activarlo, su tienda aparece para los compradores y aCuotas empieza a cobrar sus planes. Tiene ${n} ${n === 1 ? 'producto' : 'productos'} a la venta.</p>${kv([['Pasarela', esc(rielTxt(m.riel))], ['Afiliación', m.afil ? esc(m.afil) : 'Falta']])}${modoPagos(m) === 'prueba' ? `<div class="ac-alert ac-alert--warning" role="status">${ic('alert')}<div class="ac-alert__body">Queda en <b>Pagos de prueba</b>: no se mueve dinero real${rielClave(m.riel) === 'simulado' ? ' (riel simulado)' : ' (los rieles reales están apagados)'}.</div></div>` : ''}${['Afiliación con su banco, con cobros sin el comprador presente', 'Credenciales de la pasarela cargadas', 'Contrato firmado con tarifa, cargo y política', 'Un cobro de prueba aprobado y uno rechazado'].map((t, i) => `<label class="ac-choice"><input type="checkbox" data-r="${i}"><span>${t}</span></label>`).join('')}`, ok: 'Activar comercio',
      check: () => PROD && !rielClave(m.riel) ? 'Antes de activarlo, edita el comercio y elige su pasarela.' : PROD && !m.afil ? 'Antes de activarlo, edita el comercio y escribe su afiliación con el banco.' : document.querySelectorAll('#dlg [data-r]:not(:checked)').length ? 'Marca los cuatro requisitos para activarlo.' : !n ? 'Primero carga al menos un producto en su panel, en Productos y eventos.' : '',
      run: () => servidor('POST', '/v1/interno/comercios/' + enc(m.id) + '/activacion', {})}); },
  'o-cerrar-mes': (p, a) => { const mes = a.dataset.id, ms = S.merchants.filter(x => x.st !== 'alta'), xs = ms.filter(x => !factVal(x.id + '|' + mes) && cobrado(merchantPlans(x), mes) > 0);
    ask({title: 'Cerrar ' + mesTxt(mes), body: `<p>Los cobros de ${mesTxt(mes)} ya no cambian y quedan ${xs.length} ${xs.length === 1 ? 'factura' : 'facturas'} de la tarifa de aCuotas por emitir, una por comercio con cobros. Después marcas cada una como emitida con su número.</p>`, ok: 'Cerrar el mes', run: () => servidor('POST', '/v1/interno/cierres', {mes})}); },
  'o-factura': (p, a) => { const k = a.dataset.id, [cid, mes] = k.split('|'), m = S.merchants.find(x => x.id === cid), st = (factVal(k) || {}).st || 'por_emitir', t = totalFactura(m, mes);
    if (!t) { toast('Un momento', 'Estamos leyendo los montos de la factura del servidor.', 'info'); return; }
    if (st === 'por_emitir') { if (!mesCerrado(mes)) { toast('Primero cierra el mes', 'Las facturas de ' + mesTxt(mes) + ' se emiten con el mes cerrado.', 'info'); return; }
      ask({title: 'Marcar emitida la factura de ' + esc(m ? m.name : cid), body: `<p>${mesTxt(mes)} · tarifa ${usd(t.fee)} (${esc(tasasTxt(t.t))}) + ITBMS ${usd(t.itbms)} = <b>${usd(t.total)}</b>.</p>` + campo('dlg-num', 'Número de la factura', inputF('dlg-num', 'numero', '', 'maxlength="40" autocomplete="off"'), 'El de tu sistema de facturación. Es obligatorio.'), ok: 'Marcar emitida', mantener: 1,
        check: x => (x.numero || '').length < 2 ? ['dlg-num', 'Escribe el número de la factura.'] : Object.keys(S.facturas || {}).some(q => q !== k && !/^(numero|cierre)\|/.test(q) && String((factVal(q) || {}).numero || '').toUpperCase() === x.numero.toUpperCase()) ? ['dlg-num', 'Ese número ya lo tiene otra factura. Revisa tu sistema de facturación.'] : '',
        run: async (_, x) => { const o = await servidorDlg('POST', '/v1/interno/facturas/' + enc(k), {st: 'emitida', numero: x.numero}); if (o && o.e && /repetid|duplicad|numero/.test(o.e.codigo || '')) { o.e = {mensaje: 'Ese número ya lo tiene otra factura (' + errorTxt(o.e) + '). Revisa tu sistema de facturación.'}; o.campo = 'dlg-num'; } return o; }}); return; }
    if (st === 'emitida') ask({title: 'Marcar pagada la factura de ' + esc(m ? m.name : cid), body: `<p>${esc((factVal(k) || {}).numero || '')} · ${mesTxt(mes)} · <b>${usd(t.total)}</b>.</p><p>Confírmalo solo cuando el pago del comercio esté en la cuenta de aCuotas.</p>`, ok: 'Marcar pagada',
      run: () => servidor('POST', '/v1/interno/facturas/' + enc(k), {st: 'pagada'})}); },
  'o-hook': (p, a) => servidor('POST', '/v1/interno/webhooks/envios/' + enc(a.dataset.id) + '/reenvio', {}, r => { const h = r.envio || r.webhook || r.hook || {};
    if (!(Array.isArray(r.toast) && r.toast[0])) toast(h.st === 'entregado' ? 'Webhook reenviado y entregado' : 'Webhook reenviado', h.st === 'entregado' ? 'El comercio respondió.' : h.st ? 'Estado: ' + (h.estado_txt || h.st) + '.' : 'Revisa su estado en la lista.', h.st && h.st !== 'entregado' ? 'info' : 'success'); }),
  reiniciar: () => { if (!EDIT) return; if (!S.merchants.length) { reiniciar(); return; } ask({title: 'Reiniciar la demo', body: '<p>Se borran las compras y los cambios que hiciste en este navegador, y vuelven los datos iniciales.</p>', ok: 'Reiniciar', danger: 1, run: () => reiniciar()}); }
};
Object.assign(A, A_ABONOS);  // abonos, Yappy y comercio ante el banco (45-abonos.js)
if (typeof A_AVISOS !== 'undefined') Object.assign(A, A_AVISOS);
if (typeof A_OPS !== 'undefined') Object.assign(A, A_OPS);  // comercios, suscripciones, bandeja, equipo y ajustes de operación (60-ops.js)  // recordatorios antes de cada cobro (47-avisos.js)
if (PROD) Object.assign(A, A_PROD);  // entrar, salir, llaves, usuarios, bandeja de salida (78-prod.js)
document.addEventListener('click', e => {
  const fl = e.target.closest('[data-f]'); if (fl && !fl.matches('select')) { S.f[fl.dataset.f] = fl.dataset.v; save(); if (!fl.matches('a')) { draw(); return; } }
  const sel = e.target.closest('[data-sel]'); if (sel) { S.sel = sel.dataset.sel; save(); }
  const role = e.target.closest('[data-role]'); if (role) { go(INICIO[role.dataset.role]); return; }
  const menu = e.target.closest('.ac-header__menu'); if (menu) { const h = menu.closest('.ac-header'), o = !h.classList.contains('is-open'); h.classList.toggle('is-open', o); menu.setAttribute('aria-expanded', o ? 'true' : 'false'); return; }
  const a = e.target.closest('[data-act]'); if (!a || !A[a.dataset.act]) return;
  const h0 = location.hash; A[a.dataset.act](plan(a.dataset.id), a); save(); sync(); if (location.hash === h0 && !a.matches('a')) draw(); });
document.addEventListener('change', e => { const f = S.draft, t = e.target;
  if (t.matches('select[data-f]')) { S.f[t.dataset.f] = t.value; save(); draw(); return; }  /* filtros con lista (el mes de la conciliación) */
  if (t.id === 't-sel') { S.f.tienda = t.value; S.order = null; save(); draw(); return; }
  if (t.id === 'p-rol') { go(INICIO[t.value]); return; }
  if (t.id === 'm-sel' || t.id === 'm-sel-m') { S.f.com = t.value; S.f.prod = ''; S.link = null; save(); draw(); return; }  /* el enlace recién creado es del comercio anterior */
  if (t.dataset.b) return;
  if (t.name === 'n') f.n = f.nPref = Number(t.value); else if (t.id === 'f-day') { f.day = Number(t.value); f.diaTocado = 1; } else if (t.id === 'f-ok') f.ok = t.checked; else if (t.id === 'f-pol') f.pol = t.checked; else if (t.id === 'l-k') { S.linkKind = t.value; S.link = null; } else return;
  /* Se redibuja la pantalla: el foco vuelve al mismo control (radio de cuotas, día, casillas) y los detalles abiertos siguen abiertos. */
  const foco = t.id ? '#' + CSS.escape(t.id) : t.name ? 'input[name="' + CSS.escape(t.name) + '"][value="' + CSS.escape(t.value) + '"]' : null;
  const abiertos = [...document.querySelectorAll('#app details')].map(x => x.open);
  save(); const y = window.scrollY; draw(); document.querySelectorAll('#app details').forEach((x, i) => { if (abiertos[i]) x.open = true; });
  const el = foco && document.querySelector('#app ' + foco); if (el) el.focus({preventScroll: true}); window.scrollTo(0, y); });
document.addEventListener('input', e => { if (e.target.dataset.b) { S.draft.b = S.draft.b || {}; S.draft.b[e.target.dataset.b] = e.target.value; if (S.draft.be) delete S.draft.be[e.target.dataset.b]; save(); return; } if (e.target.id !== 'o-q') return; S.f.q = e.target.value; save(); document.getElementById('o-list').innerHTML = oPlanes(); });
const bad = (id, on) => { const el = document.getElementById(id); el.hidden = !on; return on; };
document.addEventListener('submit', e => { const f = e.target; if (f.closest('dialog')) return; e.preventDefault(); const val = id => document.getElementById(id).value.trim();
  /* Ronda 6: también acepta la dirección de una orden (…/pagar/L-XXXX) o su id «L-XXXX»: abre esa orden. */
  if (f.id === 'f-cod') { const crudo = val('e-c').trim(), orden = (crudo.match(/(?:^|\/pagar\/)\s*(L-[A-Za-z0-9]+)\s*\/?(?:[?#].*)?$/i) || [])[1];
    if (orden) { const o = 'L-' + orden.slice(2).toUpperCase(); if (PROD) { location.href = '/pagar/' + encodeURIComponent(o); return; } }
    const c = orden ? orden.slice(2).toUpperCase() : crudo.toUpperCase().replace(/^.*\/P\//, '').replace(/[^A-Z0-9]/g, ''); if (bad('e-e', !c)) return; S.f.cod = c; if (PROD) { location.href = '/p/' + encodeURIComponent(c); return; } location.hash = 'p/' + c; return; }
  if (f.id === 'f-auth') { if (API.ocupado) return;
    if (S.auth.step === 1) { const v = val('a-id'), mail = v.includes('@'); if (bad('a-e', mail ? !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) : !celOk(v))) return; const id = mail ? v.toLowerCase() : normCel(v);
      /* El servidor manda el código (riel simulado de SMS/correo en la demo: siempre 123456). */
      servidor('POST', '/v1/acceso/codigo', {id}, r => { S.auth = {step: 2, id, code: String(r.codigo_demo || r.codigo || '123456')}; if (!r.toast) toast('Te mandamos un código', 'Demostración: el código es ' + S.auth.code + '.', 'info'); }); return; }
    const id = S.auth.id, code = val('a-c'); if (bad('a-e', !/^\d{6}$/.test(code))) return;
    servidor('POST', '/v1/acceso/verificar', {id, code}, r => { const c = r.comprador || {}, p = S.plans.find(x => x.mail === id || x.cel === id);
      API.comprador = {id, token: r.token || r.sesion || null};
      S.me = c.mail || c.cel || c.name ? {name: c.name || c.buyer || '', doc: c.doc || '', mail: c.mail || '', cel: c.cel || ''} : p ? {name: p.buyer, doc: p.doc, mail: p.mail, cel: p.cel} : (id.includes('@') ? {name: '', mail: id, cel: ''} : {name: '', mail: '', cel: id});
      S.auth = {step: 1, id: '', code: ''}; save(); go('c-planes'); }).then(r => { if (!r) { const e = document.getElementById('a-e'); if (e) e.hidden = false; } }); return; }
  if (f.id === 'f-av-o' || f.id === 'f-av-m') { enviarAvisos(f); return; }
  if (f.id === 'f-ev') { const ev_ = S.events.find(x => x.id === f.dataset.ev); if (!ev_) return; const er = errFechasEv(ev_, val('e-last'), val('e-cut')), o = document.getElementById('e-e');
    if (er) { o.innerHTML = ic('alert', 1) + esc(er); o.hidden = false; document.getElementById(/corte/.test(er) && !/última/.test(er) ? 'e-cut' : 'e-last').focus(); return; }
    if (Number(val('e-last')) === Number(ev_.last) && Number(val('e-cut')) === Number(ev_.cut)) { toast('Sin cambios', 'Las fechas de ' + ev_.title + ' ya eran esas.', 'info'); return; }
    /* 422 (p. ej. evento_sin_cuotas con detalle.last_max): el error va junto a los días, no en un toast. */
    servidorDlg('PUT', '/v1/comercio/eventos/' + enc(ev_.id), {evento: {id: ev_.id, last: Number(val('e-last')), cut: Number(val('e-cut'))}}).then(r => { if (r && r.e) { const d = r.e.detalle || {}, o2 = document.getElementById('e-e');
      const t = errorTxt(r.e) + (d.last_max ? ' Con estas fechas, la última cuota puede ir hasta ' + d.last_max + ' días antes del evento.' : '');
      if (o2) { o2.innerHTML = ic('alert', 1) + esc(t); o2.hidden = false; const i = document.getElementById(/corte|cut/.test(r.e.codigo || '') ? 'e-cut' : 'e-last'); if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); } } else toast('No se pudo guardar', t, 'critical'); } else draw(); }); return; }
  if (f.id === 'f-yappy') { const v = val('y-c'), er = errYappy(v), o = document.getElementById('y-e'); o.innerHTML = er ? ic('alert', 1) + esc(er) : ''; o.hidden = !er;
    if (er) { document.getElementById('y-c').setAttribute('aria-invalid', 'true'); document.getElementById('y-c').focus(); return; }
    /* Como la guarda el servidor: el celular queda 6123-4567 (sin +507 ni espacios); el @usuario, sin espacios alrededor. */
    const cuenta = typeof yappyCel === 'function' && yappyCel(v) ? normCel(v.replace(/[\s().-]/g, '')) : v, antes = String(comercio().yappy_cuenta || '');
    if (antes && antes.toLowerCase() === cuenta.toLowerCase()) { const i = document.getElementById('y-c'); if (i) i.value = antes; toast('Sin cambios', 'Tu cuenta de Yappy ya es ' + antes + '.', 'info'); return; }
    servidor('PUT', '/v1/comercio/yappy', {cuenta}, () => { if (typeof cuentaActiva === 'function' && !cuentaActiva(comercio())) toast('Cuenta de Yappy guardada', 'Tus compradores podrán abonar con Yappy cuando aCuotas active tu cuenta.', 'info'); }); return; }
  if (f.id === 'f-com') { altaComercio(f); return; }
  if (f.id === 'f-link' && LINK_LIMPIO && S.link) { const h = document.getElementById('l-listo'); if (h) h.focus(); return; }
  if (f.id === 'f-link') { const o = document.getElementById('l-e'), kind = val('l-k'), pid = kind === 'evento' ? ((document.getElementById('l-b') || {}).value || '') : '', bol = pid ? S.productos.find(x => x.id === pid) : null, title = kind === 'evento' ? (bol ? bol.title : '') : val('l-t'), evEl = document.getElementById('l-ev'), ev = evEl ? evEl.value : '', nEl = document.getElementById('l-n'), maxN = nEl ? Number(nEl.value) : 0;
    const er = kind === 'evento' && !ev ? 'Elige el evento del boleto.' : kind === 'evento' && !document.getElementById('l-b') ? 'Este evento no tiene boletos a la venta: crea uno en Productos y eventos.' : kind === 'evento' && !bol ? 'Elige el boleto que vendes.' : kind === 'evento' && maxN < 2 ? 'Ya no caben dos cuotas antes de la última fecha de pago de ese evento: no se puede vender a cuotas.' : title.length < 3 ? 'Escribe qué vendes (al menos 3 letras).' : title.length > TITULO_MAX ? 'Hasta ' + TITULO_MAX + ' caracteres.' : kind !== 'evento' && !tituloSeguro(title) ? 'Escribe qué vendes sin los signos < ni >, y que no empiece con =, +, - ni @.' : errMonto(val('l-m'));
    o.innerHTML = er ? ic('alert', 1) + esc(er) : ''; o.hidden = !er;
    if (er) { const id = /boleto que/.test(er) ? 'l-b' : /evento|caben/.test(er) ? 'l-ev' : /vendes|caracteres|signos/.test(er) ? 'l-t' : 'l-m', i = document.getElementById(id); if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); } return; }
    const price = leerMonto(val('l-m')), enlace = Object.assign({title, kind, price, maxN}, ev ? {evento: ev, ev} : {}, pid ? {pid} : {});
    servidor('POST', '/v1/comercio/enlaces', Object.assign({enlace}, ev ? {evento: ev} : {}, pid ? {pid} : {}), r => { const code = r.plan || (r.enlace && (r.enlace.id || r.enlace.codigo || r.enlace)) || (r.resumen && r.resumen.id), nl = S.links.find(x => x.id === code);
      S.link = {title, kind, price, maxN, code}; S.linkDraft = null; if (nl && !PROD) S.order = orderLink(nl); S.draft = borrador(); LINK_LIMPIO = true;
      /* Ronda 8: a 390 px la tarjeta queda debajo del formulario: se desplaza hasta «Tu enlace está listo» y se enfoca. */
      setTimeout(() => { const h = document.getElementById('l-listo'); if (h) { h.scrollIntoView({block: 'start'}); h.focus({preventScroll: true}); } }, 80); }); return; }
  save(); sync(); draw(); });
/* Ronda 6 (accesibilidad): al cambiar de pantalla, el foco va al título (h1, tabindex=-1) para que el lector de pantalla anuncie dónde estás. */
const enfocarTitulo = () => { const dl = document.getElementById('dlg'); if (dl && dl.open) return; const a = document.activeElement; if (a && a !== document.body && a.closest && a.closest('#app') && a.isConnected) return;
  const h = document.querySelector('#app main h1, #app h1'); if (!h) return; h.setAttribute('tabindex', '-1'); h.focus({preventScroll: true}); };
window.addEventListener('hashchange', () => { draw(); window.scrollTo(0, 0); enfocarTitulo(); });

/* Diálogos del catálogo del comercio */
/* El diálogo se adapta al tipo: título, «Máximo de cuotas» (no en suscripciones; hasta 4 en boletos) y Evento/Boletos (solo en boletos).
   Si el servidor rechaza algo, el diálogo sigue abierto con lo escrito y el error en línea. */
/* Ronda 8: como el servidor (422 titulo_invalido): ni etiquetas ni fórmulas en nombres de productos y enlaces. */
const tituloSeguro = t => !/[<>]/.test(String(t || '')) && !/^[=+\-@]/.test(String(t || '').trim());
const TIPO_NUEVO = {evento: 'Nuevo boleto de evento', producto: 'Nuevo producto', servicio: 'Nuevo servicio', suscripcion: 'Nueva suscripción'};
const prodTipo = (dl, k) => { const t = dl.querySelector('.ac-dialog__title'); if (t && !dl.dataset.editar) t.textContent = TIPO_NUEVO[k];
  const ok = dl.querySelector('button[value=ok]'); if (ok && !dl.dataset.editar) ok.textContent = k === 'suscripcion' ? 'Crear suscripción' : k === 'servicio' ? 'Crear servicio' : k === 'evento' ? 'Crear boleto' : 'Crear producto';
  dl.querySelectorAll('[data-solo]').forEach(x => { x.hidden = !x.dataset.solo.split(' ').includes(k); });
  const n = dl.querySelector('#n-n'), evSel = dl.querySelector('#n-e'), ev = k === 'evento' && evSel && evSel.value ? S.events.find(x => x.id === evSel.value) : null, cab = ev && typeof cabenEv === 'function' ? cabenEv(ev) : 9;
  if (n) { const v = n.dataset.elegido || n.value, ns = (k === 'evento' ? [2, 3, 4] : [2, 3, 4, 6]).filter(x => x <= cab); n.innerHTML = ns.map(x => `<option value="${x}"${String(x) === v ? ' selected' : ''}>${x}</option>`).join('') || '<option value="0">—</option>'; n.disabled = !ns.length;
    /* Ronda 8: se conserva lo elegido si sigue cabiendo; si no, el máximo que cabe (antes el navegador dejaba la primera opción, 2). */
    n.value = String(ns.includes(Number(v)) ? Number(v) : ns.includes(4) ? 4 : ns[ns.length - 1] || 0);
    const h = n.closest('.ac-field').querySelector('.ac-help'), av = ev && typeof cabenTxt === 'function' ? cabenTxt(ev, 4) : '';
    if (h) { h.classList.toggle('p-aviso-cuotas', !!av); h.innerHTML = av ? ic('alert', 1) + esc(av) : k === 'evento' ? 'Hasta 4, y solo las que caben antes de la última fecha de pago del evento.' : 'Tu cliente elige entre 2 y este máximo.'; } }
  const dh = dl.querySelector('#n-d') && dl.querySelector('#n-d').closest('.ac-field').querySelector('.ac-help'); if (dh) dh.textContent = {producto: 'Por ejemplo: «Entrega en tienda al completar el pago».', servicio: 'Por ejemplo: «12 sesiones de una hora» o «Inicia el 6 ene 2027».', suscripcion: 'Por ejemplo: «Acceso al gimnasio, se renueva cada mes».'}[k] || '';
  const pl = dl.querySelector('#n-p-l'); if (pl) pl.textContent = k === 'suscripcion' ? 'Monto de cada mes en dólares' : 'Precio en dólares'; };
document.addEventListener('change', e => { if (e.target.id === 'n-k') prodTipo(document.getElementById('dlg'), e.target.value);
  if (e.target.id === 'n-n') e.target.dataset.elegido = e.target.value;  /* Ronda 8: lo que eligió la persona vuelve al regresar a un evento donde cabe */
  if (e.target.id === 'n-e') { const dl = document.getElementById('dlg'), k = dl.querySelector('#n-k'); prodTipo(dl, k ? k.value : 'evento'); }
  if (e.target.id === 'v-mor') { const w = document.getElementById('v-ma-w'); if (w) w.hidden = e.target.value !== 'promotor'; } });
const prodDialog = pr => { const k0 = pr ? pr.kind : (S.f.nk && KIND[S.f.nk] ? S.f.nk : 'producto'), m = comercio(), evs = S.events.filter(e => e.merchant === m.name && e.status !== 'realizado' && e.status !== 'cancelado');
  const fld = (solo, html) => `<div data-solo="${solo}">${html}</div>`;
  ask({title: pr ? 'Editar ' + esc(pr.title) : TIPO_NUEVO[k0], ok: pr ? 'Guardar' : 'Crear producto', mantener: 1,
    alAbrir: dl => { if (pr) dl.dataset.editar = '1'; else delete dl.dataset.editar; prodTipo(dl, k0); },
    body: (pr ? `<p class="ac-help">${KIND[k0][0]}. Los cambios valen para las compras nuevas: los planes que existen siguen con lo que aceptó cada cliente.</p>` : campo('n-k', 'Tipo', selectF('n-k', 'kind', Object.keys(KIND).map(x => [x, KIND[x][0]]), k0), 'Evento: el boleto se libera al completar. Producto: lo entregas al completar. Servicio: no se retiene nada. Suscripción: se cobra cada mes.')) +
      campo('n-t', 'Nombre', inputF('n-t', 'title', pr ? pr.title : '', 'maxlength="' + TITULO_MAX + '" autocomplete="off"'), 'Hasta ' + TITULO_MAX + ' caracteres.') +
      `<div class="ac-field"><label class="ac-label" for="n-p" id="n-p-l">Precio en dólares</label>${montoF('n-p', 'price', pr ? pr.price : '')}<span class="ac-help">Puedes escribir 1,250.50.</span></div>` +
      fld('evento producto servicio', campo('n-n', 'Máximo de cuotas', selectF('n-n', 'maxN', [[2, '2'], [3, '3'], [4, '4'], [6, '6']], pr ? pr.maxN || 3 : 4), 'En boletos, hasta 4 y solo las que caben antes de la última cuota del evento.')) +
      (!pr || k0 === 'evento' ? fld('evento', campo('n-e', 'Evento', selectF('n-e', 'ev', [['', evs.length ? 'Elige un evento' : 'No tienes eventos programados']].concat(evs.map(e => [e.id, e.title + ' · ' + corto(e.date)])), pr ? pr.ev : ''), 'De ahí salen la última cuota y el corte.') + campo('n-q', 'Boletos por compra', selectF('n-q', 'qty', [[1, '1'], [2, '2'], [3, '3'], [4, '4']], pr ? pr.qty || 1 : 1), 'De 1 a 4 boletos en cada compra.')) : '') +
      (!pr || k0 !== 'evento' ? fld('producto servicio suscripcion', campo('n-d', 'Descripción corta', inputF('n-d', 'meta', pr ? pr.meta || '' : '', 'maxlength="80"'), 'Por ejemplo: «Entrega en tienda al completar el pago».')) : ''),
    check: x => { const k = pr ? k0 : x.kind, em = errMonto(x.price), es = [], ev = k === 'evento' && x.ev ? S.events.find(e => e.id === x.ev) : null;
      if ((x.title || '').length < 3) es.push(['n-t', 'Escribe el nombre (al menos 3 caracteres).']); else if (x.title.length > TITULO_MAX) es.push(['n-t', 'El nombre va hasta ' + TITULO_MAX + ' caracteres.']); else if (!tituloSeguro(x.title)) es.push(['n-t', 'Escribe el nombre sin los signos < ni >, y que no empiece con =, +, - ni @.']);
      if (em) es.push(['n-p', em]);
      if (k === 'evento' && !x.ev) es.push(['n-e', evs.length ? 'Elige el evento del boleto.' : 'Primero crea el evento con «Nuevo evento».']);
      else if (ev && cabenEv(ev) < 2) es.push(['n-e', 'Ya no caben dos cuotas antes de la última fecha de pago de ese evento (' + largo(limite(ev)) + ').']);
      else if (k === 'evento' && Number(x.maxN) > 4) es.push(['n-n', 'En boletos, hasta 4 cuotas.']); return es.length ? es : ''; },
    run: (_, x) => { const k = pr ? k0 : x.kind, d = {kind: k, title: x.title, price: leerMonto(x.price), maxN: k === 'suscripcion' ? 4 : Number(x.maxN)};  /* el servidor guarda 0 en suscripciones */
      if (k === 'evento') { if (x.ev) d.ev = x.ev; d.qty = Number(x.qty || (pr && pr.qty) || 1); } else d.meta = x.meta || '';
      const tit = {suscripcion: 'Suscripción creada', servicio: 'Servicio creado', evento: 'Boleto creado', producto: 'Producto creado'}[k] || 'Producto creado';
      const tras = r => { if (!pr && typeof cuentaActiva === 'function' && !cuentaActiva(comercio())) toastJunto(r, tit, x.title + ': se ofrece a tus clientes cuando aCuotas active tu cuenta.', 'info'); else toastJunto(r, tit); };
      return pr ? servidorDlg('PATCH', '/v1/comercio/productos/' + enc(pr.id), {producto: Object.assign({id: pr.id}, d)}) : servidorDlg('POST', '/v1/comercio/productos', {producto: d}, tras); }}); };
/* Fecha mínima de un evento nuevo: la que deja 2 cuotas antes de su última fecha de pago (E − 37). La da el servidor
   (fecha_minima_evento); si no, la misma regla del checkout: la primera hoy y la última, al menos 14 días después. */
const fechaMinEvento = () => { const cu = PROD && typeof usar === 'function' ? (usar('/v1/comercio/cuenta', 30000).data || {}) : {};
  const srv = cu.fecha_minima_evento || (typeof prodSrv === 'function' ? prodSrv().fecha_minima_evento : '') || (S.config || {}).fecha_minima_evento || (comercio() || {}).fecha_minima_evento; if (srv) return String(srv).slice(0, 10);
  for (let k = 45; k < 500; k++) { const f = add(hoy, k); if (cabenEv({date: f, last: 37, status: 'programado'}) >= 2) return f; } return add(hoy, 45); };
const evDialog = () => { const m = comercio(), min = fechaMinEvento(), sug = add(hoy, 120) > min ? add(hoy, 120) : add(min, 30);
  ask({title: 'Nuevo evento', ok: 'Crear evento',
    body: campo('v-t', 'Nombre del evento', inputF('v-t', 'title', '', 'maxlength="' + TITULO_MAX + '" autocomplete="off"'), 'Hasta ' + TITULO_MAX + ' caracteres.') + campo('v-f', 'Fecha', inputF('v-f', 'date', sug, `type="date" min="${min}"`), 'Para que tus clientes paguen en al menos 2 cuotas, el evento tiene que ser a partir del ' + largo(min) + '.') +
      campo('v-l', 'Lugar <span class="p-req">obligatorio</span>', inputF('v-l', 'lugar', '', 'maxlength="60" required aria-required="true"'), 'Dónde es el evento: tu cliente lo ve al confirmar.') + campo('v-r', 'Promotor', inputF('v-r', 'promotor', '', 'maxlength="60"'), 'Obligatorio si cobra el promotor. Si lo dejas vacío, va el nombre de tu comercio.') +
      campo('v-b', 'Boleto que se vende', inputF('v-b', 'tipo', '', 'maxlength="40" placeholder="General"'), 'Si lo dejas vacío, se llama «General». Puedes agregar más tipos de boleto después, con «Nuevo producto».') + campo('v-p', 'Precio del boleto', montoF('v-p', 'price', ''), '') +
      campo('v-n', 'Máximo de cuotas', selectF('v-n', 'maxN', [[2, '2'], [3, '3'], [4, '4']], 4), `Tu cliente elige entre 2 y este máximo. La última cuota vence 37 días antes del evento y el corte es a los 30; puedes cambiarlo después.`) +
      campo('v-mor', 'Cobra ante el banco', selectF('v-mor', 'mor', [['comercio', 'Tu comercio' + (m.afil ? ' · ' + m.afil : '')], ['promotor', 'El promotor, con su afiliación']], 'comercio'), 'Los cobros salen con la afiliación de quien cobra ante el banco.') + `<div id="v-ma-w" hidden>${campo('v-ma', 'Afiliación del promotor', inputF('v-ma', 'mor_afil', '', 'maxlength="40" autocomplete="off"'), 'El número de comercio del promotor con su banco.')}</div>`,
    check: x => { const t = x.title || '', es = [], fecha = /^\d{4}-\d{2}-\d{2}$/.test(x.date || '');
      if (t.length < 3) es.push(['v-t', 'Escribe el nombre del evento (al menos 3 caracteres).']); else if (t.length > TITULO_MAX) es.push(['v-t', 'El nombre va hasta ' + TITULO_MAX + ' caracteres.']);
      else if (fecha && S.events.some(e => e.merchant === m.name && e.date === x.date && String(e.title).trim().toLowerCase() === t.toLowerCase() && e.status !== 'cancelado')) es.push(['v-t', 'Ya tienes un evento con ese nombre el ' + largo(x.date) + '. Cámbiale el nombre o la fecha.']);
      if (!fecha) es.push(['v-f', 'Elige la fecha del evento.']);
      else if (x.date < hoy) es.push(['v-f', 'Esa fecha ya pasó. El evento tiene que ser a partir del ' + largo(min) + '.']);
      else if (x.date < min) es.push(['v-f', 'Con esa fecha no caben 2 cuotas antes de la última fecha de pago: para vender a cuotas, el evento tiene que ser a partir del ' + largo(min) + '.']);
      if (!x.lugar) es.push(['v-l', 'Escribe el lugar.']);
      if (x.mor === 'promotor' && (x.promotor || '').length < 2) es.push(['v-r', 'Escribe el nombre del promotor: él cobra ante el banco.']);
      const em = errMonto(x.price); if (em) es.push(['v-p', em]);
      if (x.mor === 'promotor' && !x.mor_afil) es.push(['v-ma', 'Escribe la afiliación del promotor con su banco.']); return es.length ? es : ''; },
    mantener: 1, run: async (_, x) => { const o = await servidorDlg('POST', '/v1/comercio/eventos', {evento: Object.assign({title: x.title, date: x.date, lugar: x.lugar, promotor: x.promotor || m.name, tipo: x.tipo || 'General', price: leerMonto(x.price), maxN: Number(x.maxN)}, x.mor === 'promotor' ? {mor: 'promotor', mor_afil: x.mor_afil} : {})}, r => { const id = r.plan || (r.resumen && r.resumen.id); if (id) S.f.prod = id; if (typeof cuentaActiva === 'function' && !cuentaActiva(comercio())) toastJunto(r, 'Evento creado', x.title + ': se pone a la venta cuando aCuotas active tu cuenta.', 'info'); else if (r && r.aviso) toastJunto(r, 'Evento creado'); });
      /* 422 evento_sin_cuotas: con esa fecha no caben 2 cuotas; el error va junto a la fecha (con la mínima del servidor, si la manda). */
      if (o && o.e && /evento_sin_cuotas|fecha/.test(o.e.codigo || '')) { const fm = (o.e.detalle || {}).fecha_minima || (o.e.detalle || {}).fecha_minima_evento; if (fm) { const i = document.getElementById('v-f'); if (i) i.min = fm; }
        return Object.assign(o, {campo: 'v-f'}); }
      return o; }}); };

arrancar();
draw();

}

// La escuela de Candelaria: lecciones que se superan conduciendo. Mide lo que hace el coche, sin pantalla.
import { recolocar } from './fisica.js';

const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
// dedo y teclas: qué hay que tocar. mide: cuánto falta, de 0 a 1. m: memoria propia de la lección
const TODAS = [
  { id: 'gas', titulo: 'Acelera', txt: 'Llévalo a 80 km/h.', dedo: 'Mantén pulsado Acelerar.', teclas: 'Mantén W o la flecha arriba.', bien: 'Escucha cómo ronca. Ya está despierto.',
    mide: (e, dt, m) => Math.max(m.v = Math.max(m.v || 0, e.jugador.vel * 3.6 / 80)) },
  { id: 'giro', titulo: 'Gira', txt: 'Muévelo a un lado y al otro.', dedo: 'Apoya el pulgar a la izquierda y arrástralo. Cuanto más lo mueves, más gira.', teclas: 'Usa A y D o las flechas.', bien: 'Suave. El volante se acompaña, no se arranca.',
    mide: (e, dt, m, x) => { const g = x.giro || 0; if (e.jugador.vel > 6) { if (g < -.25) m.i = (m.i || 0) + dt; if (g > .25) m.d = (m.d || 0) + dt; } return (Math.min(.6, m.i || 0) + Math.min(.6, m.d || 0)) / 1.2; } },
  { id: 'freno', titulo: 'Frena', txt: 'Pasa de 70 y baja hasta 30 km/h.', dedo: 'Pulsa Freno antes de la curva, no dentro.', teclas: 'Pulsa S o la flecha abajo antes de la curva.', bien: 'Quien frena a tiempo sale antes.',
    mide: (e, dt, m, x) => { const v = e.jugador.vel * 3.6; if (v > 70) m.v = Math.max(v, m.f ? 0 : m.v || 0); if (!m.v) return Math.min(.4, v / 176); if (x.freno > .2) m.f = true; return m.f ? acotar(1 - (v - 30) / (m.v - 30), .4, 1) : .4; } },
  { id: 'derrape', titulo: 'Derrapa', txt: 'Cruza el coche en una curva.', dedo: 'Gira a fondo y mantén Freno un momento. Luego, gas.', teclas: 'Gira y pulsa Espacio. Luego, gas.', bien: 'Eso huele a goma. Me encanta.', /* mientras se aprende, basta un toque de freno, como en las bajadas */ entra: e => { e.jugador.exhibe = true; }, sale: e => { e.jugador.exhibe = false; },
    mide: (e, dt, m) => { const c = e.jugador; if (c.derrapando && Math.abs(c.angulo) > .12 && c.vel > 8) m.t = (m.t || 0) + dt; return (m.t || 0) / .5; } },
  { id: 'turbo', titulo: 'Usa el turbo', txt: 'Gástalo en una recta. Se vacía rápido y tarda en volver.', dedo: 'Mantén Turbo: también acelera.', teclas: 'Mantén Mayús mientras aceleras.', bien: 'Derrapar, ir a rebufo y romper cosas lo rellenan antes.', entra: e => { e.jugador.nitro = 1; e.jugador.nitroSeco = false; },
    mide: (e, dt, m, x) => { const c = e.jugador; if (m.q !== undefined && x.nitro && c.nitro < m.q) m.t = (m.t || 0) + dt; m.q = c.nitro; if (c.nitro < .05) c.nitro = 1; return (m.t || 0) / 1.2; } },
  { id: 'equipo', titulo: 'Llama a Polvo', txt: 'Tu compañero acude cuando se llena su círculo.', dedo: 'Toca Equipo.', teclas: 'Pulsa F.', bien: 'Cada piloto de tu banda ayuda a su manera. Ficha más tras ganar carreras.', guaci: true, entra: e => { e.apoyo.carga = 1; },
    mide: (e, dt, m, x, S) => { e.apoyo.carga = 1; return S.some(s => s.tipo === 'apoyo') ? 1 : 0; } },
  { id: 'rebufo', titulo: 'Ponte a rebufo', txt: 'Pégate detrás de Polvo: su coche te aparta el aire.', dedo: 'Ve detrás, a unos dos o tres coches, a más de 60 km/h.', teclas: 'Ve detrás, a unos dos o tres coches, a más de 60 km/h.', bien: 'Eso es un rebufo. De ahí sale nuestro nombre.', guaci: true,
    mide: (e, dt, m) => { const c = e.jugador, o = e.amigo, va = o.recorrido - c.recorrido; e.apoyo.activo = Math.max(e.apoyo.activo, 1); m.cerca = va > 3 && va < 34 && Math.abs(o.d - c.d) < 3.2 && c.vel > 16; if (m.cerca) m.t = (m.t || 0) + dt; return (m.t || 0) / 2; } },
  { id: 'atajo', titulo: 'Coge un atajo', txt: 'No salen en el mapa hasta que los coges. Busca flechas gastadas en el suelo, rodadas y un farolillo en la esquina.', dedo: 'Frena un poco antes de entrar.', teclas: 'Frena un poco antes de entrar.', bien: 'Ya está marcado en el mapa. Hay 43 en la isla, y quien los encuentra todos se lleva un coche.',
    mide: (e, dt, m, x, S) => { const c = e.jugador; if (c.via || S.some(s => s.tipo === 'atajo' && s.coche === c)) return 1; m.falta = proximo(e); return 0; } },
  { id: 'romper', titulo: 'Rompe cosas', txt: 'Motos, farolas, vallas y hasta árboles. Las bombonas naranjas revientan.', dedo: 'Llévate tres por delante.', teclas: 'Llévate tres por delante.', bien: 'Con cabeza, que la chapa se abolla. Si se rompe del todo, pierdes unos segundos.', entra: (e, m) => { m.n = e.destrozos.cuenta; },
    mide: (e, dt, m) => (e.destrozos.cuenta - m.n) / 3 },
];
export { TODAS as LECCIONES };
/** Metros hasta la boca del atajo más cercano por delante */
export function proximo(e) { const { t, jugador: c } = e; let q = Infinity; for (const a of t.atajos) { let d = a.de - c.s; if (d < 0) d += t.largo; q = Math.min(q, d); } return q; }

/** lista: qué lecciones se dan. plazo: segundos por lección; si no sale, se pasa a la siguiente sin darla por buena (el prólogo) */
export function crearEscuela(e, { desde = 0, lista = null, plazo = Infinity } = {}) {
  const LECCIONES = lista ? lista.map(id => TODAS.find(L => L.id === id)) : TODAS;
  let k = desde, m = {}, dura = 0, pausa = 0, f = 0; const amigo = e.amigo; if (e.apoyo) e.apoyo.clase = true;
  // Guaci espera fuera de la calle hasta que le toca, y no se deja perder de vista
  const traer = dentro => { const c = e.jugador, t = e.t, s = (c.s + dentro) % t.largo, i = Math.round(s / t.paso) % t.n, v = Math.max(8, c.vel); recolocar(amigo, t, s, 0); amigo.vx = t.tx[i] * v; amigo.vz = t.tz[i] * v; amigo.fuera = 0; amigo.sPrev = amigo.s; amigo.recorrido = c.recorrido + dentro; Object.assign(amigo, { xa: amigo.x, ya: amigo.y, za: amigo.z, ra: amigo.rumbo }); };
  const entrar = () => { if (k > desde) LECCIONES[k - 1].sale?.(e); m = {}; dura = 0; f = 0; const L = LECCIONES[k]; if (!L) return; L.entra?.(e, m); if (L.guaci && amigo && amigo.fuera) traer(45); if (!L.guaci && amigo) { amigo.fuera = -10; e.apoyo.activo = 0; } };
  entrar();
  return {
    get leccion() { return LECCIONES[k] || null; }, get indice() { return k; }, get total() { return LECCIONES.length; }, get avance() { return f; }, get hecha() { return pausa > 0; }, get memoria() { return m; },
    /** Devuelve 'bien' al superar una lección, 'otra' al pasar a la siguiente y 'fin' al acabar */
    paso(dt, mandos, sucesos = []) {
      const L = LECCIONES[k]; if (!L || e.estado !== 'carrera') return ''; if (pausa > 0) { if ((pausa -= dt) > 0) return ''; k++; entrar(); return LECCIONES[k] ? 'otra' : 'fin'; }
      dura += dt; if (L.guaci && amigo) { const va = amigo.recorrido - e.jugador.recorrido; if (va < -30 || va > 130) traer(50); }
      f = acotar(L.mide(e, dt, m, mandos, sucesos) || 0, 0, 1); if (f >= 1) { pausa = 2.6; return 'bien'; } if (dura > plazo) { k++; entrar(); return LECCIONES[k] ? 'otra' : 'fin'; } return '';
    },
    saltar() { pausa = 0; k++; entrar(); return LECCIONES[k] ? 'otra' : 'fin'; },
  };
}

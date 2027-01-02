// La escuela de pilotos y el tutorial interactivo de la primera carrera con pausa de cámara al pedir cada acción.
import { recolocar } from './fisica.js';

const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
// foco: qué botón resaltar en pantalla mientras la cámara está parada. pulso: condición que reanuda la cámara al pulsar el botón.
const TODAS = [
  { id: 'gas', foco: 'gas', titulo: 'Acelera', txt: 'Pulsa Acelerar para arrancar y llegar a 80 km/h.', dedo: 'Mantén pulsado el botón Acelerar.', teclas: 'Mantén W o la flecha arriba.', bien: 'Escucha cómo ronca. Ya está despierto.',
    pulso: x => (x.gas || 0) > .2, yaVale: true, // quien sale de la parrilla ya con el gas pisado no tiene que soltarlo
    mide: (e, dt, m) => Math.max(m.v = Math.max(m.v || 0, e.jugador.vel * 3.6 / 80)) },
  { id: 'giro', foco: 'giro', titulo: 'Gira', txt: 'Mueve la dirección a un lado y al otro.', dedo: 'Apoya el pulgar en el joystick o toca las flechas de la izquierda.', teclas: 'Pulsa A y D o las flechas laterales.', bien: 'Suave. El volante se acompaña, no se arranca.',
    pulso: x => Math.abs(x.giro || 0) > .18,
    mide: (e, dt, m, x) => { const g = x.giro || 0; if (e.jugador.vel > 6) { if (g < -.25) m.i = (m.i || 0) + dt; if (g > .25) m.d = (m.d || 0) + dt; } return (Math.min(.55, m.i || 0) + Math.min(.55, m.d || 0)) / 1.1; } },
  { id: 'freno', foco: 'freno', titulo: 'Frena', txt: 'Reduce velocidad antes de la curva.', dedo: 'Pulsa el botón Freno antes de entrar en la curva.', teclas: 'Pulsa S o la flecha abajo para frenar.', bien: 'Quien frena a tiempo sale antes.',
    pulso: x => (x.freno || 0) > .2 || !!x.mano,
    mide: (e, dt, m, x) => { const v = e.jugador.vel * 3.6; if (v > 55) m.v = Math.max(v, m.f ? 0 : m.v || 0); if (x.freno > .2 || x.mano) m.f = true; if (!m.v) return m.f ? .75 : Math.min(.4, v / 140); return m.f ? acotar(1 - (v - 30) / Math.max(20, m.v - 30), .45, 1) : .4; } },
  { id: 'derrape', foco: 'derrape', titulo: 'Derrapa', txt: 'Cruza el coche girando y tocando el freno.', dedo: 'Gira y toca Freno un momento. Luego, gas.', teclas: 'Gira y pulsa Espacio (o S). Luego, gas.', bien: 'Eso huele a goma. Así se entra en las horquillas.',
    pulso: x => (x.freno || 0) > .2 || !!x.mano || Math.abs(x.giro || 0) > .3,
    entra: e => { e.jugador.exhibe = true; }, sale: e => { e.jugador.exhibe = false; },
    mide: (e, dt, m) => { const c = e.jugador; if (c.derrapando && Math.abs(c.angulo) > .12 && c.vel > 8) m.t = (m.t || 0) + dt; return (m.t || 0) / .45; } },
  { id: 'turbo', foco: 'turbo', titulo: 'Usa el turbo', txt: 'Suelta el turbo en la recta para disparar el coche.', dedo: 'Mantén pulsado el botón Turbo.', teclas: 'Mantén Mayús (Shift) mientras aceleras.', bien: 'Derrapar, ir a rebufo y romper cosas lo rellenan antes.',
    pulso: x => !!x.nitro,
    entra: e => { e.jugador.nitro = 1; e.jugador.nitroSeco = false; },
    mide: (e, dt, m, x) => { const c = e.jugador; if (m.q !== undefined && x.nitro && c.nitro < m.q) m.t = (m.t || 0) + dt; m.q = c.nitro; if (c.nitro < .05) c.nitro = 1; return (m.t || 0) / 1.0; } },
  { id: 'equipo', foco: 'equipo', titulo: 'Llama a tu compañero', txt: 'Tu compañero acude cuando se llena su círculo.', dedo: 'Toca el botón Equipo.', teclas: 'Pulsa F.', bien: 'Cada piloto de tu banda ayuda a su manera. Ficha más tras ganar carreras.', guaci: true,
    pulso: x => !!x.equipo,
    entra: e => { e.apoyo.carga = 1; },
    mide: (e, dt, m, x, S) => { e.apoyo.carga = 1; return S.some(s => s.tipo === 'apoyo') ? 1 : 0; } },
  { id: 'rebufo', foco: 'gas', titulo: 'Ponte a rebufo', txt: 'Pégate detrás de Polvo: su coche te aparta el aire.', dedo: 'Ve detrás, a unos dos o tres coches, a más de 60 km/h.', teclas: 'Ve detrás, a unos dos o tres coches, a más de 60 km/h.', bien: 'Eso es un rebufo. De ahí sale nuestro nombre.', guaci: true,
    pulso: x => (x.gas || 0) > .2,
    mide: (e, dt, m) => { const c = e.jugador, o = e.amigo, va = o.recorrido - c.recorrido; e.apoyo.activo = Math.max(e.apoyo.activo, 1); m.cerca = va > 3 && va < 34 && Math.abs(o.d - c.d) < 3.2 && c.vel > 16; if (m.cerca) m.t = (m.t || 0) + dt; return (m.t || 0) / 2; } },
  { id: 'atajo', foco: null, titulo: 'Coge un atajo', txt: 'No salen en el mapa hasta que los coges. Busca flechas gastadas en el suelo, rodadas y un farolillo en la esquina.', dedo: 'Frena un poco antes de entrar.', teclas: 'Frena un poco antes de entrar.', bien: 'Ya está marcado en el mapa. Hay 43 en la isla, y quien los encuentra todos se lleva un coche.',
    mide: (e, dt, m, x, S) => { const c = e.jugador; if (c.via || S.some(s => s.tipo === 'atajo' && s.coche === c)) return 1; m.falta = proximo(e); return 0; } },
  { id: 'romper', foco: null, titulo: 'Rompe cosas', txt: 'Motos, farolas, vallas y hasta árboles. Las bombonas naranjas revientan.', dedo: 'Llévate tres por delante.', teclas: 'Llévate tres por delante.', bien: 'Con cabeza, que la chapa se abolla. Si se rompe del todo, pierdes unos segundos.', entra: (e, m) => { m.n = e.destrozos.cuenta; },
    mide: (e, dt, m) => (e.destrozos.cuenta - m.n) / 3 },
];
export { TODAS as LECCIONES };

/** Lo que se aprende en la primera carrera, de una vez y con la cámara parada */
export const BASICAS = ['gas', 'giro', 'freno', 'derrape', 'turbo'];
/** Lo demás, sin parar la carrera: una cosa nueva por carrera, y solo cuando viene a cuento. cuando: si ahora mismo se puede hacer */
const EN_PISTA = [
  { id: 'pista:rebufo', foco: null, titulo: 'El rebufo', txt: 'Pégate detrás de un rival: su coche te aparta el aire y corres más.', dedo: 'Aguanta ahí y sal por un lado para adelantar.', teclas: 'Aguanta ahí y sal por un lado para adelantar.', bien: 'Eso es un rebufo. Además, te llena el turbo.',
    cuando: e => { const c = e.jugador; return c.vel > 20 && e.coches.some(o => o !== c && o.recorrido - c.recorrido > 6 && o.recorrido - c.recorrido < 55); },
    mide: (e, dt, m) => { if (e.jugador.rebufo > .3) m.t = (m.t || 0) + dt; return (m.t || 0) / 1.1; } },
  { id: 'pista:atajo', foco: null, titulo: 'Un atajo', txt: 'Este circuito tiene un atajo cerca. Busca las flechas gastadas del suelo y el farolillo de la esquina.', dedo: 'Frena un poco antes de entrar.', teclas: 'Frena un poco antes de entrar.', bien: 'Atajo cogido. Queda marcado en el mapa para siempre.',
    cuando: e => e.t.atajos.length > 0 && proximo(e) < 340,
    mide: (e, dt, m, x, S) => { const c = e.jugador; if (c.via || S.some(s => s.tipo === 'atajo' && s.coche === c)) return 1; m.falta = proximo(e); return 0; } },
  { id: 'pista:equipo', foco: null, titulo: 'Tu compañero', txt: 'Su círculo está lleno: ya puede ayudarte.', dedo: 'Toca el botón Equipo.', teclas: 'Pulsa F.', bien: 'Cada piloto ayuda a su manera. El círculo se vuelve a llenar solo.',
    cuando: e => e.apoyo?.carga >= 1 && !e.amigo?.fuera,
    mide: (e, dt, m, x, S) => S.some(s => s.tipo === 'apoyo') ? 1 : 0 },
  { id: 'pista:romper', foco: null, titulo: 'Romper da turbo', txt: 'Vallas, motos, bancos y farolas se rompen. Si encadenas varias seguidas, ganas turbo.', dedo: 'Llévate tres por delante. Las paredes no.', teclas: 'Llévate tres por delante. Las paredes no.', bien: 'Con cabeza, que la chapa también se abolla.', entra: (e, m) => { m.n = e.destrozos.cuenta; },
    cuando: e => e.jugador.vel > 15 && e.jugador.nitro < .6,
    mide: (e, dt, m) => (e.destrozos.cuenta - m.n) / 3 },
];
/** La lección que toca en una carrera: la primera que falte por contar y que ahora mismo se pueda hacer. contadas: lo ya dicho */
export const enPista = (e, contadas) => EN_PISTA.find(L => !contadas.includes(L.id) && L.cuando(e))?.id || null;
export const quedaPorContar = contadas => EN_PISTA.some(L => !contadas.includes(L.id));

/** Metros hasta la boca del atajo más cercano por delante */
export function proximo(e) { const { t, jugador: c } = e; let q = Infinity; for (const a of t.atajos) { let d = a.de - c.s; if (d < 0) d += t.largo; q = Math.min(q, d); } return q; }

/**
 * Crea el tutorial guiado.
 * - `pausarAccion: true` (usado en el primer tutorial de carrera): al pedir cada acción, para la cámara y la simulación
 *   (`esperando = true`) resaltando el botón exacto; en cuanto el jugador pulsa ese botón, vuelve a correr y completa la maniobra.
 */
export function crearEscuela(e, { desde = 0, lista = null, plazo = Infinity, pausarAccion = false, carrera = false } = {}) { // carrera: dentro de una carrera de verdad, sin tocar a nadie más
  const LECCIONES = lista ? lista.map(id => [...TODAS, ...EN_PISTA].find(L => L.id === id)).filter(Boolean) : TODAS;
  let k = desde, m = {}, dura = 0, pausa = 0, f = 0, esperando = false, armado = false, aguarda = 0;
  const amigo = carrera ? null : e.amigo;
  if (e.apoyo && !carrera) e.apoyo.clase = true;

  const traer = dentro => {
    const c = e.jugador, t = e.t, s = (c.s + dentro) % t.largo, i = Math.round(s / t.paso) % t.n, v = Math.max(8, c.vel);
    recolocar(amigo, t, s, 0);
    amigo.vx = t.tx[i] * v; amigo.vz = t.tz[i] * v; amigo.fuera = 0; amigo.sPrev = amigo.s; amigo.recorrido = c.recorrido + dentro;
    Object.assign(amigo, { xa: amigo.x, ya: amigo.y, za: amigo.z, ra: amigo.rumbo });
  };

  const entrar = () => {
    if (k > desde && LECCIONES[k - 1]) LECCIONES[k - 1].sale?.(e);
    m = {}; dura = 0; f = 0; esperando = false; armado = false; aguarda = 0;
    const L = LECCIONES[k];
    if (!L) return;
    L.entra?.(e, m);
    if (L.guaci && amigo && amigo.fuera) traer(45);
    if (!L.guaci && amigo) { amigo.fuera = -10; e.apoyo.activo = 0; }
    if (pausarAccion && L.pulso) {
      esperando = true;
      armado = !!L.yaVale; // exige ver que primero no estaba ya apretado de la lección anterior o pulsarlo de nuevo
    }
  };
  entrar();
  // La cámara no se para con el coche volcado, roto o empotrado: espera a que vuelva a rodar, como mucho unos segundos
  const parado = () => { if (!esperando || e.estado !== 'carrera') return false; const c = e.jugador; return LECCIONES[k].yaVale || aguarda > 5 || !c.volteo && !c.fuera && !(c.dano?.roto > 0) && c.vel > 9; };

  return {
    get leccion() { return LECCIONES[k] || null; },
    get indice() { return k; },
    get total() { return LECCIONES.length; },
    get avance() { return f; },
    get hecha() { return pausa > 0; },
    get memoria() { return m; },
    /** True cuando la cámara y la simulación deben quedarse congeladas esperando a que el jugador pulse el botón pedido */
    get esperando() { return parado(); },
    get foco() { return parado() ? (LECCIONES[k]?.foco || null) : null; },
    /** Comprueba si el jugador ha pulsado el botón pedido mientras la cámara estaba parada. Devuelve 'reanuda' al soltar la pausa */
    comprobarPulso(mandos) {
      const L = LECCIONES[k];
      if (!L || !parado()) return '';
      const si = !!L.pulso?.(mandos);
      if (!armado) {
        if (!si) armado = true;
        return '';
      }
      if (si) { esperando = false; return 'reanuda'; }
      return '';
    },
    /** Devuelve 'bien' al superar una lección, 'otra' al pasar a la siguiente y 'fin' al acabar */
    paso(dt, mandos, sucesos = []) {
      const L = LECCIONES[k];
      if (!L || e.estado !== 'carrera') return '';
      if (esperando) { aguarda += dt; return ''; }
      if (pausa > 0) {
        if ((pausa -= dt) > 0) return '';
        k++; entrar();
        return LECCIONES[k] ? 'otra' : 'fin';
      }
      dura += dt;
      if (L.guaci && amigo) {
        const va = amigo.recorrido - e.jugador.recorrido;
        if (va < -30 || va > 130) traer(50);
      }
      f = acotar(L.mide(e, dt, m, mandos, sucesos) || 0, 0, 1);
      if (f >= 1) { pausa = 2.0; return 'bien'; }
      if (dura > plazo) { k++; entrar(); return LECCIONES[k] ? 'otra' : 'fin'; }
      return '';
    },
    saltar() { pausa = 0; esperando = false; k++; entrar(); return LECCIONES[k] ? 'otra' : 'fin'; },
  };
}

// El tablón: tres encargos a la vez para hacer en la calle. Llevar algo frágil a tiempo, sacar un paquete con gente detrás y parar a quien se escapa.
// Cada hueco tiene el suyo y, al cumplirlo, sale otro. Solo decide y lleva la cuenta: los coches, las voces y los avisos los pone quien lo usa.
import { azar } from './ruido.js';
import { ganar } from './economia.js';
import { CORREDORES } from './ranking.js';
import { TIENDAS, tiendasDe } from './lugares.js';
import { sueldo, sumarRespeto } from './calle.js';
import { hipo } from './hipo.js';

const miles = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'), ac = (v, a, b) => Math.min(b, Math.max(a, v));
export const CLASES_ENCARGO = {
  entrega: { nombre: 'Entrega', icono: 'caja', color: '#62e86b', paga: .6, respeto: 5, como: 'Recoge la carga y llévala a tiempo. Cada golpe la estropea y te pagan menos.' },
  fuga: { nombre: 'Fuga', icono: 'caza', color: '#ff4a5f', paga: .9, respeto: 8, como: 'Recoge el paquete y llega con el coche entero. Van a salir a por ti.' },
  caza: { nombre: 'Persecución', icono: 'maton', color: '#ffc21a', paga: .9, respeto: 8, como: 'Alcanza al coche que huye y embístelo tres veces antes de que llegue a su destino.' },
};
const COSAS = {
  entrega: [['Una tarta de tres pisos', 'Para una boda que empieza ya.'], ['Cuatro cajas de huevos', 'De las gallinas de Candelaria. Cuéntalos al llegar.'], ['Un parabrisas nuevo', 'El anterior no llegó entero.'], ['La batería de un grupo', 'Tocan esta noche y los platillos no van atados.'], ['Un acuario con peces', 'Vivos. De momento.'], ['Un espejo antiguo', 'Siete años de mala suerte, y además lo pagas.']],
  fuga: [['Una libreta con tiempos', 'Hay quien daría un coche por leerla.'], ['Una centralita prestada', 'Su dueño no sabe que la ha prestado.'], ['La taquilla de una carrera', 'Alguien cree que le falta su parte.'], ['Un motor sin papeles', 'Los papeles llegarán después.']],
  caza: [['Se ha llevado un juego de ruedas', 'Las lleva puestas.'], ['Debe tres apuestas', 'Y hoy ha cobrado.'], ['Ha robado en el taller', 'Párale: del resto se encarga el seguro.'], ['Se marchó sin pagar la gasolina', 'Por tercera vez este mes.']],
};
const IDS = Object.keys(TIENDAS).filter(k => k !== 'ferri'), CLASE = ['entrega', 'fuga', 'caza'], lejos = (a, b) => hipo(TIENDAS[a].x - TIENDAS[b].x, TIENDAS[a].z - TIENDAS[b].z), redondo = n => Math.round(n / 10) * 10;
export const TOQUES = 3, CADA_VALE = 5;

/** El trabajo que hay en un hueco del tablón: siempre el mismo hasta que se cumple */
export function trabajo(e, i) {
  const r = azar((e.semilla || 7) * 613 + i * 7177 + (e.calle?.tablon[i] || 0) * 3571), uno = L => L[Math.floor(r() * L.length) % L.length]; r(); r(); const clase = CLASE[i], C = CLASES_ENCARGO[clase], de = uno(IDS), hay = IDS.filter(k => lejos(k, de) > 520 && lejos(k, de) < 1500), a = uno(hay.length ? hay : IDS.filter(k => k !== de)), [nombre, nota] = uno(COSAS[clase]);
  const gente = CORREDORES.filter(c => c.piso < 4 && !c.esVargas), quien = clase === 'caza' ? uno(gente).id : null, detras = clase === 'fuga' ? [uno(gente).id, uno(gente).id] : []; if (detras[0] === detras[1]) detras.length = Math.min(1, detras.length);
  return { i, clase, de, a, nombre, nota, quien, detras, paga: redondo(sueldo(e) * C.paga * (.75 + Math.min(1.2, lejos(de, a) / 1500) * .5)), respeto: C.respeto };
}
export const tablon = e => [0, 1, 2].map(i => trabajo(e, i));

/** J: lo de vida.js más poner(quien, {x, z, rumbo}) -> promesa de un coche parado ahí */
export function crearEncargos(J0) {
  const { carrera: C, e, plano: P } = J0, yo = C.jugador, TODOS = tiendasDe(P), sitio = id => TODOS.find(s => s.id === id), pide = f => f.catch(q => { J0.fallo?.(q); return null; }), dist = o => hipo(o.x - yo.x, o.z - yo.z); let T = null, viva = true;
  const largo = (a, b) => { const L = P.camino(a.x, a.z, b.x, b.z); let l = 0; for (let i = 1; i < L.length; i++) l += hipo(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return l; };
  function acabar(bien, txt) {
    const L = T; T = null; for (const c of L.coches) J0.irse(c); J0.rumbo(L.volver);
    if (L.W.sec) { if (bien) J0.cumplido?.(L.W.sec); else { J0.avisar(txt, 'mal', 3000); J0.fallado?.(L.W.sec, ''); } J0.alCambiar(); return; }
    if (bien) { const n = ganar(e.bolsa, redondo(L.paga)), r = sumarRespeto(e, L.W.respeto), K = e.calle; K.tablon[L.W.i]++; K.encargos++; const vale = K.encargos % CADA_VALE === 0 && e.banda.vales < 30; if (vale) e.banda.vales++; J0.avisar(`${txt} +${miles(n)}${r ? ` · +${r} Respeto` : ''}`, 'bien', 3400); if (vale) J0.vale?.(); } else J0.avisar(txt, 'mal', 3000); J0.alCambiar();
  }
  async function detras(quien) { const L = T, c = await pide(J0.traer(quien, 'caza', 50)); if (!c) return; if (T !== L) return J0.irse(c); L.coches.push(c); }
  async function salir(L) { const s = L.de, c = await pide(J0.poner(L.W.quien, { x: s.x, z: s.z, rumbo: s.rumbo })); if (!c) { if (T === L) acabar(false, 'El coche no ha aparecido'); return; } if (T !== L) return J0.irse(c); L.coches.push(c); L.presa = c; }
  // Adónde ir, a cuánto está y si hay que dar la vuelta: al recogerlo, la línea del suelo puede salir hacia atrás y no verse
  const donde = L => { const G = C.guia || [], q = G.find(p => hipo(p[0] - yo.x, p[1] - yo.z) > 12), f = C.falta || dist(L.a); if (L.t < 12 && q && (q[0] - yo.x) * Math.sin(yo.rumbo) + (q[1] - yo.z) * Math.cos(yo.rumbo) < -4) return `Da la vuelta: ${L.a.nombre}`; return f < 950 ? `Hasta ${L.a.nombre}: ${Math.round(f / 50) * 50} m` : `Hasta ${L.a.nombre}: ${(f / 1000).toFixed(1).replace('.', ',')} km`; };
  return {
    get activo() { return T; }, get ocupado() { return !!T && T.fase !== 'va'; },
    empezar(W) { if (T) return false; const de = W.punto ? { ...sitio(W.de), ...W.punto } : sitio(W.de), a = sitio(W.a); if (!de || !a) return false; T = { W, de, a, fase: 'va', t: 0, coches: [], paga: W.paga, carga: 1, toques: 0, volver: C.destino, pasado: 0 }; J0.rumbo({ id: 'encargo:de', clase: 'aviso', x: de.x, z: de.z, nombre: de.nombre, color: CLASES_ENCARGO[W.clase].color }); return true; },
    dejar() { if (T) acabar(false, 'Encargo abandonado'); }, cerrar() { viva = false; T = null; },
    paso(dt, S) {
      if (!T || !viva) return; const L = T, W = L.W; L.t += dt;
      if (L.fase === 'va') {
        if (W.clase === 'caza' && !L.pedido && dist(L.de) < 210) { L.pedido = true; salir(L); }
        if (dist(L.de) > (W.clase === 'caza' ? 55 : 15) || W.clase === 'caza' && !L.presa) return;
        L.fase = 'corre'; L.t = 0; L.largo = largo(L.de, L.a); J0.rumbo({ id: 'encargo:a', clase: 'aviso', x: L.a.x, z: L.a.z, nombre: L.a.nombre, color: CLASES_ENCARGO[W.clase].color });
        if (W.clase === 'entrega') { L.plazo = 16 + L.largo / 19; J0.avisar('Carga a bordo. Con cuidado', 'bien', 1800); } if (W.clase === 'fuga') { L.plazo = 60 + L.largo / 12; J0.avisar('¡Lo llevas! Sal de aquí', 'bien', 1800); detras(W.detras[0]); } if (W.clase === 'caza') { L.plazo = 120; J0.papel(L.presa, 'meta', L.a, W.brio || .62); J0.avisar('¡Se escapa!', 'mal', 1600); } return;
      }
      const roto = S.some(x => x.tipo === 'roto' && x.coche === yo) || yo.dano.roto > 0;
      if (W.clase === 'entrega') { L.pasado -= dt; for (const x of S) { const f = x.tipo === 'muro' && x.coche === yo || x.tipo === 'choque' && (x.a === yo || x.b === yo) ? x.fuerza : x.tipo === 'aterriza' && x.coche === yo ? x.fuerza * .6 : 0; if (f > 2.5 && L.pasado <= 0) { L.pasado = .5; L.carga = Math.max(0, L.carga - ac(f * .022, .06, .4)); } } if (L.carga <= 0 || roto) return acabar(false, 'La carga ha quedado para tirarla'); }
      if (W.clase === 'fuga') { if (!L.dos && L.t > 14 && W.detras[1]) { L.dos = true; detras(W.detras[1]); } for (const x of S) if (x.tipo === 'roto' && x.coche !== yo && L.coches.includes(x.coche)) { L.paga += W.paga * .2; J0.avisar('¡Uno menos!', 'bien', 1600); } if (roto) return acabar(false, 'Te han quitado el paquete'); }
      if (W.clase === 'caza') {
        const c = L.presa, d = dist(c); L.pasado -= dt; for (const x of S) { if (x.tipo === 'roto' && x.coche === c) L.toques = TOQUES; if (x.tipo === 'choque' && (x.a === yo && x.b === c || x.b === yo && x.a === c) && x.fuerza > 1.8 && L.pasado <= 0) { L.pasado = .7; L.toques++; if (L.toques < TOQUES) J0.avisar(`${L.toques} de ${TOQUES}`, 'bien', 900); } }
        if (L.toques >= TOQUES) return acabar(true, 'Coche parado.'); L.lejos = d > 260 ? (L.lejos || 0) + dt : 0; if (roto || L.lejos > 6 || L.t > L.plazo || hipo(c.x - L.a.x, c.z - L.a.z) < 20) return acabar(false, 'Se ha escapado'); return;
      }
      if (L.t > L.plazo) return acabar(false, 'Llegas tarde'); if (dist(L.a) < 16) { if (W.clase === 'entrega') { L.paga = W.paga * (.5 + .5 * L.carga) * (L.t < L.plazo * .72 ? 1.15 : 1); return acabar(true, L.carga > .99 ? 'Entrega perfecta.' : `Entregado al ${Math.round(L.carga * 100)} %.`); } return acabar(true, 'Paquete a salvo.'); }
    },
    letrero() {
      if (!T) return null; const L = T, W = L.W; if (L.fase === 'va') return dist(L.de) < 260 ? { titulo: W.nombre, txt: W.clase === 'caza' ? 'Está ahí delante. Acércate' : 'Pasa a recogerlo', f: null } : null; const q = Math.max(0, Math.ceil(L.plazo - L.t));
      if (W.clase === 'entrega') return { titulo: `Entrega: ${q} s`, txt: L.carga > .99 || L.t < 6 ? donde(L) : `Carga al ${Math.round(L.carga * 100)} %`, f: 1 - L.t / L.plazo, mal: L.carga < .5 }; if (W.clase === 'fuga') return { titulo: `Fuga: ${q} s`, txt: donde(L), f: 1 - L.t / L.plazo, mal: true }; return { titulo: `Embístelo: ${L.toques} de ${TOQUES}`, txt: 'Antes de que llegue a su destino', f: 1 - L.toques / TOQUES };
    },
  };
}

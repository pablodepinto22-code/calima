// Lo que se puede hacer en cada sitio de la calle: apartados y opciones para el mostrador. Aquí no se dibuja nada.
import { abierto } from './camino.js';
import { AJUSTES, ajusteDe, ALMA, cuentaKits, ESCALONES, kitDe, LEGENDARIAS, montadas, montarKit, PIEZA, ajustar, SISTEMAS_COCHE, todasMontadas, TOTAL_PIEZAS } from './componentes.js';
import { CLASES_DESAFIO, serie } from './desafios.js';
import { fotoPieza } from './mostrador.js';
import { aliadosDe, bonusBanda, ROLES, socio } from './conquista.js';
import {
  COLORES_BANDA, costeMejoraMiembro, EMBLEMAS_BANDA, fundarBanda, INFO_PISOS,
  mejorarMiembro, moverPisoMiembro, NOMBRES_BANDA,
} from './banda.js';
import { FORMATOS } from './barco.js';
import { MODOS } from './carrera.js';
import { comprarCoche, comprarComponente, comprarPieza, INICIAL, mejorar, montaje, NIVELES, NO_SE_VENDE, nota, ponerLegendaria, tieneLegendaria, PRECIOS, precioMejora, precioPieza, RESTAURAR, restaurar } from './economia.js';
import { claseCoche, CLASES_COCHE, reloj, rotulo, techo } from './niveles.js';
import { COCHES } from './fisica.js';
import { ACABADOS, ALAS, ALTURAS, BAJOS, CAIDAS, CAPOS, COLORES, CON_ALA, ESCAPES, FAROS, limpiarPlaca, sinOxido, alAzar, deSerie, LLANTAS, LUNAS, MANDOS, NEONES, PINZAS, PLACA, SIN_TECHO, TALLAS, TECHOS, TINTES, TOPE, VINILOS } from './garaje.js';
import { miles } from './marcador.js';

export const VISTAS = { tres: { a: .62, h: 1.15, d: 6.6 }, lado: { a: 1.3, h: 1.0, d: 7.0 }, rueda: { a: .95, h: .75, d: 6 }, cola: { a: 2.45, h: 1.25, d: 6.4 }, capo: { a: .42, h: 2.0, d: 5.8 }, ala: { a: 2.6, h: 1.75, d: 6 }, bajo: { a: .95, h: .62, d: 6 }, placa: { a: 2.95, h: .95, d: 5.2 }, techo: { a: .9, h: 2.1, d: 6.2 }, escape: { a: 2.75, h: .75, d: 4.8 }, morro: { a: .25, h: 1.0, d: 5.8 } };
const LUZ = { no: 'Sin luz', fuego: 'Fuego', ascua: 'Ascua', sol: 'Sol', ambar: 'Ámbar', lima: 'Lima', menta: 'Menta', agua: 'Agua', cielo: 'Cielo', indigo: 'Índigo', violeta: 'Violeta', rosa: 'Rosa', luna: 'Luna' };
const turbo = m => (m.empuje ?? 1) / (m.gasto ?? 1);
const CIFRAS = { '0 a 100': m => (4.1 - reloj(m).cien) / 2.2, Punta: m => (m.punta - 58) / 48, Agarre: m => (m.agarre - 14.4) / 6.8, Giro: m => (m.giro - 1.3) / 1.05, Frenos: m => (m.frenada - 13) / 8.8, Turbo: m => (turbo(m) - .8) / 1.1, Derrape: m => (m.derrape - .7) / .8, Potencia: m => (m.potencia - 150) / 380 };
const DATO = { '0 a 100': m => `${reloj(m).cien.toFixed(1).replace('.', ',')} s`, Punta: m => `${reloj(m).punta} km/h`, Agarre: m => m.agarre.toFixed(1).replace('.', ','), Giro: m => (m.giro * 10).toFixed(1).replace('.', ','), Frenos: m => m.frenada.toFixed(1).replace('.', ','), Turbo: m => `${Math.round(turbo(m) * 100)} %`, Derrape: m => `${Math.round(m.derrape * 100)}`, Potencia: m => `${Math.round(m.potencia * 1.6)} CV` }, SIEMPRE = Object.keys(CIFRAS).slice(0, 5);
const mayus = k => k[0].toUpperCase() + k.slice(1), el = (et, clase, txt) => { const n = document.createElement(et); if (clase) n.className = clase; if (txt !== undefined) n.textContent = txt; return n; };
const num = t => parseFloat(t.replace(',', '.'));
/** Las barras del coche. Con dos coches, en verde lo que gana y en rojo lo que pierde. cuales: qué cifras se enseñan */
export function barras(M, Q = M, cuales = SIEMPRE) { const f = el('div', 'cifras'); f.style.setProperty('--n', cuales.length); for (const n of cuales) { const h = CIFRAS[n], l = el('div', 'cifra'), i = el('i'), v = m => Math.max(3, Math.min(100, h(m) * 100)), m0 = v(M), q = v(Q), a = el('u', q < m0 - .01 ? 'menos' : 'mas'), u = el('u'); a.style.width = Math.max(m0, q) + '%'; u.style.width = Math.min(m0, q) + '%'; i.append(a, u); const b = el('b', '', DATO[n](Q)), d = +(num(DATO[n](Q)) - num(DATO[n](M))).toFixed(1); if (d) b.append(el('s', (n === '0 a 100' ? -d : d) > 0 ? 'mas' : 'menos', `${d > 0 ? '+' : '−'}${`${Math.abs(d)}`.replace('.', ',')}`)); l.append(el('span', '', n), i, b); f.append(l); } return f; }
/** La foto de una pieza y, al lado, solo lo que cambia en el coche */
function ficha(id, M, Q) { const f = el('div', 'ficha-pieza'), L = Object.keys(CIFRAS).filter(n => DATO[n](M) !== DATO[n](Q)).slice(0, 5); f.append(fotoPieza(id), barras(M, Q, L.length ? L : SIEMPRE.slice(0, 4))); return f; }

export function crearTiendas(J) {
  const { op, bolsa, e } = J, tengo = n => bolsa.dinero >= n, viejo = () => J.id() === INICIAL && !bolsa.restaurado;
  const conDesc = p => { if (p === null || p === 0) return p; const d = bonusBanda(e).descuentoTaller; return d > 0 ? Math.max(50, Math.round(p * (1 - d) / 10) * 10) : p; };
  const falta = n => tengo(n) ? '' : `Te faltan ${miles(n - bolsa.dinero)}.`;
  const limpiar = () => { const E = J.estilo(); if (!restaurar(bolsa)) return false; J.quedar(sinOxido(J.id(), E)); };
  const lijar = () => ({ nombre: 'Chapa', opciones: [{ id: 'lijar', nombre: 'Quitar el óxido', precio: miles(RESTAURAR), no: !tengo(RESTAURAR), verbo: 'Pagar', nota: falta(RESTAURAR) || 'Fuera el óxido. Después podrás pintarlo del color que quieras.' }], alMirar: () => J.mirar(VISTAS.tres), alAceptar: limpiar });
  function pieza(nombre, clave, datos, vista, { color = false, titulo } = {}) {
    const E = J.estilo(), id = J.id(); return {
      nombre, actual: E[clave], opciones: Object.entries(datos).filter(([k]) => !(clave === 'ala' && k === 'sin' && !CON_ALA.includes(id))).map(([k, d]) => { const p = precioPieza(bolsa, id, clave, k), pu = E[clave] === k; return { id: k, nombre: d?.nombre || (datos === NEONES ? LUZ[k] : mayus(k)), ...(color ? { color: typeof d === 'string' || d === null ? d : d.base || d.color } : {}), precio: pu ? 'Puesto' : p ? miles(p) : 'Gratis', no: !pu && p > 0 && !tengo(p), hecho: pu, verbo: p ? 'Comprar' : 'Poner', nota: p && !pu ? falta(p) || titulo : titulo }; }),
      alMirar: o => { J.mirar(VISTAS[vista], clave === 'neon'); J.probar({ ...J.estilo(), [clave]: o.id }); }, alDejar: () => J.probar(J.estilo()),
      alAceptar: o => { if (!comprarPieza(bolsa, J.id(), clave, o.id)) return false; J.quedar({ ...J.estilo(), [clave]: o.id }); },
    };
  }
  const mando = k => { const D = MANDOS[k], v = J.estilo().puesta?.[k] || 0; return { nombre: D.nombre, actual: String(v), opciones: Array.from({ length: TOPE * 2 + 1 }, (_, i) => i - TOPE).map(n => ({ id: String(n), nombre: n ? `${n < 0 ? D.menos : D.mas}${Math.abs(n) > 1 ? ' aún' : ''}` : 'Equilibrado', hecho: n === v, precio: n === v ? 'Puesto' : 'Gratis' })), nota: `De «${D.menos.toLowerCase()}» a «${D.mas.toLowerCase()}».`, alMirar: () => J.mirar(VISTAS.rueda), alAceptar: o => { const E = J.estilo(); J.quedar({ ...E, puesta: { ...E.puesta, [k]: +o.id } }); } }; };
  const eleccion = (nombre, clave, datos, nota) => ({ nombre, nota, actual: String(op[clave]), opciones: Object.entries(datos).map(([k, d]) => ({ id: k, nombre: d.nombre || mayus(k), hecho: String(op[clave]) === k, precio: String(op[clave]) === k ? 'Puesto' : '', nota: d.texto || nota })), alAceptar: o => { op[clave] = o.id; J.aplicar(clave); J.guardar(); } });

  const mios = () => { const nuevo = J.estrena?.(); return {
    nombre: 'Mis coches', actual: nuevo || e.coche, opciones: bolsa.coches.map(k => { const M = mejorar(COCHES[k], montaje(bolsa, k)), va = k === e.coche, c = CLASES_COCHE[claseCoche(k)]; return { id: k, nombre: COCHES[k].nombre, clase: c, precio: va ? 'Lo llevas' : k === nuevo ? 'Nuevo' : 'Es tuyo', hecho: va, verbo: va ? 'Seguir con él' : 'Llevármelo', nota: `${COCHES[k].tipo}. Nivel ${rotulo(nota(M))}. Cada coche guarda sus propias piezas.`, get extra() { return barras(mejorar(COCHES[e.coche], montaje(bolsa, e.coche)), M); } }; }),
    alMirar: o => { J.mirar(VISTAS.tres); J.traer(o.id); }, alDejar: () => J.traer(e.coche), alAceptar: o => { const otro = o.id !== e.coche; J.cambiar(o.id); if (otro) J.cambiado?.(o.id); },
  }; };
  const MANOS = {
    pintura: { nombre: 'Pintura', nota: 'Color, acabado y vinilos.', vista: 'tres', hacer: () => viejo() ? [lijar()] : [pieza('Color', 'color', COLORES, 'tres', { color: true }), pieza('Acabado', 'acabado', ACABADOS, 'tres'), pieza('Dibujo', 'vinilo', VINILOS, 'lado', { titulo: 'Un vinilo comprado sirve para todos tus coches.' }), ...(J.estilo().vinilo === 'liso' ? [] : [pieza('Tono 1', 'va', COLORES, 'lado', { color: true }), pieza('Tono 2', 'vb', COLORES, 'lado', { color: true })])] },
    ruedas: { nombre: 'Ruedas', nota: 'Llantas, color, tamaño, pinzas, altura y caída.', vista: 'rueda', hacer: () => [pieza('Llanta', 'llanta', LLANTAS, 'rueda', { titulo: 'Una llanta comprada sirve para todos tus coches.' }), pieza('Color', 'tinte', TINTES, 'rueda', { color: true }), pieza('Tamaño', 'talla', TALLAS, 'rueda'), pieza('Pinza', 'pinza', PINZAS, 'rueda', { color: true }), pieza('Altura', 'altura', ALTURAS, 'rueda'), pieza('Caída', 'caida', CAIDAS, 'rueda')] },
    piezas: { nombre: 'Carrocería', nota: 'Alerón, capó, bajos, techo, escape y matrícula.', vista: 'ala', hacer: () => [pieza('Alerón', 'ala', ALAS, 'ala'), pieza('Capó', 'capo', CAPOS, 'capo'), pieza('Bajos', 'bajos', BAJOS, 'bajo'), ...(SIN_TECHO.includes(J.id()) ? [] : [pieza('Techo', 'techo', TECHOS, 'techo')]), pieza('Escape', 'escape', ESCAPES, 'escape'), {
      nombre: 'Matrícula', opciones: [{ id: 'placa', nombre: J.estilo().placa || 'De serie', verbo: 'Grabar', nota: `Escribe hasta ${PLACA} letras o números y acepta.` }], alMirar: () => J.mirar(VISTAS.placa), alAceptar: () => { J.quedar({ ...J.estilo(), placa: limpiarPlaca(placa.value) }); },
      get extra() { if (document.activeElement !== placa) placa.value = J.estilo().placa || ''; return placa; },
    }] },
    luces: { nombre: 'Luces', nota: 'Luz del suelo, faros y lunas.', vista: 'cola', hacer: () => [pieza('Luz del suelo', 'neon', NEONES, 'cola', { color: true }), pieza('Faros', 'faros', FAROS, 'morro', { color: true }), pieza('Lunas', 'lunas', LUNAS, 'lado')] },
    puesta: { nombre: 'Puesta a punto', nota: 'Gratis: lo que ganas por un lado lo pierdes por otro.', vista: 'rueda', hacer: () => Object.keys(MANDOS).map(mando) },
  };
  let dentro = null, ultima = null;
  const elegir = () => ({ nombre: 'Personalizar', primero: !!MANOS[ultima], actual: ultima, opciones: [...(viejo() ? [{ id: 'lijar', nombre: 'Quitar el óxido', precio: miles(RESTAURAR), no: !tengo(RESTAURAR), verbo: 'Pagar', nota: falta(RESTAURAR) || 'Deja la chapa lista para pintarla del color que quieras.' }] : []), ...Object.entries(MANOS).filter(([k]) => k !== 'pintura' || !viejo()).map(([k, D]) => ({ id: k, nombre: D.nombre, verbo: 'Abrir', nota: D.nota })), { id: 'azar', nombre: 'Sorpréndeme', verbo: 'Mezclar', nota: 'Otra combinación con lo que ya es tuyo o no cuesta nada.' }, { id: 'serie', nombre: 'De serie', verbo: 'Dejarlo así', nota: 'Como salió de fábrica. Lo comprado sigue siendo tuyo.' }],
    alMirar: o => J.mirar(VISTAS[MANOS[o.id]?.vista || 'tres']), alAceptar: o => {
      if (o.id === 'lijar') return limpiar(); if (o.id === 'serie') return void J.quedar({ ...deSerie(J.id()), placa: J.estilo().placa, puesta: J.estilo().puesta });
      if (o.id === 'azar') { const A = J.estilo(), N = alAzar(J.id(), A); for (const k in N) if (typeof N[k] === 'string' && k !== 'placa' && precioPieza(bolsa, J.id(), k, N[k])) N[k] = A[k]; return void J.quedar(N); } dentro = ultima = o.id; } });
  const volver = () => { const sis = dentro?.startsWith('pieza:') && PIEZA[dentro.slice(6)].sistema; return { nombre: '‹ Volver', opciones: [{ id: 'volver', nombre: sis ? `Volver a ${SISTEMAS_COCHE[sis].nombre}` : 'Volver al taller', verbo: 'Volver', nota: sis ? 'El resto de piezas de este sistema.' : 'Mejoras y el resto de partes del coche.' }], alMirar: () => J.mirar(VISTAS.tres), alAceptar: () => { ultima = sis ? dentro.slice(6) : dentro; dentro = sis ? 'sis:' + sis : null; } }; };
  // --- Las piezas, una a una ---
  const con = q => mejorar(COCHES[J.id()], { ...q, leg: montaje(bolsa, J.id())?.leg });
  const MIRA = { motor: 'capo', turbo: 'capo', frenos: 'rueda', gomas: 'rueda', direccion: 'morro' };
  const aplicado = () => { J.guardar(); J.montado?.(); };
  function sistema(s) {
    const id = J.id(), S = SISTEMAS_COCHE[s], q = bolsa.mejoras[id] || {}, van = montadas(q, s), M = con(q), p0 = precioMejora(bolsa, id, s), p = conDesc(p0), kits = abierto(e, 'kits');
    return { nombre: S.nombre, primero: true, actual: PIEZA[ultima] ? ultima : S.piezas.find(x => !van.includes(x.id))?.id,
      opciones: S.piezas.map(x => {
        const ya = van.includes(x.id), a = ajusteDe(q, x.id), Q = ya ? M : con({ ...q, orden: { ...q.orden, [s]: [...van, x.id] }, [s]: van.length + 1 });
        return { id: x.id, nombre: x.nombre, hecho: ya, precio: ya ? a === 'calle' ? 'Montada' : AJUSTES[a].nombre : miles(p), no: ya ? !kits : !tengo(p), verbo: ya ? 'Ajustar' : 'Montar', nota: ya ? `${x.texto} ${kits ? 'Ya la llevas: ábrela para ajustarla.' : 'Ya la llevas.'}` : `${x.texto} ${falta(p)}`, get extra() { return ficha(x.id, M, Q); } };
      }),
      alMirar: () => J.mirar(VISTAS[MIRA[s]]),
      alAceptar: o => { if (van.includes(o.id)) { dentro = 'pieza:' + o.id; ultima = o.id; return; } if (!comprarComponente(bolsa, id, o.id, p)) return false; aplicado(); },
    };
  }
  /** Cómo va ajustada una pieza que ya llevas. Gratis, y se cambia cuando se quiera */
  function puestaDe(pieza) {
    const q = bolsa.mejoras[J.id()] || {}, M = con(q), va = ajusteDe(q, pieza);
    return { nombre: PIEZA[pieza].nombre, primero: true, actual: va, opciones: Object.entries(AJUSTES).map(([k, A]) => ({ id: k, nombre: A.corto, color: A.color, hecho: k === va, precio: k === va ? 'Puesto' : 'Gratis', verbo: 'Ajustar', nota: A.texto, get extra() { return ficha(pieza, M, con(ajustar({ ...q }, pieza, k))); } })), alMirar: () => J.mirar(VISTAS[MIRA[PIEZA[pieza].sistema]]), alAceptar: o => { ajustar(bolsa.mejoras[J.id()], pieza, o.id); aplicado(); } };
  }
  /** Todas las piezas al mismo ajuste, de un toque */
  function kits() {
    const q = bolsa.mejoras[J.id()] || {}, n = todasMontadas(q).length, M = con(q), C = cuentaKits(q), K = kitDe(q), [pocas] = ESCALONES[0];
    return { nombre: 'Kits', actual: K?.id || 'calle', opciones: Object.entries(AJUSTES).map(([k, A]) => { const todo = n > 0 && C[k] === n, sig = ESCALONES.find(([p]) => p > C[k]); return { id: k, nombre: A.nombre, color: A.color, hecho: todo, no: !n, precio: todo ? 'Puesto' : 'Gratis', verbo: 'Montar', nota: !n ? 'Monta antes alguna pieza en «Mejoras».' : `${A.texto} ${k === 'calle' ? '' : n < pocas ? `Con ${pocas} piezas montadas da un extra: llevas ${n}.` : C[k] === TOTAL_PIEZAS ? 'Kit completo: da todo su extra.' : sig ? `Llevas ${C[k]} así. Con ${sig[0]}, más extra.` : ''}`, get extra() { return barras(M, con(montarKit({ ...q }, k)), SIEMPRE); } }; }), alMirar: () => J.mirar(VISTAS.tres), alAceptar: o => { if (!n) return false; montarKit(bolsa.mejoras[J.id()], o.id); aplicado(); } };
  }
  const comoGana = L => L.de === 'maestra' ? 'La tiene alguien de la isla: sale en una misión secundaria.' : (k => `La da la serie ${CLASES_DESAFIO[L.de].nombre}: dos estrellas en todos. Llevas ${k.van} de ${k.de}.`)(serie(e, L.de));
  /** Las legendarias: una por sistema, en todos tus coches */
  function legendarias() {
    const B = bolsa.leg, M = con(bolsa.mejoras[J.id()] || {}), q = bolsa.mejoras[J.id()], con2 = puestas => mejorar(COCHES[J.id()], { ...q, leg: [...Object.values(puestas), ...(tieneLegendaria(bolsa, ALMA.id) ? [ALMA.id] : [])] });
    return { nombre: 'Legendarias', actual: B.mias[0], opciones: [...Object.entries(LEGENDARIAS).sort((a, b) => B.mias.includes(b[0]) - B.mias.includes(a[0])).map(([k, L]) => { const mia = B.mias.includes(k), va = B.puestas[L.sistema] === k, otra = B.puestas[L.sistema]; return { id: k, nombre: L.nombre, hecho: va, no: !mia, precio: va ? 'Puesta' : mia ? 'Es tuya' : 'Sin conseguir', verbo: va ? 'Quitar' : 'Poner', nota: `${SISTEMAS_COCHE[L.sistema].nombre}. ${L.texto} ${mia ? otra && !va ? `Ocupa el sitio de ${LEGENDARIAS[otra].nombre}.` : 'Vale para todos tus coches.' : comoGana(L)}`, get extra() { const sin = { ...B.puestas }; if (va) delete sin[L.sistema]; return ficha(k, con2(sin), con2({ ...sin, [L.sistema]: k })); } }; }),
      { id: ALMA.id, nombre: ALMA.nombre, no: true, hecho: tieneLegendaria(bolsa, ALMA.id), precio: tieneLegendaria(bolsa, ALMA.id) ? 'Siempre puesta' : 'Sin conseguir', nota: `Invencible. ${ALMA.texto} ${tieneLegendaria(bolsa, ALMA.id) ? '' : 'La dan todas las series de desafíos.'}`, get extra() { return ficha(ALMA.id, M, mejorar(COCHES[J.id()], { ...q, leg: [...Object.values(B.puestas), ALMA.id] })); } }],
    alMirar: () => J.mirar(VISTAS.tres), alAceptar: o => { if (!ponerLegendaria(bolsa, o.id)) return false; aplicado(); } };
  }

  const T = {
    abrir(k) { dentro = ultima = null; return T[k]; },
    taller() {
      if (dentro?.startsWith('sis:')) return [sistema(dentro.slice(4)), volver()]; if (dentro?.startsWith('pieza:')) return [puestaDe(dentro.slice(6)), volver()];
      if (dentro) return [...MANOS[dentro].hacer(), volver()];
      const desc = Math.round(bonusBanda(e).descuentoTaller * 100), q = bolsa.mejoras[J.id()] || {};
      return [{
        nombre: desc ? `Mejoras (−${desc} %)` : 'Mejoras', primero: !MANOS[ultima], actual: ultima,
        opciones: Object.entries(SISTEMAS_COCHE).map(([s, S]) => {
          const van = montadas(q, s), sig = S.piezas.find(p => !van.includes(p.id)), p = sig && conDesc(precioMejora(bolsa, J.id(), s));
          return { id: 'sis:' + s, nombre: S.nombre, precio: sig ? `${van.length} de ${NIVELES}` : 'Completo', verbo: 'Abrir', nota: `${S.texto}. ${sig ? `La siguiente pieza cuesta ${miles(p)}. ${falta(p)}` : 'Lleva todas sus piezas.'}`, get extra() { return ficha((sig || S.piezas[0]).id, con(q), sig ? con({ ...q, orden: { ...q.orden, [s]: [...van, sig.id] }, [s]: van.length + 1 }) : con(q)); } };
        }),
        alMirar: () => J.mirar(VISTAS.tres), alAceptar: o => { dentro = ultima = o.id; },
      }, ...(abierto(e, 'kits') ? [kits()] : []), ...(abierto(e, 'desafios') ? [legendarias()] : []), ...(bolsa.coches.length > 1 ? [mios()] : []), elegir()];
    },
    pintura: () => MANOS.pintura.hacer(), ruedas: () => MANOS.ruedas.hacer(), luces: () => MANOS.luces.hacer(), piezas: () => MANOS.piezas.hacer(),
    coches: () => [{
      nombre: 'Coches', actual: J.id(), opciones: Object.keys(PRECIOS).filter(k => !NO_SE_VENDE.includes(k) || bolsa.coches.includes(k)).map(k => {
        const mio = bolsa.coches.includes(k), p0 = PRECIOS[k], p = conDesc(p0), C = COCHES[k], M = mejorar(C, montaje(bolsa, k));
        return { id: k, nombre: C.nombre, clase: CLASES_COCHE[claseCoche(k)], precio: k === e.coche ? 'Lo llevas' : mio ? 'Es tuyo' : miles(p), no: !mio && !tengo(p), hecho: k === e.coche, verbo: mio ? 'Llevármelo' : 'Comprar', nota: `${C.tipo}. Nivel ${rotulo(nota(M))}, hasta ${rotulo(techo(k))} con todas las piezas. ${mio ? `Rodaje limpio · ${bolsa.rodaje?.[k] || 0} de 3` : falta(p)}`, get extra() { return barras(mejorar(COCHES[e.coche], montaje(bolsa, e.coche)), M); } };
      }),
      alMirar: o => { J.mirar(VISTAS.tres); J.traer(o.id); }, alDejar: () => J.traer(e.coche),
      alAceptar: o => {
        if (!bolsa.coches.includes(o.id)) {
          const p0 = PRECIOS[o.id], p = conDesc(p0);
          if (bolsa.dinero < p) return false;
          if (!comprarCoche(bolsa, o.id)) { bolsa.dinero -= p; bolsa.coches.push(o.id); }
          else if (p0 > p) bolsa.dinero += (p0 - p);
        }
        J.cambiar(o.id);
      },
    }],
    equipo: () => {
      const b = e.banda, apartados = [{
        nombre: 'Compañero en pista',
        actual: e.aliado,
        opciones: aliadosDe(e).map(k => {
          const A = socio(k, e), R = ROLES[A.rol];
          return { id: k, nombre: A.nombre, precio: k === e.aliado ? 'Corre contigo' : A.miembro ? `R${A.piso} · Nv.${A.nivel}` : '', hecho: k === e.aliado, verbo: 'Que venga', nota: `${A.apodo ? `${A.apodo}. ` : ''}${R.nombre}. ${R.texto}.`, dibujo: J.cara(k) };
        }),
        alAceptar: o => { e.aliado = o.id; if (e.banda) e.banda.activo = o.id; J.guardar(); },
      }];
      if (b?.miembros?.length) {
        apartados.push({
          nombre: 'Escalafón (cambiar rango)',
          opciones: b.miembros.map(m => {
            const A = socio(m.id, e), sig = m.piso === 3 ? 1 : m.piso + 1;
            return {
              id: m.id,
              nombre: `${A.nombre} (${INFO_PISOS[m.piso].corto})`,
              precio: `Mover a R${sig}`,
              verbo: 'Cambiar rango',
              nota: `${INFO_PISOS[m.piso].bono} Pulsa para pasarlo al ${INFO_PISOS[sig].corto}.`,
              dibujo: J.cara(m.id),
            };
          }),
          alAceptar: o => { const m = b.miembros.find(q => q.id === o.id); if (m) { moverPisoMiembro(e, m.id, m.piso === 3 ? 1 : m.piso + 1); J.guardar(); } },
        }, {
          nombre: b.vales ? `Mejorar banda (${b.vales} gratis)` : 'Mejorar banda',
          opciones: b.miembros.map(m => {
            const A = socio(m.id, e), p = costeMejoraMiembro(m.nivel);
            return {
              id: m.id,
              nombre: `${A.nombre} (R${m.piso} · Nv. ${m.nivel})`,
              precio: p === null ? 'Al máximo' : b.vales ? 'Gratis (vale)' : miles(p),
              no: p === null || (!b.vales && !tengo(p)),
              verbo: 'Entrenar',
              nota: p === null ? 'Su coche y su trazada están al máximo.' : `Sube su trazada y su coche para las carreras. ${falta(p)}`,
              dibujo: J.cara(m.id),
            };
          }),
          alAceptar: o => { const r = mejorarMiembro(e, o.id, bolsa); if (!r.ok) return false; J.guardar(); },
        });
      }
      apartados.push({
        nombre: 'Nombre de banda',
        actual: b?.nombre,
        opciones: NOMBRES_BANDA.map(nom => ({ id: nom, nombre: nom, hecho: b?.fundada && b?.nombre === nom, precio: b?.fundada && b?.nombre === nom ? 'Actual' : '', verbo: 'Elegir', nota: 'Nombre oficial de tu banda en el Ranking y la Temporada.' })),
        alAceptar: o => { fundarBanda(e, { nombre: o.id }); J.guardar(); },
      }, {
        nombre: 'Color de banda',
        actual: b?.color,
        opciones: COLORES_BANDA.map(c => ({ id: c.id, nombre: c.nombre, color: c.hex, hecho: b?.color === c.id, precio: b?.color === c.id ? 'Puesto' : '', verbo: 'Elegir', nota: 'Color de tus coches de banda.' })),
        alAceptar: o => { fundarBanda(e, { color: o.id }); J.guardar(); },
      }, {
        nombre: 'Emblema',
        actual: b?.emblema,
        opciones: EMBLEMAS_BANDA.map(em => ({ id: em.id, nombre: em.nombre, hecho: b?.emblema === em.id, precio: b?.emblema === em.id ? 'Puesto' : '', verbo: 'Elegir', nota: 'Símbolo de tu propia banda en Calima.' })),
        alAceptar: o => { fundarBanda(e, { emblema: o.id }); J.guardar(); },
      });
      return apartados;
    },
    ferri: () => { const grupo = (nombre, cual) => { const L = J.circuitos().filter(cual); return { nombre, actual: op.circuito, opciones: L.map(q => ({ id: q.id, nombre: q.nombre, dibujo: J.dibujo(q.id), verbo: 'Zarpar', nota: `${MODOS[op.modo].nombre}. ${q.texto}` })), alMirar: o => { op.circuito = o.id; }, alAceptar: () => { J.zarpar(); return 'fuera'; } }; }; const B = Object.entries(FORMATOS).filter(([id]) => J.barco?.hay(id)); return [...(B.length ? [{ nombre: 'El primer barco', opciones: B.map(([id, F]) => ({ id, nombre: F.nombre, verbo: 'Salir a las 6:06', nota: `${F.nota} Ni paga ni cuenta para el Ranking.` })), alAceptar: o => { J.fuera(() => J.barco.sale(o.id)); return 'fuera'; } }] : []), grupo('Otras costas', q => q.donde === 'fuera'), grupo('Ciudad', q => q.donde === 'ciudad'), grupo('Isla', q => q.donde === 'isla'), eleccion('Tipo de prueba', 'modo', MODOS), eleccion('Hora', 'hora', J.horas)]; },
    emisora: () => [...J.ajustes(eleccion), ...J.escenas()],
  };
  const placa = el('input', 'placa'); Object.assign(placa, { type: 'text', maxLength: PLACA, autocomplete: 'off', spellcheck: false, enterKeyHint: 'done' }); placa.setAttribute('aria-label', 'Matrícula'); placa.addEventListener('input', () => { const v = limpiarPlaca(placa.value); if (v !== placa.value) placa.value = v; J.probar({ ...J.estilo(), placa: v }); }); placa.addEventListener('keydown', q => { q.stopPropagation(); if (q.key === 'Enter') { J.quedar({ ...J.estilo(), placa: limpiarPlaca(placa.value) }); placa.blur(); } });
  return T;
}

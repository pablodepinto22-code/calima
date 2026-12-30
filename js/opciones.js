// Lo que se puede hacer en cada sitio de la calle: apartados y opciones para el mostrador. Aquí no se dibuja nada: se dice qué hay, qué cuesta y qué pasa al aceptarlo.
import { aliadosDe, ROLES, socio } from './conquista.js';
import { FORMATOS } from './barco.js';
import { MODOS } from './carrera.js';
import { comprarCoche, comprarMejora, comprarPieza, INICIAL, MEJORAS, mejorar, nivel, NIVELES, NO_SE_VENDE, nota, PRECIOS, precioMejora, precioPieza, RESTAURAR, restaurar } from './economia.js';
import { reloj, rotulo, techo } from './niveles.js';
import { COCHES } from './fisica.js';
import { ACABADOS, ALAS, ALTURAS, BAJOS, CAIDAS, CAPOS, COLORES, CON_ALA, ESCAPES, FAROS, limpiarPlaca, sinOxido, alAzar, deSerie, LLANTAS, LUNAS, MANDOS, NEONES, PINZAS, PLACA, SIN_TECHO, TALLAS, TECHOS, TINTES, TOPE, VINILOS } from './garaje.js';
import { miles } from './marcador.js';

// Desde dónde se mira el coche en cada apartado. a: ángulo desde el morro; h: altura; d: distancia
export const VISTAS = { tres: { a: .62, h: 1.15, d: 6.6 }, lado: { a: 1.3, h: 1.0, d: 7.0 }, rueda: { a: .95, h: .75, d: 6 }, cola: { a: 2.45, h: 1.25, d: 6.4 }, capo: { a: .42, h: 2.0, d: 5.8 }, ala: { a: 2.6, h: 1.75, d: 6 }, bajo: { a: .95, h: .62, d: 6 }, placa: { a: 2.95, h: .95, d: 5.2 }, techo: { a: .9, h: 2.1, d: 6.2 }, escape: { a: 2.75, h: .75, d: 4.8 }, morro: { a: .25, h: 1.0, d: 5.8 } };
const LUZ = { no: 'Sin luz', fuego: 'Fuego', ascua: 'Ascua', sol: 'Sol', ambar: 'Ámbar', lima: 'Lima', menta: 'Menta', agua: 'Agua', cielo: 'Cielo', indigo: 'Índigo', violeta: 'Violeta', rosa: 'Rosa', luna: 'Luna' };
// Cada barra con su cifra de verdad: es la misma cuenta con la que corre el coche, el tuyo y el de los rivales
const CIFRAS = { '0 a 100': m => (4.1 - reloj(m).cien) / 2.2, Punta: m => (m.punta - 58) / 48, Agarre: m => (m.agarre - 14.4) / 6.8, Giro: m => (m.giro - 1.3) / 1.05, Frenos: m => (m.frenada - 13) / 8.8 };
const DATO = { '0 a 100': m => `${reloj(m).cien.toFixed(1).replace('.', ',')} s`, Punta: m => `${reloj(m).punta} km/h`, Agarre: m => m.agarre.toFixed(1).replace('.', ','), Giro: m => (m.giro * 10).toFixed(1).replace('.', ','), Frenos: m => m.frenada.toFixed(1).replace('.', ',') };
const mayus = k => k[0].toUpperCase() + k.slice(1), el = (et, clase, txt) => { const n = document.createElement(et); if (clase) n.className = clase; if (txt !== undefined) n.textContent = txt; return n; };
/** Las cinco cifras del coche en barras. En claro, lo que se ganaría */
export function barras(M, Q = M) { const f = el('div', 'cifras'); for (const [n, h] of Object.entries(CIFRAS)) { const l = el('div', 'cifra'), i = el('i'), a = el('u', 'mas'), u = el('u'), pc = v => Math.max(3, Math.min(100, h(v) * 100)) + '%'; a.style.width = pc(Q); u.style.width = pc(M); i.append(a, u); l.append(el('span', '', n), i, el('b', '', DATO[n](Q))); f.append(l); } return f; }

/**
 * J: lo que la tienda necesita de la partida.
 * op, bolsa, e (la conquista), id() coche actual, estilo(), probar(estilo) lo enseña sin quedárselo, quedar(estilo), mirar(vista, luces), traer(id) pone otro coche en el foso, cambiar(id) se queda con él, guardar(), aplicar(clave), dibujo(circuito)
 */
export function crearTiendas(J) {
  const { op, bolsa, e } = J, tengo = n => bolsa.dinero >= n, viejo = () => J.id() === INICIAL && !bolsa.restaurado;
  const falta = n => tengo(n) ? '' : `Te faltan ${miles(n - bolsa.dinero)}.`;
  const limpiar = () => { const E = J.estilo(); if (!restaurar(bolsa)) return false; J.quedar(sinOxido(J.id(), E)); };
  const lijar = () => ({ nombre: 'Chapa', opciones: [{ id: 'lijar', nombre: 'Quitar el óxido', precio: miles(RESTAURAR), no: !tengo(RESTAURAR), verbo: 'Pagar', nota: falta(RESTAURAR) || 'Fuera el óxido. Después podrás pintarlo del color que quieras.' }], alMirar: () => J.mirar(VISTAS.tres), alAceptar: limpiar });
  // Un apartado de aspecto: pasar de una a otra la enseña puesta; aceptar la compra y se queda
  function pieza(nombre, clave, datos, vista, { color = false, titulo } = {}) {
    const E = J.estilo(), id = J.id(); return {
      nombre, actual: E[clave], opciones: Object.entries(datos).filter(([k]) => !(clave === 'ala' && k === 'sin' && !CON_ALA.includes(id))).map(([k, d]) => { const p = precioPieza(bolsa, id, clave, k), pu = E[clave] === k; return { id: k, nombre: d?.nombre || (datos === NEONES ? LUZ[k] : mayus(k)), ...(color ? { color: typeof d === 'string' || d === null ? d : d.base || d.color } : {}), precio: pu ? 'Puesto' : p ? miles(p) : 'Gratis', no: !pu && p > 0 && !tengo(p), hecho: pu, verbo: p ? 'Comprar' : 'Poner', nota: p && !pu ? falta(p) || titulo : titulo }; }),
      alMirar: o => { J.mirar(VISTAS[vista], clave === 'neon'); J.probar({ ...J.estilo(), [clave]: o.id }); }, alDejar: () => J.probar(J.estilo()),
      alAceptar: o => { if (!comprarPieza(bolsa, J.id(), clave, o.id)) return false; J.quedar({ ...J.estilo(), [clave]: o.id }); },
    };
  }
  const mando = k => { const D = MANDOS[k], v = J.estilo().puesta?.[k] || 0; return { nombre: D.nombre, actual: String(v), opciones: Array.from({ length: TOPE * 2 + 1 }, (_, i) => i - TOPE).map(n => ({ id: String(n), nombre: n ? `${n < 0 ? D.menos : D.mas}${Math.abs(n) > 1 ? ' aún' : ''}` : 'Equilibrado', hecho: n === v, precio: n === v ? 'Puesto' : 'Gratis' })), nota: `De «${D.menos.toLowerCase()}» a «${D.mas.toLowerCase()}».`, alMirar: () => J.mirar(VISTAS.rueda), alAceptar: o => { const E = J.estilo(); J.quedar({ ...E, puesta: { ...E.puesta, [k]: +o.id } }); } }; };
  const eleccion = (nombre, clave, datos, nota) => ({ nombre, nota, actual: String(op[clave]), opciones: Object.entries(datos).map(([k, d]) => ({ id: k, nombre: d.nombre || mayus(k), hecho: String(op[clave]) === k, precio: String(op[clave]) === k ? 'Puesto' : '', nota: d.texto || nota })), alAceptar: o => { op[clave] = o.id; J.aplicar(clave); J.guardar(); } });

  // Los cuatro talleres de la calle hacen lo suyo; en el de Candelaria se puede hacer todo
  // Tus coches, para cambiar de uno a otro en cualquier taller. Con `J.estrena()` se está enseñando a hacerlo: sale ya elegido el que te acaban de dar
  const mios = () => { const nuevo = J.estrena?.(); return {
    nombre: 'Mis coches', actual: nuevo || e.coche, opciones: bolsa.coches.map(k => { const M = mejorar(COCHES[k], bolsa.mejoras[k]), va = k === e.coche; return { id: k, nombre: COCHES[k].nombre, precio: va ? 'Lo llevas' : k === nuevo ? 'Nuevo' : 'Es tuyo', hecho: va, verbo: va ? 'Seguir con él' : 'Llevármelo', nota: nuevo ? va ? 'Este es el que llevas. Pasa al otro con las flechas.' : `Nivel ${rotulo(nota(M))}. En claro, lo que cambia. Toca su nombre o mantén el acelerador para llevártelo.` : `${COCHES[k].tipo}. Nivel ${rotulo(nota(M))}. Cada coche guarda sus propias mejoras.`, get extra() { return barras(mejorar(COCHES[e.coche], bolsa.mejoras[e.coche]), M); } }; }),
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
  let dentro = null, ultima = null; // en qué parte del taller se está
  const elegir = () => ({ nombre: 'Personalizar', primero: true, actual: ultima, opciones: [...(viejo() ? [{ id: 'lijar', nombre: 'Quitar el óxido', precio: miles(RESTAURAR), no: !tengo(RESTAURAR), verbo: 'Pagar', nota: falta(RESTAURAR) || 'Deja la chapa lista para pintarla del color que quieras.' }] : []), ...Object.entries(MANOS).filter(([k]) => k !== 'pintura' || !viejo()).map(([k, D]) => ({ id: k, nombre: D.nombre, verbo: 'Abrir', nota: D.nota })), { id: 'azar', nombre: 'Sorpréndeme', verbo: 'Mezclar', nota: 'Otra combinación con lo que ya es tuyo o no cuesta nada.' }, { id: 'serie', nombre: 'De serie', verbo: 'Dejarlo así', nota: 'Como salió de fábrica. Lo comprado sigue siendo tuyo.' }],
    alMirar: o => J.mirar(VISTAS[MANOS[o.id]?.vista || 'tres']), alAceptar: o => {
      if (o.id === 'lijar') return limpiar(); if (o.id === 'serie') return void J.quedar({ ...deSerie(J.id()), placa: J.estilo().placa, puesta: J.estilo().puesta });
      if (o.id === 'azar') { const A = J.estilo(), N = alAzar(J.id(), A); for (const k in N) if (typeof N[k] === 'string' && k !== 'placa' && precioPieza(bolsa, J.id(), k, N[k])) N[k] = A[k]; return void J.quedar(N); } dentro = ultima = o.id; } });
  const volver = () => ({ nombre: '‹ Volver', opciones: [{ id: 'volver', nombre: 'Volver al taller', verbo: 'Volver', nota: 'Mejoras y el resto de partes del coche.' }], alMirar: () => J.mirar(VISTAS.tres), alAceptar: () => { dentro = null; } });

  const T = {
    /** Al entrar por la puerta se empieza por el principio */
    abrir(k) { dentro = ultima = null; return T[k]; },
    taller() {
      if (dentro) return [...MANOS[dentro].hacer(), volver()];
      const id = J.id(), q = bolsa.mejoras[id], M = mejorar(COCHES[id], q); return [{
        nombre: 'Mejoras', opciones: Object.entries(MEJORAS).map(([k, D]) => { const n = nivel(bolsa, id, k), p = precioMejora(bolsa, id, k); return { id: k, nombre: D.nombre, precio: p === null ? 'Al máximo' : miles(p), no: p === null || !tengo(p), verbo: 'Montar', nota: `${D.texto}. Pieza ${n} de ${NIVELES}. Tu coche es ${rotulo(nota(M))}${p === null ? '' : `, y pasaría a ${rotulo(nota(mejorar(COCHES[id], { ...q, [k]: n + 1 })))}`}. ${p === null ? '' : falta(p)}`, get extra() { return barras(M, p === null ? M : mejorar(COCHES[id], { ...q, [k]: n + 1 })); } }; }),
        alMirar: () => J.mirar(VISTAS.tres), alAceptar: o => comprarMejora(bolsa, id, o.id) ? void J.guardar() : false,
      }, ...(bolsa.coches.length > 1 ? [mios()] : []), elegir()];
    },
    pintura: () => MANOS.pintura.hacer(), ruedas: () => MANOS.ruedas.hacer(), luces: () => MANOS.luces.hacer(), piezas: () => MANOS.piezas.hacer(),
    coches: () => [{
      nombre: 'Coches', actual: J.id(), opciones: Object.keys(PRECIOS).filter(k => !NO_SE_VENDE.includes(k) || bolsa.coches.includes(k)).map(k => { const mio = bolsa.coches.includes(k), p = PRECIOS[k], C = COCHES[k], M = mejorar(C, bolsa.mejoras[k]); return { id: k, nombre: C.nombre, precio: k === e.coche ? 'Lo llevas' : mio ? 'Es tuyo' : miles(p), no: !mio && !tengo(p), hecho: k === e.coche, verbo: mio ? 'Llevármelo' : 'Comprar', nota: `${C.tipo}. Nivel ${rotulo(nota(M))}, hasta ${rotulo(techo(k))} con todas las mejoras. ${mio ? `Rodaje limpio · ${bolsa.rodaje?.[k] || 0} de 3` : falta(p)}`, get extra() { return barras(mejorar(COCHES[e.coche], bolsa.mejoras[e.coche]), M); } }; }),
      alMirar: o => { J.mirar(VISTAS.tres); J.traer(o.id); }, alDejar: () => J.traer(e.coche), alAceptar: o => { if (!bolsa.coches.includes(o.id) && !comprarCoche(bolsa, o.id)) return false; J.cambiar(o.id); },
    }],
    equipo: () => [{ nombre: 'Tu pareja de carrera', actual: e.aliado, opciones: aliadosDe(e).map(k => { const A = socio(k), R = ROLES[A.rol]; return { id: k, nombre: A.nombre, precio: k === e.aliado ? 'Corre contigo' : '', hecho: k === e.aliado, verbo: 'Que venga', nota: `${A.teniente ? `${A.apodo}. ` : ''}${R.nombre}. ${R.texto}.`, dibujo: J.cara(k) }; }), alAceptar: o => { e.aliado = o.id; J.guardar(); } }, ...(!J.barco || J.barco.mia.muestra || !J.vista('barco:mesa') ? [] : [{ nombre: 'El primer barco', opciones: [{ id: 'cual', nombre: J.barco.mia.opcion ? FORMATOS[J.barco.mia.opcion].nombre : 'Sin elegir', verbo: 'Elegir', nota: J.barco.mia.opcion ? FORMATOS[J.barco.mia.opcion].pide : 'Guaci tiene papel para las dos ideas.' }], alAceptar: () => { J.fuera(J.barco.prepara); return 'fuera'; } }])],
    ferri: () => { const grupo = (nombre, cual) => { const L = J.circuitos().filter(cual); return { nombre, actual: op.circuito, opciones: L.map(q => ({ id: q.id, nombre: q.nombre, dibujo: J.dibujo(q.id), verbo: 'Zarpar', nota: `${MODOS[op.modo].nombre}. ${q.texto}` })), alMirar: o => { op.circuito = o.id; }, alAceptar: () => { J.zarpar(); return 'fuera'; } }; }; const B = Object.entries(FORMATOS).filter(([id]) => J.barco?.hay(id)); return [...(B.length ? [{ nombre: 'El primer barco', opciones: B.map(([id, F]) => ({ id, nombre: F.nombre, verbo: 'Salir a las 6:06', nota: `${F.nota} Ni paga ni cuenta para la isla.` })), alAceptar: o => { J.fuera(() => J.barco.sale(o.id)); return 'fuera'; } }] : []), grupo('Otras costas', q => q.donde === 'fuera'), grupo('Ciudad', q => q.donde === 'ciudad'), grupo('Isla', q => q.donde === 'isla'), eleccion('Tipo de prueba', 'modo', MODOS), eleccion('Hora', 'hora', J.horas)]; },
    emisora: () => [...J.ajustes(eleccion), ...J.escenas()],
  };
  const placa = el('input', 'placa'); Object.assign(placa, { type: 'text', maxLength: PLACA, autocomplete: 'off', spellcheck: false, enterKeyHint: 'done' }); placa.setAttribute('aria-label', 'Matrícula'); placa.addEventListener('input', () => { const v = limpiarPlaca(placa.value); if (v !== placa.value) placa.value = v; J.probar({ ...J.estilo(), placa: v }); }); placa.addEventListener('keydown', q => { q.stopPropagation(); if (q.key === 'Enter') { J.quedar({ ...J.estilo(), placa: limpiarPlaca(placa.value) }); placa.blur(); } });
  return T;
}

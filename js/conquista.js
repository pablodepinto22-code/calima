// La partida: lo que se guarda, cada carrera que se puede correr y lo que pasa al acabarla. La temporada y las copas están en liga.js; quién es quién, en ranking.js;
// por dónde se empieza y las secundarias, en camino.js. Solo reglas.
import { abiertas, abierto, ALISIO, avanzar, empezando, nuevoCamino, pasoDe, pasoDeId, PASOS, piezasDe, revisarCamino, secundaria, secundariaDe } from './camino.js';
import { campeon, carreraDe, COPAS, correrCopa, destrezaDe, inscritos, nivelDe, nuevaLiga, revisarLiga, rivalDe, tiemposDe } from './liga.js';
import { etapa, PASAN, porPuntos, porTiempo } from './torneos.js';
import { apuestaDe, pagar } from './apuestas.js';
import { nuevaCalle, revisarCalle } from './calle.js';
import { DESAFIO } from './desafios.js';
import { avanzarMisiones } from './misiones.js';
import { BARRIOS, ruta } from './rutas.js';
import { MARCAS } from './marcas.js';
import { hallados } from './atajos.js';
import { ganar, iguales, INICIAL, ganarLegendaria, mejorar, montaje, NIVELES, nota, nuevaBolsa, PRECIOS, revisarBolsa } from './economia.js';
import { elegir, parrilla, preparar, suelo, techo } from './niveles.js';
import { COCHES } from './fisica.js';
import { apuntar, nuevasManias, revisarManias, sabe } from './manias.js';
import { BANDAS_META, BANDAS_ORDEN, categoriaDe, CORREDOR_DE, CORREDORES, JEFES_IDS, nombreRango, nuevoRanking, puestoDe, puestoJugador, revisarRanking, siglaRango, tablaRanking, TOP_PRO, TOTAL_RANKING, VARGAS_RANK } from './ranking.js';
import { bonusBanda, colorBandaDe, esReclutable, nuevaBanda, revisarBanda } from './banda.js';
import { PRUEBAS, ZONAS_MAPA } from './zonas-mapa.js';

export { abiertas, abierto, BANDAS_META, BANDAS_ORDEN, bonusBanda, campeon, categoriaDe, colorBandaDe, CORREDOR_DE, CORREDORES, empezando, esReclutable, JEFES_IDS, nombreRango, pasoDe, PRUEBAS, puestoJugador, secundariaDe, siglaRango, tablaRanking, TOP_PRO, TOTAL_RANKING, ZONAS_MAPA };

/** Las seis bandas. Cada una es de un distrito: organiza sus copas y allí corre en casa */
export const BANDAS = {
  risco: { nombre: BANDAS_META.risco.nombre, jefe: 'Mateo', lema: BANDAS_META.risco.lema, color: BANDAS_META.risco.color, coche: BANDAS_META.risco.coche, pintura: BANDAS_META.risco.pintura, barrio: BARRIOS.riscos, duelo: 'mirador' },
  bajamar: { nombre: BANDAS_META.bajamar.nombre, jefe: 'Doramas', lema: BANDAS_META.bajamar.lema, color: BANDAS_META.bajamar.color, coche: BANDAS_META.bajamar.coche, pintura: BANDAS_META.bajamar.pintura, barrio: BARRIOS.darsena, duelo: 'bocana' },
  brezo: { nombre: BANDAS_META.brezo.nombre, jefe: 'Ubay', lema: BANDAS_META.brezo.lema, color: BANDAS_META.brezo.color, coche: BANDAS_META.brezo.coche, pintura: BANDAS_META.brezo.pintura, barrio: BARRIOS.brezal, duelo: 'acantilado' },
  picon: { nombre: BANDAS_META.picon.nombre, jefe: 'Tino', lema: BANDAS_META.picon.lema, color: BANDAS_META.picon.color, coche: BANDAS_META.picon.coche, pintura: BANDAS_META.picon.pintura, barrio: BARRIOS.picon, duelo: 'cono' },
  alisios: { nombre: BANDAS_META.alisios.nombre, jefe: 'Nira', plural: true, lema: BANDAS_META.alisios.lema, color: BANDAS_META.alisios.color, coche: BANDAS_META.alisios.coche, pintura: BANDAS_META.alisios.pintura, barrio: BARRIOS.torres, duelo: 'nudo' },
  cero: { nombre: BANDAS_META.cero.nombre, jefe: 'Bruno', lema: BANDAS_META.cero.lema, color: BANDAS_META.cero.color, coche: BANDAS_META.cero.coche, pintura: BANDAS_META.cero.pintura, barrio: BARRIOS.hangares, duelo: 'llanura' },
};

export const zonasDe = b => Object.keys(ZONAS_MAPA).filter(z => ZONAS_MAPA[z].banda === b);

export const VARGAS = { nombre: 'Vargas', color: '#ff3548', coche: VARGAS_RANK.coche, pintura: VARGAS_RANK.pintura, destreza: VARGAS_RANK.destreza, arrojo: 1, firma: 'vargas', corredorId: 'vargas' };
export const POLVO = { nombre: 'Polvo', color: '#e0b07a', coche: 'timanfaya', pintura: 'jable', destreza: 1.13, arrojo: .9, firma: 'polvo' };

export const ALIADOS = {
  polvo: { nombre: 'Polvo', coche: 'cernicalo', otro: 'perenquen', pintura: 'jable', rol: 'baquiano', destreza: .93 },
  guaci: { nombre: 'Guaci', coche: 'cernicalo', otro: 'perenquen', pintura: 'retama', rol: 'baquiano', destreza: .91 },
  mateo: { nombre: 'Mateo', coche: BANDAS_META.risco.coche, otro: 'jameo', pintura: BANDAS_META.risco.pintura, rol: 'estela', destreza: 1.02, de: 'risco' },
  doramas: { nombre: 'Doramas', coche: BANDAS_META.bajamar.coche, otro: 'tabaiba', pintura: BANDAS_META.bajamar.pintura, rol: 'cierre', destreza: 1.03, de: 'bajamar' },
  tino: { nombre: 'Tino', coche: BANDAS_META.picon.coche, otro: 'malpais', pintura: BANDAS_META.picon.pintura, rol: 'cierre', destreza: 1.05, de: 'picon' },
  nira: { nombre: 'Nira', coche: BANDAS_META.alisios.coche, otro: 'mencey', pintura: BANDAS_META.alisios.pintura, rol: 'estela', destreza: 1.04, de: 'alisios' },
  ubay: { nombre: 'Ubay', coche: BANDAS_META.brezo.coche, otro: 'tabaiba', pintura: BANDAS_META.brezo.pintura, rol: 'baquiano', destreza: 1.04, de: 'brezo' },
  bruno: { nombre: 'Bruno', coche: BANDAS_META.cero.coche, otro: 'guirre', pintura: BANDAS_META.cero.pintura, rol: 'cierre', destreza: 1.06, de: 'cero' },
};

export const ROLES = {
  estela: { nombre: 'Rompevientos', texto: 'Se te pone delante y te abre el aire' },
  cierre: { nombre: 'Cierrapuertas', texto: 'Frena a los rivales que vienen detrás' },
  baquiano: { nombre: 'Baquiano', texto: 'Conoce los atajos: cogerlos te llena el turbo' },
  ariete: { nombre: 'Abrepuertas', texto: 'Se lanza a por quien llevas delante y te abre hueco' },
  manitas: { nombre: 'Manitas', texto: 'Te endereza la chapa en marcha y te pasa turbo' },
};

/** Ficha de quien corre contigo: Polvo, Guaci o cualquiera de tu banda */
export function socio(id, e = null) {
  if (ALIADOS[id]) return ALIADOS[id]; const C = CORREDOR_DE[id]; if (!C) return ALIADOS.guaci;
  const m = e?.banda?.miembros?.find(q => q.id === id), nivelM = m?.nivel || 1, pisoM = m?.piso || 1;
  return { nombre: C.nombre, apodo: C.apodo, coche: C.coche, otro: C.coche === 'mencey' ? 'jameo' : 'mencey', pintura: m && e ? colorBandaDe(e).pintura : C.pintura, rol: C.rol || 'estela', destreza: Math.min(1.09, Math.max(.90, C.destreza - .02) + (nivelM - 1) * .016 + (pisoM - 1) * .01), nivel: nivelM, piso: pisoM, miembro: !!m };
}

// --- Lo que guarda la partida --------------------------------------------------------
export const VERSION = 5;
export const nueva = (semilla = 7) => ({
  v: VERSION, semilla, liga: nuevaLiga(), ranking: nuevoRanking(), camino: nuevoCamino(), banda: nuevaBanda(), bolsa: nuevaBolsa(), calle: nuevaCalle(), manias: nuevasManias(),
  coche: INICIAL, aliado: 'guaci', rendidas: [], hechas: {}, atajos: [], pruebas: 0, victorias: 0, racha: 0, va: null,
});
/** Las partidas de antes de las temporadas empiezan de cero: el juego es otro. Se quedan los atajos, las estrellas de los desafíos y las piezas legendarias que dieron */
export const deAntes = g => !!g && typeof g === 'object' && g.v !== VERSION;
export function revisar(g) {
  const num = (v, d = 0) => Number.isFinite(v) ? v : d, e = nueva(); if (!g || typeof g !== 'object') return e; e.semilla = num(g.semilla, 7);
  if (deAntes(g)) { if (![2, 3, 4].includes(g.v)) return e; e.atajos = hallados(g.atajos); const C = revisarCalle(g.calle, Object.keys(DESAFIO)); e.calle.estrellas = C.estrellas; e.calle.mejor = C.mejor; e.bolsa.leg = revisarBolsa({ leg: g.bolsa?.leg }).leg; return e; }
  e.liga = revisarLiga(g.liga); e.ranking = revisarRanking(g.ranking); e.camino = revisarCamino(g.camino); e.banda = revisarBanda(g.banda); e.bolsa = revisarBolsa(g.bolsa); e.calle = revisarCalle(g.calle, Object.keys(DESAFIO)); e.manias = revisarManias(g.manias, Object.keys(BANDAS));
  if (Array.isArray(g.rendidas)) e.rendidas = BANDAS_ORDEN.filter(b => g.rendidas.includes(b)); if (g.hechas && typeof g.hechas === 'object') for (const id in g.hechas) if (g.hechas[id] && (pasoDeId(id) || secundaria(id))) e.hechas[id] = 1;
  e.atajos = hallados(g.atajos); e.pruebas = Math.max(0, num(g.pruebas)); e.victorias = Math.max(0, num(g.victorias)); e.racha = Math.max(-9, Math.min(30, Math.trunc(num(g.racha))));
  e.aliado = aliadosDe(e).includes(g.aliado) ? g.aliado : 'guaci'; if (cochesDe(e).includes(g.coche)) e.coche = g.coche; e.va = typeof g.va === 'string' ? g.va : null; return e;
}
/** Con quién puedes ir en las secundarias: Guaci, Polvo o tu banda. A las copas solo va gente de tu banda */
export const aliadosDe = e => ['guaci', 'polvo', ...e.banda.miembros.map(m => m.id)];
export const cochesDe = e => Object.keys(PRECIOS).filter(k => e.bolsa.coches.includes(k));
export const repetida = (e, P) => !!e.hechas[P.id];
export const marcas = id => MARCAS[id] || null;

export const tuNivel = e => nota(mejorar(COCHES[e.coche], montaje(e.bolsa, e.coche)));
const reparto = e => {
  const usados = parrilla(e.coche);
  return (q, nivel, suyo = false) => {
    if (suyo && !usados.has(q.coche) && techo(q.coche) >= nivel - 4) {
      usados.set(q.coche, 1);
      const nReal = Math.max(suelo(q.coche), Math.min(techo(q.coche), nivel));
      return { coche: q.coche, mejoras: preparar(q.coche, nReal) };
    }
    const coche = elegir(q.coche, nivel, usados, q.nombre);
    return { coche, mejoras: preparar(coche, nivel) };
  };
};

export function nivelRival(tuyo, piso, k, deja = 0) {
  const exceso = Math.max(0, tuyo - piso);
  return Math.min(100, piso + exceso * k - Math.min(deja, exceso * .15));
}
/** Cuánto hay de camino hecho, de 0 a 1: las parrillas de arriba perdonan menos */
export const avance = e => Math.max(0, Math.min(1, (TOTAL_RANKING - puestoJugador(e)) / (TOTAL_RANKING - 5))) ** .85;

// --- Las carreras ------------------------------------------------------------------------
const SALIDA_COPA = 5; // en una copa sales sexto, con los mejores delante
const MEZCLA = 5; // en una parrilla de diez hay cinco coches distintos, dos de cada: más modelos no caben en la memoria de un móvil
/** Lo que comparten todas. q: { id, nombre, modo, circuito, hora, vueltas, desde, banda, quien, bote, elenco, aliado, socio, ... } */
function monta(e, q) {
  const tuyo = tuNivel(e), largos = q.modo === 'duelo' ? ruta(q.circuito).largos : null;
  return { zona: null, tuyo, rivales: q.elenco.length ? Math.max(0, ...q.elenco.map(c => nota(mejorar(COCHES[c.coche], c.mejoras)))) : tuyo, ronda: 1, avance: avance(e), aprendido: [], socio: null, rivalId: null, aliado: null, marcas: q.modo === 'crono' ? marcas(q.id) || [106, 114, 124] : null, holgura: 1, bandaReal: q.banda, principal: false, ...q, vueltas: q.vueltas ?? largos, desde: q.desde ?? null };
}
const corre = (id, coche, destreza, mas = {}) => { const C = CORREDOR_DE[id]; return { nombre: C.nombre, corredorId: id, ...coche, pintura: C.pintura, destreza, arrojo: C.arrojo, ...(C.piso >= 4 ? { firma: id, implacable: true } : {}), ...mas }; };

/** Una carrera de copa: los diez inscritos, cada uno con el coche y la mano de su puesto. Quien corre en casa aprieta un poco más. En la contrarreloj corres a solas contra los tiempos de los demás; en la caza, contra quien te toque en el cuadro */
function pruebaCopa(e, cat) {
  const R = carreraDe(e, cat); return R.tipo === 'crono' ? copaCrono(e, R) : R.tipo === 'caza' ? copaCaza(e, R) : copaPuntos(e, R);
}
const deCopa = (e, R, mas = {}) => { const K = COPAS[R.copa.cat]; return { id: R.id, copa: { cat: R.copa.cat, nombre: R.copa.nombre, tipo: R.tipo, k: R.k, de: R.de, etapa: etapa(R), color: K.color }, campeonato: R.copa.cat === 'camp', nombre: R.copa.nombre, bandaReal: R.copa.banda, modo: R.modo, circuito: R.circuito, hora: R.hora, vueltas: R.vueltas, desde: R.desde, bote: Math.round(K.bote * bonusBanda(e).multDinero / 10) * 10, marcas: null, ...mas }; };
/** objetivo: el tiempo que hay que batir: el quinto en la semifinal y el mejor en la final */
function copaCrono(e, R) {
  const T = tiemposDe(e, R.copa, tuNivel(e)), O = porTiempo(T), [quien, objetivo] = O[R.k ? 0 : PASAN - 1], P = monta(e, deCopa(e, R, { elenco: [], quien, rivalId: quien, banda: R.copa.banda, objetivo })); P.copa.tiempos = T; P.rivales = nivelDe(puestoDe(e, quien), P.tuyo); return P;
}
/** En un cruce nadie se guarda nada, y cada ronda se corre más en serio */
const EN_CRUCE = [.055, .075, .095], MINIMO_CRUCE = [.875, .91, .94], COCHE_CRUCE = [3, 5, 8]; // de arriba abajo del Ranking el coche del rival mejora: a solas contra uno, quien va bien colocado corre más que la media de la parrilla
function copaCaza(e, R) {
  const id = rivalDe(e, R.copa), C = CORREDOR_DE[id], p = puestoDe(e, id), sabido = sabe(e.manias, R.copa.banda), q = corre(id, reparto(e)({ nombre: C.nombre, coche: C.coche }, nivelDe(p, tuNivel(e)) + Math.round(COCHE_CRUCE[R.k >> 1] * Math.max(0, Math.min(1, (130 - p) / 70))), C.piso >= 4), Math.max(MINIMO_CRUCE[R.k >> 1], destrezaDe(e, p) + (C.banda === R.copa.banda ? .008 : 0) + (e.liga.forma[id] || 0) * .12 + EN_CRUCE[R.k >> 1])); if (sabido.length) q.aprendido = sabido;
  const P = monta(e, deCopa(e, R, { elenco: [q], quien: id, rivalId: id, banda: R.copa.banda, papel: R.papel, principal: true })); P.copa.ida = e.liga.copa?.ida ?? null; return P;
}
function copaPuntos(e, R) {
  const { copa } = R, tabla = tablaRanking(e), puesto = Object.fromEntries(tabla.map(f => [f.id, f.puesto])), tuyo = tuNivel(e), dar = reparto(e), ids = inscritos(e, copa).sort((a, b) => puesto[a] - puesto[b]), A = e.banda.miembros.some(m => m.id === e.aliado) && ids.includes(e.aliado) ? e.aliado : null, sabido = copa.banda ? sabe(e.manias, copa.banda) : [];
  const puestos = [], elenco = ids.map((id, k) => { const C = CORREDOR_DE[id], n = nivelDe(puesto[id], tuyo); let coche; if (k < MEZCLA) { coche = dar({ nombre: C.nombre, coche: C.coche }, n, C.piso >= 4); puestos.push(coche.coche); } else { const de = puestos[(k * 3) % MEZCLA]; coche = { coche: de, mejoras: preparar(de, Math.max(suelo(de), n)) }; } return corre(id, coche, destrezaDe(e, puesto[id]) + (C.banda && C.banda === copa.banda ? .008 : 0) + (e.liga.forma[id] || 0) * .12); });
  const S = A && socio(A, e), i = A ? ids.indexOf(A) : -1, aliado = A ? { ...elenco[i], pintura: S.pintura, destreza: Math.max(elenco[i].destreza, Math.min(1.06, S.destreza)) + bonusBanda(e).destrezaExtra * .5, arrojo: .68, rol: S.rol } : null; if (A) { elenco.splice(i, 1); delete aliado.firma; delete aliado.implacable; }
  if (sabido.length) elenco.forEach((q, k) => { if (k < 3) q.aprendido = sabido; });
  return monta(e, deCopa(e, R, { salida: SALIDA_COPA, quien: elenco[0].corredorId, rivalId: elenco[0].corredorId, banda: copa.banda || CORREDOR_DE[elenco[0].corredorId].banda || 'cero', elenco, aliado, socio: A, aprendido: sabido }));
}

/** Una carrera contra alguien en concreto, con quien haga falta detrás. G: { rival, nivel, destreza, coche, modo, circuito, hora, vueltas, desde, bote, holgura, solo, guaci } */
function pruebaCara(e, id, nombre, G, mas = {}) {
  const R = CORREDOR_DE[G.rival], dar = reparto(e), tabla = tablaRanking(e), cerca = tabla.find(f => f.id === R.id).puesto, solo = G.solo || ['duelo', 'caza'].includes(G.modo), cuantos = solo ? 0 : G.modo === 'crono' || G.modo === 'puertas' ? -1 : G.modo === 'tropel' ? 5 : 3, estreno = !!G.estreno, igual = { coche: INICIAL, mejoras: iguales(0) };
  const gente = cuantos > 0 ? tabla.filter(f => !f.esJugador && f.id !== R.id && f.piso < 4).sort((a, b) => Math.abs(a.puesto - cerca) - (a.banda && a.banda === R.banda ? 40 : 0) - Math.abs(b.puesto - cerca) + (b.banda && b.banda === R.banda ? 40 : 0)).slice(0, cuantos + (G.guaci ? 0 : 1)) : [], baja = G.modo === 'caza' ? .07 : 0;
  const elenco = cuantos < 0 ? [] : [corre(R.id, estreno ? igual : G.coche ? { coche: G.coche, mejoras: preparar(G.coche, G.nivel) } : dar({ nombre: R.nombre, coche: R.coche }, G.nivel, false), G.destreza - baja), ...gente.map((c, k) => corre(c.id, estreno ? igual : dar({ nombre: c.nombre, coche: c.coche }, Math.max(4, G.nivel - 1 - k)), G.destreza - .006 - k * .005))];
  const A = ALIADOS.guaci, aliado = G.guaci && cuantos > 0 ? { nombre: A.nombre, corredorId: 'guaci', ...dar(A, Math.max(tuNivel(e), G.nivel - 2)), pintura: A.pintura, destreza: Math.min(1.02, G.destreza + .01), arrojo: .68, rol: A.rol } : null;
  return monta(e, { id, nombre, rivalId: R.id, quien: R.id, principal: solo, banda: R.banda || 'risco', bandaReal: R.banda, modo: G.modo, circuito: G.circuito, hora: G.hora, vueltas: G.vueltas, desde: G.desde, holgura: G.holgura || 1, bote: G.bote || 0, elenco, aliado, socio: aliado ? 'guaci' : null, ...mas });
}
export const PRIMERA_PRUEBA = PASOS[0].id;
export const estreno = (e, id) => id === PRIMERA_PRUEBA && !e.pruebas && e.coche === INICIAL;

/** Cualquier carrera, por su nombre: 'rival:nieves', 'copa:500', 'sec:…', 'apuesta:risco' o la de una zona ('flores.1') */
export function prueba(e, id) {
  const S = secundaria(id); if (S?.tipo === 'carrera') return pruebaCara(e, id, S.titulo, { ...S, guaci: true }, { secundaria: id });
  if (id?.startsWith('apuesta:')) { const A = apuestaDe(e, id.slice(8), tuNivel(e)); if (A) return pruebaCara(e, id, `Apuesta con ${CORREDOR_DE[A.quien].nombre}`, { ...A, rival: A.quien, solo: true, bote: 0 }, { apuesta: A }); }
  if (id === PRIMERA_PRUEBA) { const R = CORREDOR_DE.nieves, q = PASOS[0]; return pruebaCara(e, id, 'La primera carrera', { rival: 'nieves', nivel: 5, destreza: q.destreza + Math.max(-.06, Math.min(0, e.racha) * .02), modo: 'circuito', circuito: R.circuito, hora: R.hora, vueltas: R.vueltas, bote: 2200, estreno: e.coche === INICIAL }); }
  const q = PRUEBAS[id]; if (q) { const yo = Math.min(199, puestoJugador(e)), R = tablaRanking(e).filter(f => !f.esJugador && f.piso < 4)[Math.max(0, yo - 9)]; return pruebaCara(e, id, q.nombre, { ...q, rival: R.id, nivel: nivelDe(yo, tuNivel(e)), destreza: destrezaDe(e, yo), bote: 850, holgura: 1.1, estreno: false }, { zona: q.zona, banda: ZONAS_MAPA[q.zona].banda }); }
  return pruebaCopa(e, id?.startsWith('copa:') ? id.slice(5) : null);
}

export const medalla = (P, valor) => { if (!P.marcas) return 0; const i = P.marcas.findIndex(m => valor <= m); return i + 1; };
export const superada = (P, puesto) => P.marcas ? puesto === 1 || puesto === 2 : puesto === 1;
export const observar = (e, b, visto) => visto && b ? apuntar(e.manias, b, visto) : [];

// --- Lo que pasa al acabar ---------------------------------------------------------------
/** Un coche nuevo entra en el garaje. Si es mejor que el tuyo, te lo pones */
function regalar(e, coche, mejoras = {}) {
  const B = e.bolsa, tenia = B.coches.includes(coche); if (!tenia) B.coches.push(coche); if (B.fuera) delete B.fuera[coche];
  const M = B.mejoras[coche] ||= {}; for (const k in mejoras) M[k] = Math.max(M[k] || 0, mejoras[k]); if (!Object.keys(M).length) delete B.mejoras[coche];
  const mejor = coche !== e.coche && nota(mejorar(COCHES[coche], montaje(B, coche))) >= tuNivel(e); if (mejor) e.coche = coche; return { tenia, puesto: mejor };
}
/** El coche de cada líder: se gana al llevarse por primera vez una Copa 1000 o un Grande en su distrito */
export const COCHE_DE = { risco: 'hubara', bajamar: 'atlante', brezo: 'achaman', alisios: 'nacar', picon: 'tindaya', cero: 'garoe' };
/** Una secundaria cumplida */
export function completarSecundaria(e, id) {
  const S = secundaria(id), B = e.bolsa; if (!S || e.camino.sec.includes(id)) return null; e.camino.sec.push(id); e.hechas[id] = 1;
  if (S.leyenda) { ganarLegendaria(B, S.leyenda); return { id, leyenda: S.leyenda, dinero: 0 }; }
  if (S.vales) { e.banda.vales = Math.min(30, e.banda.vales + S.vales); return { id, vales: S.vales, dinero: 0 }; }
  const M = B.mejoras[e.coche] ||= {}, n = M[S.pieza] || 0, R = { id, pieza: S.pieza, dinero: 0 }; if (n < NIVELES) { M[S.pieza] = n + 1; R.coche = e.coche; } else R.dinero = ganar(B, 2500);
  if (piezasDe(e).length === 5) R.alisio = regalar(e, ALISIO, iguales(NIVELES)); return R;
}
/** Pasar por una tienda puede ser lo que tocaba */
export const visitar = (e, tienda) => { const q = abiertas(e).find(p => p.tienda === tienda); return q ? avanzar(e, q.id) : null; };

/** Un tiempo que deja en ese puesto */
const enPuesto = (T, puesto) => { const L = porTiempo(T).map(q => q[1]), k = Math.min(puesto - 1, L.length); return k >= L.length ? L.at(-1) + 1 : k ? (L[k - 1] + L[k]) / 2 : L[0] - .5; };
/** Lo que pasa al acabar una carrera: una lista de cosas que contar. orden: los corredores, del primero al último. opcion: lo apostado. tiempo: el tuyo, en una contrarreloj de copa. margen: los metros de quien ataca, en una caza de copa. Si faltan, se sacan del puesto */
export function resolver(e, P, { puesto, gana = superada(P, puesto), ordenIds = null, opcion = null, tiempo = null, margen = null }) {
  const pasa = []; e.va = P.id; e.pruebas++; if (gana) e.victorias++; e.racha = gana ? Math.min(30, Math.max(0, e.racha) + 1) : Math.max(-9, Math.min(0, e.racha) - 1);
  if (P.socio) { const m = e.banda.miembros.find(q => q.id === P.socio); if (m) { m.carreras++; if (gana) m.victorias++; e.banda.carrerasBanda++; } } const vuelven = avanzarMisiones(e), M = e.ranking;
  if (P.copa) {
    const n = bonusBanda(e).multDinero, otros = porPuntos(P.copa.tipo) ? inscritos(e) : [], orden = ordenIds?.length ? ordenIds : [...otros.slice(0, puesto - 1), 'tu', ...otros.slice(puesto - 1)], T = P.copa.tiempos, R = correrCopa(e, { orden, tiempos: T, tiempo: tiempo ?? (T ? enPuesto(T, puesto) : null), margen: margen ?? (P.papel === 'defiende' ? -1 : 1) * (gana ? 30 : -30) }, q => ganar(e.bolsa, Math.round(q * n / 10) * 10), P.copa.cat); pasa.push({ tipo: 'copa', ...R });
    if (R.cat === 'camp') e.camino.camp = true;
    if (R.final === 1 && R.cat === 'camp' && R.primera) { const q = regalar(e, VARGAS.coche); pasa.push({ tipo: 'regalo', coche: VARGAS.coche, puesto: q.puesto, dinero: q.tenia ? ganar(e.bolsa, PRECIOS[VARGAS.coche] / 2) : 0 }); }
    if (R.final === 1 && (R.cat === '1000' || R.cat === 'grande') && !e.rendidas.includes(R.banda)) { e.rendidas.push(R.banda); const c = COCHE_DE[R.banda], q = regalar(e, c, iguales(2)); pasa.push({ tipo: 'regalo', banda: R.banda, coche: c, puesto: q.puesto, dinero: q.tenia ? ganar(e.bolsa, PRECIOS[c] / 2) : 0 }); }
    return [...pasa, ...vuelven];
  }
  if (P.rivalId) { const q = gana ? M.vencidos : M.derrotas; q[P.rivalId] = (q[P.rivalId] || 0) + 1; }
  if (P.secundaria) return [...(gana ? [{ tipo: 'secundaria', ...completarSecundaria(e, P.secundaria) }] : []), ...vuelven];
  if (P.apuesta) { pasa.push({ tipo: 'apuesta', gana, quien: P.rivalId, ...pagar(e, P.apuesta, opcion, gana) }); if (gana && abierto(e, 'equipo') && esReclutable(P.rivalId) && !e.banda.miembros.some(m => m.id === P.rivalId)) pasa.push({ tipo: 'fichable', quien: P.rivalId }); }
  if (gana) { e.hechas[P.id] = 1; const q = avanzar(e, P.id); if (q) pasa.push({ tipo: 'paso', id: q.id }); } return [...pasa, ...vuelven];
}

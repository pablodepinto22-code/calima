import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BANDAS, BANDAS_ORDEN, campeon, CORREDOR_DE, CORREDORES, esProfesional, ganadosEnPiso,
  nueva, piramideBanda, pisoDesbloqueadoPorPiramide, proxima, prueba, puedeRetar, puestoJugador,
  reiniciarTemporada, resolver, revisar, rivalesDisponibles, tablaRanking, terminada,
  TOP_BLOQUEADO, TOP_PRO, TOTAL_RANKING,
} from '../js/conquista.js';
import {
  bonusBanda, CAMPEONATO, despedirPiloto, ficharPiloto, ganaTemporada, MAX_MIEMBROS,
  MAX_POR_PISO, miembrosPorPiso, moverPisoMiembro, tablaCampeonato, temporadaCompleta,
} from '../js/banda.js';
import { simularJornadaRanking } from '../js/ranking.js';
import { crearEscuela } from '../js/escuela.js';
import { GUIA_ICONOS, GUIA_MENUS } from '../js/tutoriales.js';
import { GENTE } from '../js/historia.js';
import { aspectoDe } from '../js/caras.js';
import { CONDUCE } from '../js/jefes.js';
import { PERSONAS } from '../js/personas.js';

test('Ranking tiene 100 NPCs únicos: 1 Vargas + 6 jefes + 54 de banda (6x3x3) + 39 sin banda', () => {
  assert.equal(CORREDORES.length, TOTAL_RANKING);
  assert.equal(new Set(CORREDORES.map(c => c.id)).size, TOTAL_RANKING);
  assert.equal(new Set(CORREDORES.map(c => c.nombre)).size, TOTAL_RANKING);

  const vargas = CORREDORES.filter(c => c.esVargas);
  const jefes = CORREDORES.filter(c => c.piso === 4);
  const banda13 = CORREDORES.filter(c => c.banda && c.piso >= 1 && c.piso <= 3);
  const libres = CORREDORES.filter(c => !c.banda && !c.esVargas);

  assert.equal(vargas.length, 1);
  assert.equal(vargas[0].puestoBase, 1);
  assert.equal(jefes.length, 6);
  assert.equal(banda13.length, 54);
  assert.equal(libres.length, 39);

  for (const b of BANDAS_ORDEN) {
    assert.equal(CORREDORES.filter(c => c.banda === b && c.piso === 4).length, 1, `${b} jefe`);
    for (const p of [1, 2, 3]) {
      assert.equal(CORREDORES.filter(c => c.banda === b && c.piso === p).length, 3, `${b} piso ${p}`);
    }
  }
});

test('Peores corredores llevan peores coches y destreza; los mejores llevan mejores coches', () => {
  const media = (L, k) => L.reduce((s, c) => s + c[k], 0) / L.length;
  const cola = CORREDORES.slice(88, 100);
  const medio = CORREDORES.slice(44, 56);
  const elite = CORREDORES.slice(7, 16);
  const top7 = CORREDORES.slice(1, 7);
  const vargas = CORREDORES[0];

  assert.ok(media(cola, 'nivelCoche') < media(medio, 'nivelCoche'));
  assert.ok(media(medio, 'nivelCoche') < media(elite, 'nivelCoche'));
  assert.ok(media(elite, 'nivelCoche') < media(top7, 'nivelCoche'));
  assert.ok(media(top7, 'nivelCoche') < vargas.nivelCoche);

  assert.ok(media(cola, 'destreza') < media(medio, 'destreza'));
  assert.ok(media(medio, 'destreza') < media(elite, 'destreza'));
  assert.ok(media(elite, 'destreza') < media(top7, 'destreza'));
  assert.ok(media(top7, 'destreza') < vargas.destreza);
});

test('El protagonista empieza fuera del Top 100 (#101) contra pilotos sin banda y sube al ganar', () => {
  const e = nueva(13);
  assert.equal(puestoJugador(e), 101);
  assert.equal(esProfesional(e), false);

  const disp = rivalesDisponibles(e);
  assert.ok(disp.length >= 15);
  assert.ok(disp.every(r => !r.banda && r.puesto >= 83), 'Al empezar sin ranking te enfrentas a pilotos sin banda de la base');

  const primero = CORREDORES[99];
  const P = prueba(e, 'rival:' + primero.id);
  const pasa = resolver(e, P, { puesto: 1, gana: true });
  assert.ok(pasa.some(q => q.tipo === 'top100'));
  assert.ok(pasa.some(q => q.tipo === 'fichable' && q.quien === primero.id));
  assert.ok(puestoJugador(e) <= 100);
});

test('Reglas de Respeto: iguales dan Respeto, rivales muy por debajo dan 0, y perder contra igual resta', () => {
  const e = nueva(21);
  e.respeto = 700; // Zona media (~#45)
  const yoPuesto = puestoJugador(e);
  assert.ok(yoPuesto > 25 && yoPuesto < 70);

  // Ganar a alguien >18 puestos por debajo da 0 Respeto
  const muyBajo = CORREDORES[99];
  const rAntes = e.respeto;
  const pasaBajo = resolver(e, prueba(e, 'rival:' + muyBajo.id), { puesto: 1, gana: true });
  assert.equal(pasaBajo.find(q => q.tipo === 'ranking').respetoDelta, 0);
  assert.equal(e.respeto, rAntes);

  // Perder contra un igual resta Respeto
  const igual = tablaRanking(e).find(f => !f.esJugador && !f.top7 && Math.abs(f.puesto - yoPuesto) <= 4);
  const pasaPierde = resolver(e, prueba(e, 'rival:' + igual.id), { puesto: 4, gana: false });
  assert.ok(pasaPierde.find(q => q.tipo === 'ranking').respetoDelta < 0);
});

test('Pirámide de 4 pisos: ganar a 3/3 de una banda y piso desbloquea el piso superior para saltar más rápido', () => {
  const e = nueva(31);
  const p1Risco = CORREDORES.filter(c => c.banda === 'risco' && c.piso === 1);
  const p2Risco = CORREDORES.filter(c => c.banda === 'risco' && c.piso === 2);
  const p3Risco = CORREDORES.filter(c => c.banda === 'risco' && c.piso === 3);

  assert.equal(pisoDesbloqueadoPorPiramide(e, 'risco', 2), false);
  assert.equal(puedeRetar(e, p2Risco[0].id).ok, false);

  let avisoPiso = null;
  for (const c of p1Risco) {
    const pasa = resolver(e, prueba(e, 'rival:' + c.id), { puesto: 1, gana: true });
    avisoPiso ||= pasa.find(q => q.tipo === 'pisoAbierto');
  }
  assert.equal(ganadosEnPiso(e, 'risco', 1), 3);
  assert.equal(pisoDesbloqueadoPorPiramide(e, 'risco', 2), true);
  assert.deepEqual(avisoPiso, { tipo: 'pisoAbierto', banda: 'risco', piso: 2 });

  const retoP2 = puedeRetar(e, p2Risco[0].id);
  assert.equal(retoP2.ok, true);
  assert.equal(retoP2.tipo, 'piramide');

  // Completar Piso 2 -> abre Piso 3; completar Piso 3 -> abre Jefe Piso 4 (Mateo)
  for (const c of p2Risco) resolver(e, prueba(e, 'rival:' + c.id), { puesto: 1, gana: true });
  assert.equal(pisoDesbloqueadoPorPiramide(e, 'risco', 3), true);
  for (const c of p3Risco) resolver(e, prueba(e, 'rival:' + c.id), { puesto: 1, gana: true });
  assert.equal(pisoDesbloqueadoPorPiramide(e, 'risco', 4), true);
  assert.equal(puedeRetar(e, 'mateo').ok, true);

  const pir = piramideBanda(e, 'risco');
  assert.equal(pir[4].abiertoPorPiramide, true);
});

test('Ranking dinámico mueve NPCs pero bloquea Top 7 y a Vargas #1 hasta ganar la Temporada Pro', () => {
  const e = nueva(99);
  const ordenInicialResto = tablaRanking(e).filter(f => !f.esJugador && !f.top7).map(f => f.id);
  const ordenInicialJefes = tablaRanking(e).filter(f => f.piso === 4).map(f => f.id);
  let jefesCambiaron = false;

  for (let i = 0; i < 40; i++) {
    simularJornadaRanking(e, null, false, 1);
    const t = tablaRanking(e);
    // Invariante 1: Vargas siempre #1 antes de ganar la temporada
    assert.equal(t[0].id, 'vargas', `tick ${i}: Vargas debe ser #1`);
    // Invariante 2: Ningún NPC #8-#100 entra jamás en los 7 primeros
    const top7Ahora = t.slice(0, TOP_BLOQUEADO);
    assert.ok(top7Ahora.every(f => f.top7), `tick ${i}: solo Top 7 en puestos 1-7`);
    const jefesAhora = t.slice(1, TOP_BLOQUEADO).map(f => f.id);
    if (jefesAhora.join(',') !== ordenInicialJefes.join(',')) jefesCambiaron = true;
  }

  const ordenFinalResto = tablaRanking(e).filter(f => !f.esJugador && !f.top7).map(f => f.id);
  assert.notEqual(ordenFinalResto.join(','), ordenInicialResto.join(','), 'El resto del ranking debe moverse dinámicamente');
  assert.ok(jefesCambiaron, 'Los 6 jefes (#2-#7) deben poder adelantarse entre ellos');

  // Incluso con 5000 de Respeto, el protagonista NO adelanta a Vargas hasta ganar las 10 carreras de Ciudad Circuito
  e.respeto = 5000;
  assert.equal(esProfesional(e), true);
  assert.equal(terminada(e), true);
  assert.equal(campeon(e), false);
  const tPre = tablaRanking(e);
  assert.equal(tPre[0].id, 'vargas');
  assert.equal(tPre[1].id, 'tu');

  // Si completas las 10 rondas pero pierdes por puntos (quedando 6º en todas), Vargas sigue #1
  for (const r of CAMPEONATO) resolver(e, prueba(e, r.id), { puesto: 6, gana: false });
  assert.equal(temporadaCompleta(e), true);
  assert.equal(ganaTemporada(e), false);
  assert.equal(campeon(e), false);
  assert.equal(tablaRanking(e)[0].id, 'vargas');

  // Reiniciar temporada y ganarla en puntos -> ahora SÍ adelantas a Vargas al #1
  reiniciarTemporada(e);
  for (const r of CAMPEONATO) resolver(e, prueba(e, r.id), { puesto: 1, gana: true });
  assert.equal(ganaTemporada(e), true);
  assert.equal(campeon(e), true);
  assert.equal(tablaCampeonato(e)[0].id, 'tu');
  assert.equal(tablaRanking(e)[0].id, 'tu');
  assert.equal(tablaRanking(e)[1].id, 'vargas');
});

test('Tu Propia Banda: 4 pisos (Jefe Tú + 3 por piso = 9 plazas), movimiento entre pisos y ventajas reales', () => {
  const e = nueva(7);
  const reclutables = CORREDORES.filter(c => !c.top7 && !c.esVargas).slice(0, 10);

  // No se puede fichar a Vargas ni a jefes del Top 7
  assert.equal(ficharPiloto(e, 'vargas').ok, false);
  assert.equal(ficharPiloto(e, 'bruno').ok, false);

  // Fichar 9 pilotos llenando Pisos 1, 2 y 3 (3 por piso)
  for (let i = 0; i < MAX_MIEMBROS; i++) {
    const piso = (i % 3) + 1;
    assert.equal(ficharPiloto(e, reclutables[i].id, null, piso).ok, true);
  }
  const porPiso = miembrosPorPiso(e);
  assert.equal(porPiso[1].length, MAX_POR_PISO);
  assert.equal(porPiso[2].length, MAX_POR_PISO);
  assert.equal(porPiso[3].length, MAX_POR_PISO);

  const B = bonusBanda(e);
  assert.equal(B.multRespeto, 1.15);
  assert.equal(B.descuentoTaller, .15);
  assert.equal(B.multDinero, 1.25);

  // El décimo piloto pide sustitución
  const lleno = ficharPiloto(e, reclutables[9].id);
  assert.equal(lleno.ok, false);
  assert.equal(lleno.llena, true);
  assert.equal(ficharPiloto(e, reclutables[9].id, reclutables[0].id).ok, true);

  // Mover un piloto del Piso 1 al Piso 3 intercambia plazas limpiamente
  const idP1 = miembrosPorPiso(e)[1][0].id;
  assert.equal(moverPisoMiembro(e, idP1, 3), true);
  assert.equal(miembrosPorPiso(e)[3].some(m => m.id === idP1), true);
  assert.equal(miembrosPorPiso(e)[1].length, 3);
  assert.equal(miembrosPorPiso(e)[3].length, 3);

  // Despedir y persistencia con revisar()
  assert.equal(despedirPiloto(e, idP1), true);
  const rec = revisar(JSON.parse(JSON.stringify(e)));
  assert.equal(rec.banda.miembros.length, MAX_MIEMBROS - 1);
});

test('Modo Automático vs Elegir rival manualmente en proxima()', () => {
  const e = nueva(5);
  const auto1 = proxima(e);
  assert.ok(auto1.startsWith('rival:'));

  const otro = rivalesDisponibles(e).find(r => ('rival:' + r.id) !== auto1);
  e.modoGuia = 'manual';
  e.objetivoManual = 'rival:' + otro.id;
  assert.equal(proxima(e), 'rival:' + otro.id);

  // Volver a automático vuelve a recomendar el óptimo
  e.modoGuia = 'auto';
  assert.equal(proxima(e), auto1);
});

test('Tutorial interactivo de primera carrera para la cámara hasta pulsar el botón pedido y vuelve a correr', () => {
  const fakeCarrera = {
    estado: 'carrera',
    jugador: { vel: 0, nitro: 1, nitroSeco: false, derrapando: false, angulo: 0, exhibe: false, via: false, recorrido: 0, s: 0, d: 0 },
    amigo: null,
    apoyo: null,
    destrozos: { cuenta: 0 },
    t: { atajos: [], largo: 1000 },
  };
  const esc = crearEscuela(fakeCarrera, { lista: ['gas', 'giro', 'freno'], pausarAccion: true });

  // Paso 1 (gas): cámara congelada y foco en 'gas'
  assert.equal(esc.esperando, true);
  assert.equal(esc.foco, 'gas');
  // Mientras no pulses Acelerar sigue en pausa
  assert.equal(esc.comprobarPulso({ gas: 0, giro: 0, freno: 0 }), '');
  assert.equal(esc.esperando, true);
  // Al pulsar Acelerar, suelta la pausa y vuelve a correr
  assert.equal(esc.comprobarPulso({ gas: 1, giro: 0, freno: 0 }), 'reanuda');
  assert.equal(esc.esperando, false);
  assert.equal(esc.foco, null);

  // Supera 'gas' al llegar a 80 km/h (23 m/s) y avanza a 'giro' -> vuelve a parar la cámara en 'giro'!
  fakeCarrera.jugador.vel = 24;
  assert.equal(esc.paso(.1, { gas: 1 }), 'bien');
  assert.equal(esc.paso(2.5, { gas: 1 }), 'otra');
  assert.equal(esc.leccion.id, 'giro');
  assert.equal(esc.esperando, true);
  assert.equal(esc.foco, 'giro');

  // Pulsar solo gas NO suelta la pausa de 'giro'
  assert.equal(esc.comprobarPulso({ gas: 1, giro: 0 }), '');
  assert.equal(esc.esperando, true);
  // Pulsar dirección SÍ suelta la pausa de 'giro'
  assert.equal(esc.comprobarPulso({ gas: 1, giro: .6 }), 'reanuda');
  assert.equal(esc.esperando, false);
});

test('Guía exhaustiva de menús e identidad visual completa para comentarista y los 100 corredores', () => {
  assert.ok(GUIA_MENUS.length >= 4);
  const textoGuia = [...GUIA_MENUS, ...GUIA_ICONOS].flatMap(s => s.items.map(i => `${i.nombre} ${i.texto}`)).join(' ');
  for (const clave of ['Ranking', 'Automático', 'Bandas', '4 rangos', 'Mi Banda', 'Ciudad Circuito', 'Taller', 'Explanada', 'Gasolina', 'Escuela', 'Ferri', 'Pausa']) {
    assert.ok(textoGuia.includes(clave), `La guía de menús debe explicar: ${clave}`);
  }
  assert.ok(!/\bpisos?\b/i.test(textoGuia), 'La guía no debe llamar pisos a la jerarquía');
  assert.ok(GENTE.comentarista);
  assert.ok(aspectoDe('comentarista'));
  for (const c of CORREDORES) {
    assert.ok(GENTE[c.id], `GENTE falta: ${c.id}`);
    assert.ok(CONDUCE[c.id], `CONDUCE falta: ${c.id}`);
    assert.ok(PERSONAS.includes(c.id) || aspectoDe(c.id), `Aspecto falta: ${c.id}`);
  }
  assert.equal(Object.keys(BANDAS).length, 6);
  assert.equal(TOP_PRO, 10);
});

test('Ranking profundo: puertas de ascenso, rachas de NPCs, H2H, revancha (+35 %) y subida laboriosa', async () => {
  const { CATEGORIAS, estadoAscenso, gananciaRespeto, nombreRango } = await import('../js/ranking.js');
  const { INFO_PISOS } = await import('../js/banda.js');
  const { OFRECE } = await import('../js/objetivo.js');
  const { siguiente } = await import('../js/historia.js');

  // Ningún texto visible usa "piso" / "pisos"
  for (const p of [1, 2, 3, 4]) assert.ok(!/\bpiso\b/i.test(nombreRango(p)));
  for (const v of Object.values(INFO_PISOS)) assert.ok(!/\bpisos?\b/i.test(`${v.nombre} ${v.corto} ${v.bono}`));
  for (const c of CATEGORIAS) assert.ok(!/\bpisos?\b/i.test(`${c.nombre} ${c.texto}`));
  for (const t of Object.values(OFRECE)) assert.ok(!/\bpisos?\b/i.test(t));

  // Puerta de ascenso a Promesa: 470 R frenado en 469 R si no hay 4 rivales distintos vencidos
  const e = nueva(123);
  e.respeto = 460;
  const pYo = puestoJugador(e);
  const iguales = tablaRanking(e).filter(f => !f.esJugador && !f.top7 && Math.abs(f.puesto - pYo) <= 6);
  const r0 = iguales[0];
  const frenado = simularJornadaRanking(e, r0.id, true, 1);
  assert.equal(e.respeto, 469);
  assert.equal(frenado.ascensoBloqueado?.id, 'promesa');
  assert.equal(estadoAscenso(e).bloqueado, true);

  // Derrota contra un rival crea revancha activa e historial H2H
  const rival = iguales[1];
  simularJornadaRanking(e, rival.id, false, 1);
  assert.equal(e.ranking.derrotas[rival.id], 1);
  assert.equal(e.ranking.revancha, rival.id);
  const fRev = tablaRanking(e).find(f => f.id === rival.id);
  assert.equal(fRev.esRevancha, true);
  assert.equal(fRev.derrotas, 1);

  // Comparar ganancia con revancha vs sin revancha
  const conRev = gananciaRespeto(e, rival.id, true, 1);
  const eSin = revisar(JSON.parse(JSON.stringify(e)));
  eSin.ranking.revancha = null;
  const sinRev = gananciaRespeto(eSin, rival.id, true, 1);
  assert.ok(conRev > sinRev * 1.25, `esperaba prima de revancha +35 % (${conRev} vs ${sinRev})`);

  // Vencerlo limpia la revancha y avisa revanchaCumplida
  const resRev = simularJornadaRanking(e, rival.id, true, 1);
  assert.equal(resRev.revanchaCumplida, true);
  assert.equal(e.ranking.revancha, null);

  // Curva laboriosa: llegar al Top 10 lleva >= 25 y < 90 carreras en campaña automática
  const c = nueva(3), h = { vistas: [] };
  let n = 0;
  while (!terminada(c) && n < 90) {
    const id = siguiente(h, c).id;
    resolver(c, prueba(c, id), { puesto: 1, gana: true });
    n++;
  }
  assert.ok(terminada(c), `no llegó al Top 10 en 90 carreras (puesto #${puestoJugador(c)}, ${c.respeto} R)`);
  assert.ok(n >= 25 && n < 90, `subida demasiado rápida o lenta: ${n} carreras`);
});

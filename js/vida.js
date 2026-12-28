// Lo que pasa en la calle entre carrera y carrera: a quien cobraste viene a buscarte, quien perdonaste te echa una mano, cualquiera te reta y, si haces mucho ruido, sale la Ronda.
// Solo decide y lleva la cuenta. Traer coches, hablar y avisar lo hace quien lo usa, con lo que se le pasa en `J`.
import { BANDAS, caidos, tenienteDe, ZONAS_MAPA } from './conquista.js';
import { ESCALERA, PELDANOS } from './escalera.js';
import { ATAJOS, lineaDe } from './atajos.js';
import { ganar } from './economia.js';
import { enderezar } from './danos.js';
import { botin, crearPersecucion, DA, extra, grado, multa, OLVIDO, patrullas, sonar } from './fama.js';
import { guiando } from './primeros.js';

const miles = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const RONDA = { nombre: 'La Ronda', coche: 'guirre', ronda: true };
// Lo que se dice. {p}: a dónde se corre
export const DICHOS = {
  asalto: ['¿Te acuerdas de mí? Yo de ti, todas las noches.', 'Vengo a por lo mío. Y a por tu parachoques.', 'Dijiste que cobrabas. Hoy cobro yo.', 'Qué calle tan estrecha para los dos.', 'Pagué la chapa. Ahora te la doblo.', 'Te he estado buscando. Y tengo muy mala memoria para olvidar.'],
  asaltoGana: ['¡Eso, corre! ¡Ya te cogeré!', 'Me quedo sin gasolina, no sin ganas.', 'Hoy no. Pero vivo aquí al lado.'], asaltoPierde: ['Estamos en paz. Bueno, casi.', 'Eso por lo que me cobraste.', 'Con esto me pago la grúa.'],
  reto: ['Te he visto desde el semáforo. ¿Hasta {p}?', 'Ese coche hace mucho ruido y corre poco. ¿{p}?', 'Una rápida, sin papeles. Hasta {p}.', 'Me debes la revancha. {p}, el primero que llegue.', '¿Tienes prisa? Yo también. A ver quién llega a {p}.'],
  retoGana: ['Vale. No se lo digas a nadie.', 'Toma, cuéntalo. Está todo.', '¿Dónde te has metido? ¡Si iba yo delante!'], retoPierde: ['Gracias por la gasolina.', 'La próxima, sal con el freno de mano quitado.', 'Llegué, aparqué y me dio tiempo a un café.'], retoNo: ['Otro día, entonces.', 'Ya decía yo que tanto ruido…'],
  turbo: ['Te sobra calle y te falta turbo. Toma del mío.', 'Ponte a mi lado un momento, que te relleno.', 'Se te oye la chapa suelta. Quieto, que esto es un minuto.'],
  ronda: ['La Ronda preguntaba por ti. Les he mandado al otro lado de la isla.', 'He dicho que ese coche ruidoso era el mío. Me debes una multa.', 'Pasa por aquí tranquilo: a estos los distraigo yo.'],
  atajo: ['Sigue la guía. Por ahí hay un sitio que no sale en los mapas.', 'Te marco una cosa que no enseño a cualquiera.', '¿Conoces {p}? Pues ya es hora.'], aviso: ['Ojo: {p} anda buscándote por esta zona.', 'Acabo de ver a {p}. Y no iba de paseo.'],
  sale: ['¡La Ronda! ¡Piérdelos, no te pares!', '¡Sirenas, {n}! ¡Callejones y a correr!', '¡Nos han visto! ¡Gira mucho y no frenes!'], pillado: ['Bueno. Más barato que un abogado.', 'Sonríe. Ya se van.'], escapa: ['¡Los has perdido! ¡Ni las luces se ven!', 'Se han quedado buscando en la otra calle.'],
};
export const DURA = { asalto: 32, ofrece: 9, cuenta: 3, reto: 110, visita: 9 }, CALMA = [48, 85]; // segundos

/**
 * J: { carrera, e, plano, traer(quien, papel, metros) -> promesa del coche, irse(coche), decir({quien, gesto, txt}), avisar(txt, clase, ms), rumbo(sitio o null), alCambiar(), azar }
 * quien: el nombre de alguien de la Escalera o RONDA
 */
export function crearVida(J0) {
  const J = { ...J0, traer: (...a) => J0.traer(...a).catch(q => { J0.fallo?.(q); return null; }) }; // si alguien no puede salir, la calle sigue
  const { carrera: C, e, plano: P } = J, az = J.azar || Math.random, yo = C.jugador, uno = L => L[Math.floor(az() * L.length)], entre = (a, b) => a + az() * (b - a);
  let espera = entre(...CALMA) * .6, tRonda = 22, lance = null, caza = null, quieto = 0, sumado = 0, viva = true, giro = 0; const di = (quien, gesto, txt, cambia = {}) => J.decir({ quien, gesto, txt: txt.replace(/\{(p)\}/g, (_, k) => cambia[k] || '') });
  const dist = c => Math.hypot(c.x - yo.x, c.z - yo.z), cobra = n => { ganar(e.bolsa, n); J.alCambiar(); return n; }, paga = n => { const d = Math.min(e.bolsa.dinero, n); e.bolsa.dinero -= d; J.alCambiar(); return d; };
  const suena = n => { const g = sonar(e, n); if (g !== null && n > 0) J.avisar(g === 1 ? 'Empiezan a hablar de ti' : g === 2 ? 'Tu nombre corre por la isla' : 'La Ronda solo piensa en ti', '', 2400); };
  const pago = z => Math.round(BANDAS[ZONAS_MAPA[z].banda].bote * .32 * extra(e) / 10) * 10;

  // --- La Ronda -----------------------------------------------------------------
  async function saleRonda() {
    const g = grado(e.fama); if (!g || caza || lance || J.patrullas && !J.patrullas()) return; const Q = caza = Object.assign(crearPersecucion(g), { coches: [], llega: false }); J.avisar('¡La Ronda! Piérdelos de vista', 'mal', 2600); di('guaci', 'sorpresa', uno(DICHOS.sale));
    for (let k = 0; k < patrullas(g); k++) { const c = await J.traer({ ...RONDA, grado: g }, 'ronda', 62 + k * 34); if (!c) continue; if (!viva || caza !== Q) { J.irse(c); continue; } Q.coches.push(c); }
    Q.llega = true; if (!Q.coches.length && caza === Q) caza = null;
  }
  function acabarRonda(como) {
    const Q = caza; caza = null; tRonda = entre(45, 75); espera = Math.max(espera, 25); for (const c of Q.coches) J.irse(c);
    if (como === 'pillado') { const n = paga(multa(e, Q.grado)); e.fama = .12; J.avisar(n ? `Te han pillado: multa de ${miles(n)}` : 'Te han pillado', 'mal', 3600); di('guaci', 'pena', uno(DICHOS.pillado)); }
    else { const n = cobra(botin(Q.grado, Q.t)); e.fama = Math.max(.05, e.fama - .24); J.avisar(`Has escapado. +${miles(n)}`, 'bien', 3400); di('guaci', 'risa', uno(DICHOS.escapa)); }
    J.alCambiar();
  }

  // --- Encuentros ---------------------------------------------------------------
  const conTrato = que => Object.keys(e.tratos).filter(z => e.tratos[z] === que).map(z => tenienteDe(z).id), quienes = () => ({
    asalto: conTrato('cobro'), visita: conTrato('perdon').filter(id => id !== e.aliado),
    reto: Object.keys(ZONAS_MAPA).flatMap(z => caidos(e, z) ? ESCALERA[z].suyos.filter(q => e.hechas[q.prueba]).map(q => q.id) : []),
  });
  /** Hasta dónde se corre: un sitio con nombre, ni muy cerca ni muy lejos */
  function lugar() {
    const L = C.sitios.filter(s => s.clase === 'tienda' && dist(s) > 380 && dist(s) < 1300).map(s => { const g = P.camino(yo.x, yo.z, s.x, s.z); let l = 0; for (let i = 1; i < g.length; i++) l += Math.hypot(g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1]); return { s, l }; }).filter(q => q.l > 550 && q.l < 1900); return L.length ? uno(L) : null;
  }
  const corto = s => s.nombre.replace(/^(Gasolinera|Taller|Radio|Bar|Ferri|Escuela|Pinturas|Llantas|Neones)\b/, m => ({ Gasolinera: 'la gasolinera', Taller: 'el taller', Radio: 'Radio', Bar: 'el bar', Ferri: 'el ferri', Escuela: 'la escuela', Pinturas: 'Pinturas', Llantas: 'Llantas', Neones: 'Neones' })[m]).replace(/^La Explanada/, 'la Explanada').replace(/ del Muelle/, ' del muelle');
  async function empezar(tipo, id = null, regalo = null) {
    const gente = quienes()[tipo] || []; const quien = id || uno(gente); if (!quien || lance || caza) return false; const Q = PELDANOS[quien], L = lance = { tipo, quien, nombre: Q.nombre, zona: Q.zona, t: 0, fase: 'llega', coche: null, regalo };
    if (tipo === 'reto') { const q = lugar(); if (!q) { lance = null; return false; } L.meta = q.s; L.donde = corto(q.s); L.gana = pago(Q.zona); L.pierde = Math.round(L.gana * .4 / 10) * 10; }
    const c = await J.traer(quien, tipo === 'asalto' ? 'caza' : 'escolta', tipo === 'asalto' ? 46 : 24); if (!c) { if (lance === L) lance = null; return false; } if (!viva || lance !== L) { J.irse(c); return false; }
    L.coche = c; L.t = 0; L.fase = { asalto: 'corre', reto: 'ofrece', visita: 'habla' }[tipo]; L.suelta = false;
    if (tipo === 'asalto') { J.avisar(`¡${Q.nombre} viene a por ti!`, 'mal', 2600); di(quien, 'furia', uno(DICHOS.asalto)); }
    if (tipo === 'reto') di(quien, 'burla', uno(DICHOS.reto), { p: L.donde });
    if (tipo === 'visita') {
      const malos = conTrato('cobro'), faltan = Object.keys(ATAJOS).filter(a => !e.atajos.includes(a)).map(a => { const l = lineaDe(P, a); return { a, p: l[0] }; }).filter(q => q.p && Math.hypot(q.p[0] - yo.x, q.p[1] - yo.z) < 800);
      const O = [...(yo.nitro < .8 || yo.dano.total > .15 ? ['turbo', 'turbo'] : []), ...(grado(e.fama) ? ['ronda'] : []), ...(faltan.length && !C.destino ? ['atajo', 'atajo'] : []), ...(malos.length ? ['aviso'] : [])]; L.regalo ||= O.length ? uno(O) : 'turbo';
      if (L.regalo === 'atajo') { if (faltan.length) L.atajo = uno(faltan); else L.regalo = 'turbo'; } if (L.regalo === 'aviso' && !malos.length) L.regalo = 'turbo'; di(quien, 'risa', uno(DICHOS[L.regalo]), { p: L.regalo === 'aviso' ? PELDANOS[uno(malos)].nombre : L.atajo ? ATAJOS[L.atajo.a].nombre : '' });
    }
    return true;
  }
  function acabar(dicho = null, gesto = 'normal') { const L = lance; lance = null; espera = entre(...CALMA); if (L.coche) J.irse(L.coche); if (L.tipo === 'reto' && L.fase !== 'ofrece' && L.fase !== 'llega') J.rumbo(L.volver || null); if (dicho) di(L.quien, gesto, uno(DICHOS[dicho])); }
  function pasoLance(dt, S, m) {
    const L = lance; L.t += dt; const c = L.coche; if (!c) { if (L.t > 9) lance = null; return; } const d = dist(c);
    if (L.tipo === 'visita') { if (L.t > 2.6 && !L.dado) { L.dado = true; if (L.regalo === 'turbo') { yo.nitro = 1; yo.nitroSeco = false; enderezar(yo); J.avisar('Turbo lleno', 'bien', 1800); } if (L.regalo === 'ronda') { sonar(e, -.2); J.alCambiar(); J.avisar('Baja tu fama', 'bien', 1800); } if (L.atajo && !C.destino) { const [x, z] = L.atajo.p; J.rumbo({ id: 'soplo', clase: 'aviso', x, z, nombre: ATAJOS[L.atajo.a].nombre, color: '#ffc21a' }); } } if (L.t > DURA.visita) acabar(); return; }
    if (L.tipo === 'asalto') {
      const roto = S.some(x => x.tipo === 'roto' && x.coche === c); if (roto) { const n = cobra(pago(L.zona) * 2); J.avisar(`${L.nombre}, coche roto. +${miles(n)}`, 'bien', 3200); suena(.05); return acabar(null); }
      if (yo.dano.roto > 0 || (L.parado = yo.vel < 1.5 && d < 7 ? (L.parado || 0) + dt : 0) > 3.5) { const n = paga(Math.round(pago(L.zona) * .6 / 10) * 10); J.avisar(`${L.nombre} se cobra ${miles(n)}`, 'mal', 3200); return acabar('asaltoPierde', 'burla'); }
      L.lejos = d > 95 ? (L.lejos || 0) + dt : 0; if (L.lejos > 2 || L.t > DURA.asalto) { const n = cobra(Math.round(pago(L.zona) * .6 / 10) * 10); J.avisar(`${L.nombre} se rinde. +${miles(n)}`, 'bien', 3000); return acabar('asaltoGana', 'furia'); } return;
    }
    if (L.fase === 'ofrece') { if (!m.nitro) L.suelta = true; if (L.suelta && m.nitro && L.t > .6) { L.fase = 'cuenta'; L.t = 0; L.volver = C.destino; J.rumbo(L.meta); L.seg = 4; } else if (L.t > DURA.ofrece) acabar('retoNo', 'burla'); return; }
    if (L.fase === 'cuenta') { const s = Math.ceil(DURA.cuenta - L.t); if (s !== L.seg) { L.seg = s; J.contar(s > 0 ? String(s) : 'Ya'); } if (L.t >= DURA.cuenta) { L.fase = 'corre'; L.t = 0; J.papel(c, 'meta', L.meta, BANDAS[ZONAS_MAPA[L.zona].banda].nivel); } return; }
    const a = dist(L.meta), b = Math.hypot(c.x - L.meta.x, c.z - L.meta.z); if (a < 17 && a <= b) { const n = cobra(L.gana); J.avisar(`Ganas a ${L.nombre}. +${miles(n)}`, 'bien', 3200); suena(.04); return acabar('retoGana', 'sorpresa'); }
    if (b < 15 || L.t > DURA.reto || S.some(x => x.tipo === 'roto' && x.coche === yo)) { const n = paga(L.pierde); J.avisar(`Gana ${L.nombre}. Pagas ${miles(n)}`, 'mal', 3200); return acabar('retoPierde', 'burla'); }
  }

  const V = {
    get lance() { return lance; }, get caza() { return caza; }, /** Hay algo en marcha: ni tiendas, ni pruebas, ni escenas hasta que acabe */ get ocupada() { return !!caza || !!lance && lance.tipo !== 'visita' && lance.fase !== 'ofrece' && lance.fase !== 'llega'; }, get acompana() { return !!lance; },
    empezar, saleRonda, soltar() { if (lance) acabar(); }, cerrar() { viva = false; lance = caza = null; },
    /** Lo que hay que enseñar: { titulo, txt, f, mal } o null */
    letrero() {
      if (caza) return caza.pilla > .05 ? { titulo: '¡Muévete!', txt: 'Te están parando', f: caza.pilla, mal: true } : { titulo: 'La Ronda te sigue', txt: caza.pierde > .02 ? 'Los estás perdiendo' : 'Que no te vean', f: caza.pierde, bien: true };
      const L = lance; if (!L || !L.coche) return null; if (L.tipo === 'asalto') return { titulo: `${L.nombre} quiere revancha`, txt: 'Aguanta, escápate o rómpele el coche', f: L.t / DURA.asalto, mal: true };
      if (L.tipo === 'visita') return null; if (L.fase === 'ofrece') return { titulo: `Reto de ${L.nombre}: hasta ${L.donde}`, txt: `Turbo para aceptar. Ganas ${miles(L.gana)}, pierdes ${miles(L.pierde)}`, f: 1 - L.t / DURA.ofrece }; if (L.fase === 'corre') return { titulo: `Hasta ${L.donde}`, txt: `Llega antes que ${L.nombre}`, f: null }; return null;
    },
    /** libre: se puede empezar algo nuevo */
    paso(dt, S, m, libre) {
      // Fama: la da romper cosas, y se olvida con el tiempo
      let da = 0; for (const x of S) { if (x.tipo === 'rompe' && x.coche === yo) da += DA.romper * Math.min(3, x.piezas || 1); if (x.tipo === 'derrumbe' && x.coche === yo) da += DA.tumbar; if (x.tipo === 'choque' && x.fuerza > 4 && (x.a === yo || x.b === yo)) { const o = x.a === yo ? x.b : x.a; if (o.nombre === 'Tráfico') { da += DA.choque; if (x.fuerza > 7 && libre && tRonda < 0 && grado(e.fama) && az() < .3) giro = 1; } } }
      const guia = guiando(e); if (da && !guia) { quieto = 0; suena(Math.min(da, .05)); } else if (!caza && (quieto += dt) > 12 && e.fama > 0) { sumado += dt; if (sumado > 1) { sonar(e, -OLVIDO * sumado); sumado = 0; } }
      if (guia) return; if (caza) {
        const Q = caza; if (!Q.llega) return; let d = 999, ve = false; for (const c of Q.coches) { if (c.dano.roto > 0) { if (!c.apuntado) { c.apuntado = true; const n = cobra(120 * Q.grado); J.avisar(`Patrulla fuera. +${miles(n)}`, 'bien', 2200); suena(.05); } continue; } if (c.apuntado) continue; const q = dist(c); if (q < d) d = q; if (c.meVe) ve = true; }
        const que = yo.dano.roto > 0 && d < 45 ? 'pillado' : Q.paso(dt, yo.vel, d, ve); if (que) acabarRonda(que); return;
      }
      if (lance) return pasoLance(dt, S, m); if (!libre || yo.vel < 7) return; tRonda -= dt; const g = grado(e.fama); if (g && tRonda < 0 && (giro || az() < dt * .012 * g)) { giro = 0; saleRonda(); return; } giro = 0;
      if ((espera -= dt) > 0) return; espera = 6; if (C.destino && C.destino.clase !== 'aviso' && C.falta < 170 || C.trato.sitio) return; const Q = quienes(), peso = { asalto: Q.asalto.length ? 3 : 0, visita: Q.visita.length ? 2 : 0, reto: Q.reto.length ? 2.4 : 0 }, T = peso.asalto + peso.visita + peso.reto; if (!T) return; let q = az() * T; const tipo = Object.keys(peso).find(k => (q -= peso[k]) < 0) || 'reto'; empezar(tipo).catch(J.fallo || (() => {}));
    },
  };
  return V;
}

// Lo que pasa en la calle entre carrera y carrera: a quien has ganado viene a por la revancha, tu banda te echa una mano y cualquiera del Ranking te reta.
// Solo decide y lleva la cuenta. Traer coches, hablar y avisar lo hace quien lo usa, con lo que se le pasa en `J`.
import { CORREDOR_DE, rivalesDisponibles } from './ranking.js';
import { sumarRespeto } from './calle.js';
import { ATAJOS, lineaDe } from './atajos.js';
import { ganar } from './economia.js';
import { enderezar } from './danos.js';
import { guiando } from './primeros.js';
import { hipo } from './hipo.js';
import { tiendasDe } from './lugares.js';
import { abierto } from './camino.js';

const miles = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
// Lo que se dice. {p}: a dónde se corre
export const DICHOS = {
  asalto: ['¿Te acuerdas de mí? Yo de ti, todas las noches.', 'Vengo a por lo mío. Y a por tu parachoques.', 'Dijiste que cobrabas. Hoy cobro yo.', 'Qué calle tan estrecha para los dos.', 'Pagué la chapa. Ahora te la doblo.', 'Te he estado buscando. Y tengo muy mala memoria para olvidar.'],
  asaltoGana: ['¡Eso, corre! ¡Ya te cogeré!', 'Me quedo sin gasolina, no sin ganas.', 'Hoy no. Pero vivo aquí al lado.'], asaltoPierde: ['Estamos en paz. Bueno, casi.', 'Eso por lo que me cobraste.', 'Con esto me pago la grúa.'],
  reto: ['Te he visto desde el semáforo. ¿Hasta {p}?', 'Ese coche hace mucho ruido y corre poco. ¿{p}?', 'Una rápida, sin papeles. Hasta {p}.', 'Me debes la revancha. {p}, el primero que llegue.', '¿Tienes prisa? Yo también. A ver quién llega a {p}.'],
  retoGana: ['Vale. No se lo digas a nadie.', 'Toma, cuéntalo. Está todo.', '¿Dónde te has metido? ¡Si iba yo delante!'], retoPierde: ['Gracias por la gasolina.', 'La próxima, sal con el freno de mano quitado.', 'Llegué, aparqué y me dio tiempo a un café.'], retoNo: ['Otro día, entonces.', 'Ya decía yo que tanto ruido…'],
  turbo: ['Te sobra calle y te falta turbo. Toma del mío.', 'Ponte a mi lado un momento, que te relleno.', 'Se te oye la chapa suelta. Quieto, que esto es un minuto.'],
  atajo: ['Sigue la guía. Por ahí hay un sitio que no sale en los mapas.', 'Te marco una cosa que no enseño a cualquiera.', '¿Conoces {p}? Pues ya es hora.'], aviso: ['Ojo: {p} anda buscándote por esta zona.', 'Acabo de ver a {p}. Y no iba de paseo.'],
};
// Quien tiene algo suyo que decir en vez de lo de todos: [al llegar, al acabar]
export const SUYO = { asalto: { sira: ['Te he puesto a las ocho. Son las ocho.', 'Te cambio la cita al jueves.'] }, visita: { ayoze: ['Ponte a mi lado. Tengo un minuto antes del partido.', '¡Vete, que te meten gol!'] }, reto: { fayna: ['Hasta {p}. El pan se enfría.', 'Te guardo uno en la bolsa de papel.'] } };
export const DURA = { asalto: 32, ofrece: 9, cuenta: 3, reto: 110, visita: 9 }, CALMA = [140, 240]; // segundos

/**
 * J: { carrera, e, plano, traer(quien, papel, metros) -> promesa del coche, irse(coche), decir({quien, gesto, txt}), avisar(txt, clase, ms), rumbo(sitio o null), alCambiar(), azar }
 * quien: el nombre de alguien del Ranking
 */
export function crearVida(J0) {
  const J = { ...J0, traer: (...a) => J0.traer(...a).catch(q => { J0.fallo?.(q); return null; }) }; // si alguien no puede salir, la calle sigue
  const { carrera: C, e, plano: P } = J, az = J.azar || Math.random, yo = C.jugador, uno = L => L[Math.floor(az() * L.length)], entre = (a, b) => a + az() * (b - a);
  let espera = entre(...CALMA) * .6, lance = null, viva = true; const di = (quien, gesto, txt, cambia = {}) => J.decir({ quien, gesto, txt: txt.replace(/\{(p)\}/g, (_, k) => cambia[k] || '') });
  const dist = c => hipo(c.x - yo.x, c.z - yo.z), cobra = n => { ganar(e.bolsa, n); J.alCambiar(); return n; }, paga = n => { const d = Math.min(e.bolsa.dinero, n); e.bolsa.dinero -= d; J.alCambiar(); return d; };
  const pago = quien => Math.round(CORREDOR_DE[quien].bote * .32 / 10) * 10, respeta = n => { const r = sumarRespeto(e, n); return r ? ` · +${r} Respeto` : ''; };

  // --- Encuentros ---------------------------------------------------------------
  // Con ganas de revancha, los últimos a los que has ganado sin ficharlos. Retan los del Ranking que tienes a tiro, y no los líderes: esos, en su carrera
  const suyos = () => e.banda?.miembros || [], enfadados = () => Object.keys(e.ranking.vencidos).filter(id => CORREDOR_DE[id] && CORREDOR_DE[id].piso < 4 && !suyos().some(m => m.id === id)).slice(-6), quienes = () => ({
    asalto: enfadados(), visita: suyos().filter(m => m.id !== e.aliado && !m.mision).map(m => m.id),
    reto: e.pruebas ? rivalesDisponibles(e).filter(r => r.piso < 4 && !suyos().some(m => m.id === r.id)).slice(0, 8).map(r => r.id) : [],
  });
  /** Hasta dónde se corre: un sitio con nombre, ni muy cerca ni muy lejos */
  function lugar() {
    const L = tiendasDe(P).filter(s => abierto(e, s.tienda) && dist(s) > 380 && dist(s) < 1300).map(s => { const g = P.camino(yo.x, yo.z, s.x, s.z); let l = 0; for (let i = 1; i < g.length; i++) l += hipo(g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1]); return { s, l }; }).filter(q => q.l > 550 && q.l < 1900); return L.length ? uno(L) : null;
  }
  const corto = s => s.nombre.replace(/^(Gasolinera|Taller|Radio|Bar|Ferri|Escuela|Pinturas|Llantas|Neones)\b/, m => ({ Gasolinera: 'la gasolinera', Taller: 'el taller', Radio: 'Radio', Bar: 'el bar', Ferri: 'el ferri', Escuela: 'la escuela', Pinturas: 'Pinturas', Llantas: 'Llantas', Neones: 'Neones' })[m]).replace(/^La Explanada/, 'la Explanada').replace(/ del Muelle/, ' del muelle');
  async function empezar(tipo, id = null, regalo = null) {
    const gente = quienes()[tipo] || []; const quien = id || uno(gente); if (!quien || lance) return false; const Q = CORREDOR_DE[quien], L = lance = { tipo, quien, nombre: Q.nombre, t: 0, fase: 'llega', coche: null, regalo };
    if (tipo === 'reto') { const q = lugar(); if (!q) { lance = null; return false; } L.meta = q.s; L.donde = corto(q.s); L.gana = pago(quien); L.pierde = Math.round(L.gana * .4 / 10) * 10; }
    const c = await J.traer(quien, tipo === 'asalto' ? 'caza' : 'escolta', tipo === 'asalto' ? 46 : 24); if (!c) { if (lance === L) lance = null; return false; } if (!viva || lance !== L) { J.irse(c); return false; }
    L.coche = c; L.t = 0; L.fase = { asalto: 'corre', reto: 'ofrece', visita: 'habla' }[tipo]; L.suelta = false;
    if (tipo === 'asalto') { J.avisar(`¡${Q.nombre} viene a por ti!`, 'mal', 2600); di(quien, 'furia', SUYO.asalto[quien]?.[0] || uno(DICHOS.asalto)); }
    if (tipo === 'reto') di(quien, 'burla', SUYO.reto[quien]?.[0] || uno(DICHOS.reto), { p: L.donde });
    if (tipo === 'visita') {
      const malos = enfadados(), faltan = Object.keys(ATAJOS).filter(a => !e.atajos.includes(a)).map(a => { const l = lineaDe(P, a); return { a, p: l[0] }; }).filter(q => q.p && hipo(q.p[0] - yo.x, q.p[1] - yo.z) < 800);
      const O = [...(yo.nitro < .8 || yo.dano.total > .15 ? ['turbo', 'turbo'] : []), ...(faltan.length && !C.destino ? ['atajo', 'atajo'] : []), ...(malos.length ? ['aviso'] : [])]; L.regalo ||= O.length ? uno(O) : 'turbo';
      if (L.regalo === 'atajo') { if (faltan.length) L.atajo = uno(faltan); else L.regalo = 'turbo'; } if (L.regalo === 'aviso' && !malos.length) L.regalo = 'turbo'; di(quien, 'risa', L.regalo === 'turbo' && SUYO.visita[quien]?.[0] || uno(DICHOS[L.regalo]), { p: L.regalo === 'aviso' ? CORREDOR_DE[uno(malos)].nombre : L.atajo ? ATAJOS[L.atajo.a].nombre : '' });
    }
    return true;
  }
  function acabar(dicho = null, gesto = 'normal') { const L = lance; lance = null; espera = entre(...CALMA); if (L.coche) J.irse(L.coche); if (L.tipo === 'reto' && L.fase !== 'ofrece' && L.fase !== 'llega') J.rumbo(L.volver || null); const Q = L.quien, S = dicho === 'asaltoGana' ? SUYO.asalto[Q] : dicho === 'retoNo' ? SUYO.reto[Q] : null; if (dicho) di(Q, gesto, S?.[1] || uno(DICHOS[dicho])); }
  function pasoLance(dt, S, m) {
    const L = lance; L.t += dt; const c = L.coche; if (!c) { if (L.t > 9) lance = null; return; } const d = dist(c);
    if (L.tipo === 'visita') { if (L.t > 2.6 && !L.dado) { L.dado = true; if (L.regalo === 'turbo') { yo.nitro = 1; yo.nitroSeco = false; enderezar(yo); J.avisar('Turbo lleno', 'bien', 1800); } if (L.atajo && !C.destino) { const [x, z] = L.atajo.p; J.rumbo({ id: 'soplo', clase: 'aviso', x, z, nombre: ATAJOS[L.atajo.a].nombre, color: '#ffc21a' }); } } if (L.t > DURA.visita) { const S = L.regalo === 'turbo' && SUYO.visita[L.quien]; acabar(); if (S) di('polvo', 'risa', S[1]); } return; }
    if (L.tipo === 'asalto') {
      const roto = S.some(x => x.tipo === 'roto' && x.coche === c); if (roto) { const n = cobra(pago(L.quien) * 2); J.avisar(`${L.nombre}, coche roto. +${miles(n)}${respeta(6)}`, 'bien', 3200); return acabar(null); }
      if (yo.dano.roto > 0 || (L.parado = yo.vel < 1.5 && d < 7 ? (L.parado || 0) + dt : 0) > 3.5) { const n = paga(Math.round(pago(L.quien) * .6 / 10) * 10); J.avisar(`${L.nombre} se cobra ${miles(n)}`, 'mal', 3200); return acabar('asaltoPierde', 'burla'); }
      L.lejos = d > 95 ? (L.lejos || 0) + dt : 0; if (L.lejos > 2 || L.t > DURA.asalto) { const n = cobra(Math.round(pago(L.quien) * .6 / 10) * 10); J.avisar(`${L.nombre} se rinde. +${miles(n)}${respeta(3)}`, 'bien', 3000); return acabar('asaltoGana', 'furia'); } return;
    }
    if (L.fase === 'ofrece') { if (!m.nitro) L.suelta = true; if (L.suelta && m.nitro && L.t > .6) { L.fase = 'cuenta'; L.t = 0; L.volver = C.destino; J.rumbo(L.meta); L.seg = 4; } else if (L.t > DURA.ofrece) acabar('retoNo', 'burla'); return; }
    if (L.fase === 'cuenta') { const s = Math.ceil(DURA.cuenta - L.t); if (s !== L.seg) { L.seg = s; J.contar(s > 0 ? String(s) : 'Ya'); } if (L.t >= DURA.cuenta) { L.fase = 'corre'; L.t = 0; J.papel(c, 'meta', L.meta, CORREDOR_DE[L.quien].destreza); } return; }
    const a = dist(L.meta), b = hipo(c.x - L.meta.x, c.z - L.meta.z); if (a < 17 && a <= b) { const n = cobra(L.gana); if (e.calle) e.calle.retos++; J.avisar(`Ganas a ${L.nombre}. +${miles(n)}${respeta(6)}`, 'bien', 3200); return acabar('retoGana', 'sorpresa'); }
    if (b < 15 || L.t > DURA.reto || S.some(x => x.tipo === 'roto' && x.coche === yo)) { const n = paga(L.pierde); J.avisar(`Gana ${L.nombre}. Pagas ${miles(n)}`, 'mal', 3200); return acabar('retoPierde', 'burla'); }
  }

  const V = {
    get lance() { return lance; }, /** Hay algo en marcha: ni tiendas, ni pruebas, ni escenas hasta que acabe */ get ocupada() { return !!lance && lance.tipo !== 'visita' && lance.fase !== 'ofrece' && lance.fase !== 'llega'; }, get acompana() { return !!lance; },
    empezar, soltar() { if (lance) acabar(); }, cerrar() { viva = false; lance = null; },
    /** Lo que hay que enseñar: { titulo, txt, f, mal } o null */
    letrero() {
      const L = lance; if (!L || !L.coche) return null; if (L.tipo === 'asalto') return { titulo: `${L.nombre} quiere revancha`, txt: 'Aguanta, escápate o rómpele el coche', f: L.t / DURA.asalto, mal: true };
      if (L.tipo === 'visita') return null; if (L.fase === 'ofrece') return { titulo: `Reto de ${L.nombre}: hasta ${L.donde}`, txt: `Turbo para aceptar. Ganas ${miles(L.gana)}, pierdes ${miles(L.pierde)}`, f: 1 - L.t / DURA.ofrece }; if (L.fase === 'corre') return { titulo: `Hasta ${L.donde}`, txt: `Llega antes que ${L.nombre}`, f: null }; return null;
    },
    /** libre: se puede empezar algo nuevo */
    paso(dt, S, m, libre) {
      if (guiando(e)) return;
      if (lance) return pasoLance(dt, S, m); if (!libre || yo.vel < 7) return;
      if ((espera -= dt) > 0) return; espera = 6; if (C.destino && C.destino.clase !== 'aviso' && C.falta < 170 || C.trato.sitio) return; const Q = quienes(), peso = { asalto: Q.asalto.length ? 3 : 0, visita: Q.visita.length ? 2 : 0, reto: Q.reto.length ? 2.4 : 0 }, T = peso.asalto + peso.visita + peso.reto; if (!T) return; let q = az() * T; const tipo = Object.keys(peso).find(k => (q -= peso[k]) < 0) || 'reto'; empezar(tipo).catch(J.fallo || (() => {}));
    },
  };
  return V;
}

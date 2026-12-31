// La banda sonora de Rebufo, nota a nota. Composición propia: synthwave nocturno, rock industrial y drum & bass tocados por js/musica.js.
// tono: nota MIDI de la tónica. acordes: semitonos desde la tónica y tipo, uno por compás. Percusión: 16 pasos por compás; x fuerte, o flojo.
// bajo y riff: 0 tónica del acorde, 7 quinta, 8 octava, - largo. arpegio: qué nota del acorde. melodia: semitono/duración en dieciseisavos; un punto es silencio.
export const TIPOS = { m: [0, 3, 7], M: [0, 4, 7], 5: [0, 7, 12], s: [0, 5, 7], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11] };
export const TEMAS = {
  // Garaje / menú: noche oscura de taller, bajo analógico profundo y pulso contenido
  taller: { bpm: 98, tono: 45, bombea: .32, arm: 'manto', son: 'punteo', forma: 'AABA',
    acordes: { A: '0m7 8M7 5m7 7m', B: '3M7 8M7 5m7 0m7' },
    ritmo: { bombo: 'x.....o...x.....', palma: '....x.......x...', charles: 'o.o.x.o.o.o.x.o.', chacara: '......o.......o.' },
    bajo: ['bajo', '0-----..0---7-8-'], arpegio: ['punteo', '0...2...1...3...', 12],
    melodia: { A: './8 12/4 15/4 14/8 ./8 ./8 12/4 10/4 7/12 ./4', B: './4 15/6 14/6 12/8 ./8 ./4 10/6 12/6 7/12 ./4' } },
  // Paseo libre: synthwave nocturno de autopista, bombeo suave y pulso constante
  paseo: { bpm: 118, tono: 48, bombea: .52, arm: 'manto', son: 'guia', forma: 'AABBAC',
    acordes: { A: '0m 8M 10M 5m', B: '8M 10M 0m 7m', C: '5m 8M 10M 0m' },
    ritmo: { bombo: 'x...x...x...x...', caja: '....x.......x...', charles: 'o.x.o.x.o.x.o.x.', abierto: '..o...o...o...o.' },
    bajo: ['bajo', '0.8.0.8.0.8.0.7.', -12], arpegio: ['punteo', '0.2.1.2.0.3.2.1.', 12],
    melodia: { A: '12/8 15/4 14/4 12/12 ./4 10/8 12/4 14/4 7/12 ./4', B: '15/8 14/4 12/4 19/12 ./4 17/8 15/4 14/4 12/12 ./4' } },
  // Risco Vivo: rock-electro nocturno con guitarra rítmica seca y bajo con pegada
  risco: { bpm: 134, tono: 45, bombea: .40, arm: 'manto', son: 'guia', forma: 'AABBAC',
    acordes: { A: '0m 10M 8M 75', B: '5m 8M 10M 75', C: '8M 10M 0m 0m' },
    ritmo: { bombo: 'x..x..x...x.....', caja: '....x.......x..o', charles: 'x.oxx.oxx.oxx.ox', abierto: '..............x.' },
    bajo: ['rudo', '0.00..0.0.00.8.0', -12], riff: ['muda', '0..0..0.0..0.7..'], arpegio: ['punteo', '0.2.0.1.0.2.3.2.', 12],
    melodia: { A: '12/6 15/6 14/4 12/12 ./4 10/6 12/6 15/4 14/12 ./4', B: '17/6 15/6 14/4 12/8 10/8 15/6 14/6 12/4 19/12 ./4' } },
  // Bajamar: dark phonk / bajo pesado de puerto con metales graves
  bajamar: { bpm: 126, tono: 43, bombea: .48, arm: 'coro', son: 'guia', forma: 'AABA',
    acordes: { A: '0m 0m 8M 75', B: '5m 0m 8M 75' },
    ritmo: { bombo: 'x.....x...x....o', caja: '........x.......', charles: 'x.oxx.oxx.oxx.xx', chacara: '....o.......o..o' },
    bajo: ['rudo', '0--.0.0.--8.0.7.', 0], riff: ['guitarra', '0---------------'], golpes: ['metal', 'x.......x.......', 0], arpegio: ['timple', '0..2..1..2..3.2.', 12],
    melodia: { A: '24/6 27/6 26/4 24/12 ./4 27/6 24/6 20/4 22/12 ./4', B: '29/6 27/6 24/4 27/6 24/6 19/4 24/6 20/6 24/4 23/12 ./4' } },
  // Picón: rock industrial agresivo de volcán y motor a fondo
  picon: { bpm: 148, tono: 40, arm: 'coro', son: 'guia', forma: 'AABBAC',
    acordes: { A: '05 05 35 55', B: '85 105 05 05', C: '55 35 85 75' },
    ritmo: { bombo: 'x.x...x.x.x...x.', caja: '....x.......x...', charles: 'x.x.x.x.x.x.x.x.', tom: '.............ooo' },
    bajo: ['rudo', '0.0.0.0.0.0.0.0.', 0], riff: ['muda', '00.00.0.00.00.7.', 0], golpes: ['guitarra', '0-----..--0-----'], arpegio: ['punteo', '0.0.2.0.0.2.0.1.', 12],
    melodia: { A: '24/4 27/4 29/4 27/4 24/4 22/4 19/8 27/4 31/4 34/4 31/4 29/6 27/2 24/8', B: '32/4 31/4 27/8 34/4 32/4 29/8 31/6 27/2 24/8 ./8 24/2 27/2 29/2 30/2' } },
  // Brezo: drum & bass nocturno atmosférico entre la niebla
  brezo: { bpm: 162, tono: 46, bombea: .35, arm: 'coro', son: 'guia', forma: 'AABA',
    acordes: { A: '0m7 8M7 3M7 10M', B: '5m7 8M7 0m7 7m' },
    ritmo: { bombo: 'x.........x.....', caja: '....x.......x...', charles: 'x.xox.xox.xox.xo', chacara: '..o....o..o....o' },
    bajo: ['bajo', '0-------..0---8-', -12], arpegio: ['punteo', '0.2.3.2.1.2.0.2.', 12],
    melodia: { A: '15/8 14/4 12/4 19/12 ./4 15/8 17/4 19/4 14/12 ./4', B: '20/8 17/4 15/4 19/12 ./4 15/6 14/6 12/4 10/12 ./4' } },
  // Los Alisios: techno / cyberpunk rápido con bombeo duro y metales
  alisios: { bpm: 132, tono: 49, bombea: .72, arm: 'manto', son: 'guia', forma: 'AABBAC',
    acordes: { A: '0m 5m 8M 7m', B: '3M 10M 5m 0m', C: '8M 10M 0m 0m' },
    ritmo: { bombo: 'x...x...x...x...', palma: '....x.......x...', abierto: '..x...x...x...x.', charles: 'o.oxo.oxo.oxo.ox' },
    bajo: ['rudo', '..00..00..00..08', -12], golpes: ['metal', 'x..x..x.....x...', 0], arpegio: ['punteo', '0210321002103210', 12],
    melodia: { A: '12/6 15/6 14/4 12/6 8/6 5/4 12/6 15/6 20/4 19/12 ./4', B: '19/6 15/6 19/4 17/6 14/6 10/4 17/4 15/4 12/8 15/2 14/2 12/8 ./4' } },
  // Kilómetro Cero: darksynth / electro de alta velocidad
  cero: { bpm: 142, tono: 45, bombea: .55, arm: 'manto', son: 'guia', forma: 'AABBAC',
    acordes: { A: '0m 8M 10M 7m', B: '5m 0m 8M 10M', C: '8M 10M 0m 0m' },
    ritmo: { bombo: 'x...x...x...x..o', caja: '....x.......x...', charles: '..x...x...x...x.', abierto: '..............o.' },
    bajo: ['rudo', '0.8.0.8.0.8.0.8.', -12], riff: ['muda', '0..0..0..0..0.0.'], golpes: ['metal', 'x.......x.......', 0], arpegio: ['punteo', '0.1.2.3.4.3.2.1.', 12],
    melodia: { A: '24/4 27/4 31/8 32/6 31/2 27/8 29/4 26/4 22/8 26/6 24/2 22/8', B: '29/4 32/4 36/8 31/6 32/2 31/8 27/4 32/4 36/8 34/12 ./4' } },
  // Duelo al hilo: tensión industrial frigia a tope
  duelo: { bpm: 152, tono: 45, bombea: .45, arm: 'coro', son: 'guia', forma: 'AABA',
    acordes: { A: '0m 1M 0m 10m', B: '8M 10m 1M 0m' },
    ritmo: { bombo: 'x.....x.x.....x.', tambor: 'x..o..x.x..o..x.', caja: '....x.......x.oo', charles: 'x.x.x.x.x.x.x.x.', tom: '......o.....o..o' },
    bajo: ['rudo', '0.0..00.0.0..00.', -12], riff: ['muda', '0.0..00.0.0..00.'], arpegio: ['punteo', '00.022.211.122.2', 12],
    melodia: { A: '12/4 13/4 12/4 10/4 12/8 7/8 13/4 17/4 15/4 13/4 12/12 ./4', B: '20/4 19/4 17/4 15/4 12/8 13/8 17/4 13/4 12/4 10/4 12/12 ./4' } },
  // Ciudad Circuito: darksynth épico con guitarra pesada
  caldera: { bpm: 146, tono: 47, bombea: .50, arm: 'coro', son: 'guia', forma: 'AABBAC',
    acordes: { A: '0m 3M 8M 75', B: '5m 8M 1M 75', C: '0m 0m 8M 75' },
    ritmo: { bombo: 'x...x.x.x...x.x.', caja: '....x.......x...', tambor: 'x.....x.x.....xo', charles: 'x.x.x.x.x.x.x.x.' },
    bajo: ['rudo', '0.00.00.0.00.00.', -12], riff: ['muda', '0.00.00.0.00.00.', -12], golpes: ['guitarra', '0--------.0-----', -12], arpegio: ['punteo', '0120321001203210', 12],
    melodia: { A: '12/6 14/2 15/8 19/6 17/2 15/8 20/6 19/2 15/8 14/6 11/2 7/8', B: '17/4 20/4 24/8 20/6 19/2 15/8 17/4 13/4 8/8 11/4 14/4 19/8' } },
  // Polvo: drum & bass + industrial rock a 168 BPM
  polvo: { bpm: 168, tono: 45, bombea: .48, arm: 'coro', son: 'guia', forma: 'ABACBD',
    acordes: { A: '05 15 05 105', B: '55 15 85 05', C: '05 05 15 15', D: '55 105 15 05' },
    ritmo: { bombo: 'x.........x..x..', caja: '....x.......x..o', charles: 'x.xox.xox.xox.xx', abierto: '..o.......o.....', tom: '..............oo' },
    bajo: ['rudo', '0.00.0.00.00.0.0', -12], riff: ['muda', '0.00.0.00.00.0.0', 0], golpes: ['guitarra', '0------.--0-----', 0], arpegio: ['punteo', '0.2.1.0.2.3.2.1.', 12],
    melodia: { A: '12/4 13/4 16/4 17/4 16/8 13/8 17/4 20/4 19/4 17/4 13/8 12/8', B: '17/4 20/4 24/8 25/4 24/4 20/8 20/4 24/4 27/8 28/4 25/4 24/8', D: '29/6 27/2 24/8 25/4 22/4 17/8 20/4 17/4 13/8 16/4 13/4 12/8' } },
};
/** Pasa el texto a listas: una melodía es [paso, semitono, dura] */
const leeAcordes = s => s.split(' ').map(q => { const m = q.match(/^(\d+?)(m7|M7|[mMs5])$/); return { raiz: +m[1], notas: TIPOS[m[2]] }; });
const leeMelodia = s => { let p = 0; const L = []; for (const q of s.split(' ')) { const [n, d] = q.split('/'); if (n !== '.') L.push([p, +n, +d]); p += +d; } return { L, pasos: p }; };
export const preparar = T => ({ ...T, acordes: Object.fromEntries(Object.entries(T.acordes).map(([k, v]) => [k, leeAcordes(v)])), melodia: Object.fromEntries(Object.entries(T.melodia).map(([k, v]) => [k, leeMelodia(v)])) });
// Qué suena en cada carrera: el tema de su banda, y los suyos para el hilo, Ciudad Circuito y Polvo
export const BANDA = ['risco', 'bajamar', 'picon', 'brezo', 'alisios', 'cero'];
export function temaDe(P, circuito = '') { if (!P) { let n = 0; for (const c of circuito) n += c.charCodeAt(0); return BANDA[n % BANDA.length]; } return P.id === 'vuelta' ? 'polvo' : P.final ? 'caldera' : P.modo === 'duelo' ? 'duelo' : P.banda; }

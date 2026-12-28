// La banda sonora de Rebufo, nota a nota. Composición propia: la toca js/musica.js con los instrumentos de scripts/recursos/musica.py.
// tono: nota MIDI de la tónica. acordes: semitonos desde la tónica y tipo, uno por compás. Percusión: 16 pasos por compás; x fuerte, o flojo.
// bajo y riff: 0 tónica del acorde, 7 quinta, 8 octava, - largo. arpegio: qué nota del acorde. melodia: semitono/duración en dieciseisavos; un punto es silencio.
export const TIPOS = { m: [0, 3, 7], M: [0, 4, 7], 5: [0, 7, 12], s: [0, 5, 7], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11] };
export const TEMAS = {
  taller: { bpm: 92, tono: 50, aire: .22, arm: 'manto', son: 'timple', forma: 'AABA',
    acordes: { A: '0m7 5M 0m7 10M', B: '3M7 5M 10M 0m7' },
    ritmo: { bombo: 'x.....o...x.....', palma: '....o.......o...', maraca: 'o.x.o.x.o.x.o.x.', chacara: '......o..o....o.' }, bajo: ['bajo', '0.....0...7.8...'], arpegio: ['punteo', '0...2...1...2...', 12],
    melodia: { A: '12/3 15/3 17/2 19/4 17/2 15/2 17/3 14/3 12/2 9/4 ./4 12/3 15/3 17/2 19/2 22/4 19/2 17/3 14/3 10/2 12/6 ./2', B: '15/3 19/3 22/2 21/4 19/4 17/3 21/3 24/2 21/6 ./2 22/3 17/3 14/2 17/4 14/4 15/2 14/2 12/8 ./4' } },
  paseo: { bpm: 106, tono: 57, aire: .12, arm: 'manto', son: 'guia', forma: 'AABBAC',
    acordes: { A: '0M 10M 5M 0M', B: '9m 5M 0M 10M', C: '5M 0M 10M 10M' },
    ritmo: { bombo: 'x..o..x...x.....', palma: '....x.......x...', charles: 'o.x.o.x.o.x.o.x.', maraca: '..o...o...o...o.', chacara: '...o......o..o..' }, bajo: ['bajo', '0..0..8.0..7.8..', -12], arpegio: ['timple', '0.2.3.2.1.2.4.2.', 12],
    melodia: { A: '7/6 9/2 12/8 10/6 9/2 5/8 9/6 7/2 5/4 9/4 7/12 ./4', B: '12/4 16/4 14/4 12/4 9/4 12/4 9/8 7/4 12/4 14/4 16/4 14/12 ./4' } },
  risco: { bpm: 136, tono: 52, arm: 'manto', son: 'timple', forma: 'AABBAC',
    acordes: { A: '0m 10M 3M 5M', B: '0m 7m 10M 5M', C: '3M 5M 0m 0m' },
    ritmo: { bombo: 'x...x...x...x...', caja: '....x.......x..o', tambor: 'x..x..x...x..x..', charles: '..x...x...x...x.', chacara: 'x.oxo.xo.ox.o.xo' }, bajo: ['rudo', '0.00..0.0.00.8.0', -12], riff: ['muda', '0..0..0.0..0.0..'], arpegio: ['timple', '0121021201210212', 12],
    melodia: { A: '12/2 14/2 15/4 14/2 12/2 10/4 14/2 12/2 10/4 7/4 5/4 15/2 14/2 15/4 19/4 17/4 17/2 14/2 12/4 9/8', B: '19/4 17/2 15/2 14/4 15/4 14/4 10/4 7/8 17/2 14/2 10/4 14/4 17/4 21/4 17/4 14/8' } },
  bajamar: { bpm: 124, tono: 43, arm: 'coro', son: 'guia', forma: 'AABA',
    acordes: { A: '0m 0m 8M 10M', B: '5m 0m 8M 7M' },
    ritmo: { bombo: 'x.....x...x....o', palma: '........x.......', caja: '........x.....oo', tambor: '...x...o...x.o..', charles: 'x.oxx.oxx.oxx.xx' }, bajo: ['rudo', '0--.0.0.--8.0.7.', 0], riff: ['guitarra', '0---------------'], arpegio: ['punteo', '0..2..1..2..3.2.', 24],
    melodia: { A: '24/6 27/6 26/4 24/12 ./4 27/6 24/6 20/4 22/12 ./4', B: '29/6 27/6 24/4 27/6 24/6 19/4 24/6 20/6 24/4 23/12 ./4' } },
  picon: { bpm: 150, tono: 40, arm: 'coro', son: 'guia', forma: 'AABBAC',
    acordes: { A: '05 05 35 55', B: '85 105 05 05', C: '55 35 85 75' },
    ritmo: { bombo: 'x.x...x.x.x...x.', caja: '....x.......x...', charles: 'x.x.x.x.x.x.x.x.', tom: '.............ooo' }, bajo: ['rudo', '0.0.0.0.0.0.0.0.', 0], riff: ['muda', '00.00.0.00.00.7.', 0], golpes: ['guitarra', '0-----..--0-----'], arpegio: ['timple', '0.0.2.0.0.2.0.1.', 24],
    melodia: { A: '24/4 27/2 24/2 29/4 27/4 24/2 22/2 19/4 22/8 27/4 31/4 34/4 31/4 29/6 27/2 24/8', B: '32/4 31/4 27/8 34/4 32/4 29/8 31/6 27/2 24/8 ./8 24/2 27/2 29/2 30/2' } },
  brezo: { bpm: 132, tono: 49, arm: 'coro', son: 'guia', forma: 'AABA',
    acordes: { A: '0m7 8M7 3M 10M', B: '5m7 8M7 0m7 10M' },
    ritmo: { bombo: 'x..x......x.....', caja: '....x..o.o..x..o', charles: 'x.xxx.xox.xxx.xo', maraca: '..o...o...o...o.', tambor: 'o.....o.....o...' }, bajo: ['bajo', '0.....0...0..8..', -12], arpegio: ['punteo', '0123210201232102', 12],
    melodia: { A: '15/8 14/4 12/4 19/12 ./4 15/8 17/4 19/4 14/12 ./4', B: '20/8 17/4 15/4 19/12 ./4 15/6 14/6 12/4 10/12 ./4' } },
  alisios: { bpm: 128, tono: 54, arm: 'manto', son: 'guia', bombea: .7, forma: 'AABBAC',
    acordes: { A: '0m 5m 8M 7m', B: '3M 10M 5m 0m', C: '8M 10M 0m 0m' },
    ritmo: { bombo: 'x...x...x...x...', palma: '....x.......x...', abierto: '..x...x...x...x.', charles: 'o.oxo.oxo.oxo.ox' }, bajo: ['rudo', '..00..00..00..08', -12], golpes: ['metal', 'x..x..x.....x...', 0], arpegio: ['punteo', '0210321002103210', 12],
    melodia: { A: '12/6 15/6 14/4 12/6 8/6 5/4 12/6 15/6 20/4 19/12 ./4', B: '19/6 15/6 19/4 17/6 14/6 10/4 17/4 15/4 12/8 15/2 14/2 12/8 ./4' } },
  cero: { bpm: 142, tono: 45, arm: 'manto', son: 'guia', bombea: .45, forma: 'AABBAC',
    acordes: { A: '0m 8M 10M 7m', B: '5m 0m 8M 10M', C: '8M 10M 0m 0m' },
    ritmo: { bombo: 'x...x...x...x..o', caja: '....x.......x...', charles: '..x...x...x...x.', maraca: 'oxoxoxoxoxoxoxox' }, bajo: ['rudo', '0.8.0.8.0.8.0.8.', -12], riff: ['muda', '0..0..0..0..0.0.'], arpegio: ['punteo', '0.1.2.3.4.3.2.1.', 12],
    melodia: { A: '24/4 27/4 31/8 32/6 31/2 27/8 29/4 26/4 22/8 26/6 24/2 22/8', B: '29/4 32/4 36/8 31/6 32/2 31/8 27/4 32/4 36/8 34/12 ./4' } },
  duelo: { bpm: 152, tono: 50, arm: 'coro', son: 'timple', forma: 'AABA',
    acordes: { A: '0m 1M 0m 10m', B: '8M 10m 1M 0m' },
    ritmo: { bombo: 'x.....x.x.....x.', tambor: 'x.oxo.x.x.oxo.xo', caja: '....x.......x.oo', chacara: 'xoxoxoxxoxoxoxxo', tom: '......o.....o..o' }, bajo: ['rudo', '0.0..00.0.0..00.', -12], riff: ['muda', '0.0..00.0.0..00.'], arpegio: ['timple', '0000222211112222', 12],
    melodia: { A: '12/2 13/2 12/2 10/2 12/4 7/4 13/4 17/2 13/2 12/2 13/2 8/4 12/2 13/2 15/2 13/2 12/4 7/4 10/4 13/2 10/2 8/2 7/2 5/4', B: '20/4 19/2 17/2 15/4 12/4 13/2 15/2 17/2 13/2 10/8 17/4 13/2 12/2 13/4 8/4 12/8 7/4 ./4' } },
  caldera: { bpm: 146, tono: 47, arm: 'coro', son: 'guia', forma: 'AABBAC',
    acordes: { A: '0m 3M 8M 7M', B: '5m 8M 1M 7M', C: '0m 0m 8M 7M' },
    ritmo: { bombo: 'x...x.x.x...x.x.', caja: '....x.......x...', tambor: 'x..x..x.x..x..xo', charles: 'x.x.x.x.x.x.x.x.', chacara: '..o..o....o..o.o' }, bajo: ['rudo', '0.00.00.0.00.00.', -12], riff: ['muda', '0.00.00.0.00.00.', -12], golpes: ['guitarra', '0--------.0-----', -12], arpegio: ['timple', '0120321001203210', 12],
    melodia: { A: '12/6 14/2 15/8 19/6 17/2 15/8 20/6 19/2 15/8 14/6 11/2 7/8', B: '17/4 20/4 24/8 20/6 19/2 15/8 17/4 13/4 8/8 11/4 14/4 19/8' } },
  // El tema de Polvo: la escala de la isla vieja, el doble de deprisa y con todo encima
  polvo: { bpm: 164, tono: 50, arm: 'coro', son: 'guia', forma: 'ABACBD',
    acordes: { A: '0M 1M 0M 10m', B: '5m 1M 8M 0M', C: '0M 0M 1M 1M', D: '5m 10m 1M 0M' },
    ritmo: { bombo: 'x.x.x.x.x.x.x.x.', caja: '....x.......x..o', tambor: 'x..x..xox..x.xox', charles: 'x.xxx.xxx.xxx.xx', chacara: 'x.xox.xox.xox.xx', tom: '..............oo' }, bajo: ['rudo', '0.000.000.000.00', -12], riff: ['muda', '0.000.000.000.00', 0], golpes: ['guitarra', '0------.--0-----', 0], arpegio: ['timple', '0121024201210242', 12],
    melodia: { A: '12/4 13/2 16/2 17/4 16/4 13/4 17/2 20/2 17/8 19/4 17/2 16/2 13/4 12/4 10/4 13/2 10/2 8/8', B: '17/4 20/4 24/8 25/4 24/2 20/2 17/8 20/4 24/4 27/8 28/4 25/4 24/8', D: '29/6 27/2 24/8 25/4 22/4 17/8 20/4 17/4 13/8 16/4 13/4 12/8' } },
};
/** Pasa el texto a listas: una melodía es [paso, semitono, dura] */
const leeAcordes = s => s.split(' ').map(q => { const m = q.match(/^(\d+?)(m7|M7|[mMs5])$/); return { raiz: +m[1], notas: TIPOS[m[2]] }; });
const leeMelodia = s => { let p = 0; const L = []; for (const q of s.split(' ')) { const [n, d] = q.split('/'); if (n !== '.') L.push([p, +n, +d]); p += +d; } return { L, pasos: p }; };
export const preparar = T => ({ ...T, acordes: Object.fromEntries(Object.entries(T.acordes).map(([k, v]) => [k, leeAcordes(v)])), melodia: Object.fromEntries(Object.entries(T.melodia).map(([k, v]) => [k, leeMelodia(v)])) });
// Qué suena en cada carrera: el tema de su banda, y los suyos para el hilo, Ciudad Circuito y Polvo
export const BANDA = ['risco', 'bajamar', 'picon', 'brezo', 'alisios', 'cero'];
export function temaDe(P, circuito = '') { if (!P) { let n = 0; for (const c of circuito) n += c.charCodeAt(0); return BANDA[n % BANDA.length]; } return P.id === 'vuelta' ? 'polvo' : P.final ? 'caldera' : P.modo === 'duelo' ? 'duelo' : P.banda; }

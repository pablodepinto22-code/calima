import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cifras, crearTraductor, IDIOMA, queIdioma } from '../js/idioma.js';
import { IGUAL, INGLES } from '../js/ingles.js';
import { cadenas, textos } from '../scripts/textos.mjs';

const T = textos(), falta = new Set(), en = crearTraductor(INGLES, new Set([...IGUAL, 'Sol']), falta), huecos = t => [...t.matchAll(/\{\w+\}/g)].map(m => m[0]).sort().join();

test('todas las frases del juego tienen su traducción, y no sobra ninguna', () => {
  assert.deepEqual([...T.keys()].filter(t => !INGLES.has(t) && !IGUAL.has(t)), [], 'faltan en js/ingles.js');
  const suelta = [...INGLES.keys()].filter(t => !T.has(t)); assert.ok(suelta.length < 45, `sobran: ${suelta.slice(0, 20).join(' | ')}`);
});
test('cada traducción conserva los huecos y no deja español', () => {
  for (const [es, a] of INGLES) { assert.equal(huecos(a), huecos(es), es); assert.ok(a.trim(), es); }
  const nombres = new Set([...IGUAL].join(' ').split(/[^\p{L}]+/u)), raras = [...INGLES.values()].filter(a => (a.match(/\p{L}+/gu) || []).some(p => /[áéíóúñ]/i.test(p) && !nombres.has(p) && !/^(façades?|fiancé|Cernícalo|Colada|Perenquén|Español|árboles)$/.test(p)));
  assert.deepEqual(raras, []); assert.deepEqual([...INGLES.values()].filter(a => /[¿¡]|\b(el|los|las|una|para|con|pero|que)\b(?! )/.test(a)), []);
});
test('las frases con datos dentro se montan bien en inglés', () => {
  for (const [es, a] of [['Ganas 1.250 más.', 'You win 1,250 more.'], ['a 2,4 km', '2.4 km away'], ['a 350 m', '350 m away'], ['Móvil: Pixel 8, Android 15', 'Phone: Pixel 8, Android 15'], ['1,60 m', '1.60 m'], ['Cuesta de las Flores. Llevas 1 de 18', 'Cuesta de las Flores. You have 1 of 18'], ['Tu Cernícalo 16 sube un nivel de motor.', 'Your Cernícalo 16 goes up one level in engine.'],
    ['3 de 18 territorios, 2 coches, 5 de 43 atajos y 7.777 de dinero', '3 of 18 territories, 2 cars, 5 of 43 shortcuts and 7,777 in cash'], ['Destrozos: 12, y 3 al suelo.', 'Wrecked: 12, and 3 brought down.'], ['¡Sol, aparta esa chatarra!', 'Sol, move that heap of junk!'], ['Fayna, que le prepara el motor', 'Fayna, who tunes their engine'],
    ['60 FPS, 900 × 400, procesador 5 ms, pantalla 120 Hz, ahorro, calor 1', '60 FPS, 900 × 400, processor 5 ms, screen 120 Hz, saving power, heat 1'], ['Risco Vivo se rinde. Yaiza corre contigo y te deja su Alisio LM.', 'Risco Vivo surrenders. Yaiza races with you and leaves you the Alisio LM.']]) assert.equal(en(es), a);
});
test('lo que no hay que traducir se queda igual: el nombre del juego, el tuyo, los sitios y los relojes', () => { for (const t of ['Rebufo', 'Sol', 'Yaiza', 'Cuesta de las Flores', '0:01.25', '8/8', '', 'D 4', 'Zxcvb qwerty']) assert.equal(en(t), t); });
test('las cifras cambian de puntos y comas sin tocar relojes ni versiones', () => { for (const [a, b] of [['1.250', '1,250'], ['3,7', '3.7'], ['12.345.678', '12,345,678'], ['0:01.25', '0:01.25'], ['0.55', '0.55'], ['640', '640']]) assert.equal(cifras(a), b); });
test('el idioma lo pone el móvil hasta que se elige, y en español no se carga nada', () => {
  assert.equal(queIdioma(null, 'es-ES'), 'es'); assert.equal(queIdioma(null, 'ca'), 'es'); assert.equal(queIdioma(null, 'en-GB'), 'en'); assert.equal(queIdioma(null, 'de-DE'), 'en'); assert.equal(queIdioma('es', 'en-US'), 'es'); assert.equal(queIdioma('raro', 'es-MX'), 'es'); assert.equal(queIdioma(null, undefined), 'es');
  assert.equal(IDIOMA, 'es'); assert.match(readFileSync(new URL('../js/idioma.js', import.meta.url), 'utf8'), /if \(IDIOMA !== 'es'\) try \{\s*const \{ INGLES, IGUAL \} = await import/);
});
test('traducir no gasta tiempo de juego', () => { const t0 = performance.now(); for (let i = 0; i < 300; i++) en(`Llevas ${i} m a su lado`); assert.ok(performance.now() - t0 < 400); });
test('el extractor lee cadenas, plantillas y comentarios sin liarse', () => assert.deepEqual(cadenas("const a = 'uno'; // 'no'\nconst b = `dos ${x ? 'tres' : `${y} cuatro`} fin`, r = /['`]/g; /* 'tampoco' */ f(\"cinco\");"), ['uno', 'dos {0} fin', 'tres', '{0} cuatro', 'cinco']));

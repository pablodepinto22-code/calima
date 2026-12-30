import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { BORDADO, CALOTA, RIZOS, VISOR } from '../js/equipo-piloto.js';
import { hacerGente, leerGente, leerSombras } from '../js/gente.js';
import { microPiel } from '../js/retrato.js';
import { crearCareo } from '../js/careo.js';
import { PerspectiveCamera, Scene, Vector3 } from '../js/three.min.js';
import { crearPersona } from '../js/personas.js';

const fichero = nombre => readFileSync(new URL('../recursos/' + nombre, import.meta.url));
const modelos = new Map();
for (const id of ['guaci', 'tino', 'polvo', 'nira']) {
  const actor = crearPersona(id);
  modelos.set(id, actor.K.G);
  actor.soltar();
}
const datos = fichero('gente/gente.bin');

test('la piel comparte una textura periódica con relieve y distintos niveles de detalle', () => {
  const t = microPiel(), { data, width, height } = t.image;
  assert.equal(t, microPiel());
  assert.equal(data.length, width * height * 4);
  assert.ok(t.generateMipmaps);
  for (let k = 0; k < 4; k++) {
    const valores = new Set();
    for (let i = k; i < data.length; i += 4) valores.add(data[i]);
    assert.ok(valores.size > 64);
  }
});

test('los tres planos de diálogo conservan los ojos en pantalla en horizontal y vertical', () => {
  let frase = null;
  const careo = crearCareo(new Scene(), { suelo: () => 0, charla: () => frase });
  careo.base({ x: 0, y: 0, z: 0, rumbo: 0 });
  const a = careo.poner('guaci', 5, 1), b = careo.poner('polvo', 6, -1);
  for (const actor of [a, b, a]) {
    frase = { quien: actor.quien };
    careo.paso(.016);
    for (const asp of [16/9, 9/16]) {
      const cam = new PerspectiveCamera(35, asp, .05, 80);
      assert.ok(careo.camara(cam));
      cam.updateMatrixWorld();
      const p = actor.ojos(new Vector3()).project(cam);
      assert.ok(Math.abs(p.x) < .75 && Math.abs(p.y) < .75);
      assert.ok(cam.userData.focoActor > .6 && cam.userData.focoActor < 3);
    }
  }
  careo.quitar();
  assert.equal(careo.camara(new PerspectiveCamera()), false);
});

test('una copia sin sombras sigue montando los cuerpos sin oscurecerlos', async () => {
  assert.equal(await leerSombras(async () => { throw Error('sin conexión'); }), null);
  assert.equal(await leerSombras(async () => new Response('dañado')), null);
  await leerGente(datos);
  const { g } = hacerGente(modelos.get('nira'));
  const q = g.attributes.aQ;
  for (let i = 0; i < q.count; i++) assert.equal(q.getZ(i), 0);
  g.dispose();
});

test('mallas de cerca y de lejos usan los mismos datos de sombra, la visera y el bordado siguen al actor', async () => {
  const sombras = await leerSombras(async id => new Response(fichero(id)));
  assert.ok(sombras);
  await leerGente(datos, sombras);
  for (const [id, G] of modelos) for (const lejos of [false, true]) {
    const partes = [], { g } = hacerGente(G, lejos, partes);
    const { aQ, aH, position, normal, uv } = g.attributes;
    assert.equal(aQ.itemSize, 3);
    assert.equal(aQ.count, position.count);
    assert.equal(aH.count, position.count);
    for (const a of [aQ, aH, position, normal, uv]) assert.ok(a.array.every(Number.isFinite), id);
    const tipos = new Set();
    let max = 0;
    for (let i = 0; i < aQ.count; i++) {
      const tipo = aQ.getX(i), sombra = aQ.getZ(i);
      tipos.add(tipo);
      assert.ok(sombra >= 0 && sombra <= 1);
      max = Math.max(sombra, max);
      if (tipo === BORDADO) {
        assert.ok(uv.getX(i) >= 672/2048 && uv.getX(i) <= 768/2048);
        assert.ok(uv.getY(i) >= 1880/2048 && uv.getY(i) <= 1);
      }
    }
    assert.ok(max > .3, id);
    assert.equal(tipos.has(BORDADO), id !== 'polvo', id);
    assert.equal(tipos.has(VISOR), ['tino', 'polvo'].includes(id), id);
    assert.equal(tipos.has(CALOTA), id === 'polvo', id);
    assert.equal(tipos.has(RIZOS), id === 'guaci', id);
    const cara = partes.find(p => p.q === 'piel:cara');
    if (cara) {
      const tabla = sombras.de(G.real.cuerpo + '/piel:cara');
      assert.equal(tabla.length, cara.nv);
      for (let i = 0; i < cara.ord.length; i++) {
        assert.equal(Math.round(aQ.getZ(cara.b0 + i) * 255), tabla[cara.ord[i]]);
      }
    }
    g.dispose();
  }
});

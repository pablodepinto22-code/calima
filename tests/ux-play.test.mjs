import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { PerspectiveCamera } from '../js/three.min.js';
import { crearCamara } from '../js/camara.js';
import { sensorTrasero, RETROVISOR } from '../js/retrovisor.js';
import { TEMAS } from '../js/temas.js';
import { botonCercano, mandosTactiles } from '../js/entrada.js';

test('la cámara no se ladea al dar marcha atrás', () => {
  const cam = new PerspectiveCamera(60, 16 / 9, .25, 1000);
  const c = crearCamara(cam, { calma: true });
  const coche = { x: 0, y: 0, z: 0, rumbo: 0, vel: 10, vF: -10, vx: 0, vz: -10, aLong: 0, aLat: 0, giroVel: 0, volteo: null, trompo: 0, usandoNitro: false };
  const p = { x: 0, y: 0, z: 0, rumbo: 0, pend: 0 };
  c.saltar(coche);
  for (let i = 0; i < 90; i++) c.seguir(p, coche, null, 1 / 60);
  assert.ok(Math.abs(c.rumbo) < .05, `rumbo de cámara desviado en marcha atrás: ${c.rumbo}`);
});

test('las flechas fijas eligen bien izquierda y derecha sin moverse y mantienen tacto estable', () => {
  const botones = [
    { id: '-1', x: 70, y: 340, r: 44 },
    { id: '1', x: 175, y: 340, r: 44 },
  ];
  assert.equal(botonCercano(68, 342, botones, null, 88), '-1');
  assert.equal(botonCercano(178, 338, botones, null, 88), '1');
  // Histéresis ligera: un pequeño desvío mantiene pulsada la misma flecha
  assert.equal(botonCercano(124, 340, botones, '-1', 88), '-1');
  const izq = mandosTactiles({ giro: -1, gas: 1 });
  const der = mandosTactiles({ giro: 1, gas: 1 });
  assert.equal(izq.giro, -1);
  assert.equal(der.giro, 1);
  assert.equal(izq.gas, 1);

  // Pedales rectangulares de carreras: acelerador alto (.gas) y freno ancho (.freno)
  const pedales = [
    { id: 'gas', x: 790, y: 318, hw: 34, hh: 52, r: 34 },
    { id: 'freno', x: 690, y: 340, hw: 44, hh: 34, r: 34 },
    { id: 'turbo', x: 685, y: 268, hw: 30, hh: 30, r: 30 },
  ];
  assert.equal(botonCercano(790, 272, pedales, null), 'gas', 'parte alta del pedal de acelerador');
  assert.equal(botonCercano(652, 340, pedales, null), 'freno', 'borde izquierdo del pedal de freno ancho');
  assert.equal(botonCercano(685, 268, pedales, null), 'turbo', 'botón turbo sobre el freno');
  assert.equal(botonCercano(745, 340, pedales, 'gas'), 'gas', 'histéresis ligera al mantener gas');
});

test('sensorTrasero detecta coches detrás en el sector correcto (izquierda, centro, derecha)', () => {
  // rumbo = 0 -> delante +Z, detrás -Z, derecha -X, izquierda +X
  const yo = { x: 0, y: 0, z: 0, rumbo: 0, vel: 20, vF: 20, vx: 0, vz: 20, reversa: false, freno: 0, modelo: { largo: 4.4, alto: 1.3 } };
  const detrasCentro = { x: 0, y: 0, z: -10, vx: 0, vz: 26, modelo: { largo: 4.4 } };
  const r1 = sensorTrasero(yo, [yo, detrasCentro], null);
  assert.equal(r1.coche, true);
  assert.ok(r1.centro > .4, `esperaba alerta central, salió ${r1.centro}`);
  assert.ok(r1.dist > 4 && r1.dist < 7, `distancia esperada ~5.6 m, salió ${r1.dist}`);

  const detrasDerecha = { x: -2.4, y: 0, z: -9, vx: 0, vz: 25, modelo: { largo: 4.4 } };
  const r2 = sensorTrasero(yo, [yo, detrasDerecha], null);
  assert.ok(r2.der > r2.izq && r2.der > .3, `esperaba sector derecho activo: ${JSON.stringify(r2)}`);

  const detrasIzquierda = { x: 2.4, y: 0, z: -9, vx: 0, vz: 25, modelo: { largo: 4.4 } };
  const r3 = sensorTrasero(yo, [yo, detrasIzquierda], null);
  assert.ok(r3.izq > r3.der && r3.izq > .3, `esperaba sector izquierdo activo: ${JSON.stringify(r3)}`);

  const delante = { x: 0, y: 0, z: 12, vx: 0, vz: 20, modelo: { largo: 4.4 } };
  const r4 = sensorTrasero(yo, [yo, delante], null);
  assert.equal(r4.coche, false);
  assert.equal(r4.nivel, 0);
});

test('sensorTrasero detecta muros traseros al dar marcha atrás', () => {
  const yo = { x: 0, y: 0, z: 0, rumbo: 0, vel: 3, vF: -3, vx: 0, vz: -3, reversa: true, freno: 1, modelo: { largo: 4.4, alto: 1.3 } };
  // Muro transversal justo a 4.5 m detrás del centro (2.3 m detrás del paragolpes trasero)
  const caja = { x: 0, z: -5.2, c: 1, s: 0, hx: 6, hz: .6 };
  const plano = {
    altura: () => 0,
    cerca: (px, pz) => (Math.abs(pz - caja.z) < 3 ? [caja] : []),
  };
  const r = sensorTrasero(yo, [yo], { plano });
  assert.equal(r.obstaculo, true);
  assert.equal(r.atrasando, true);
  assert.ok(r.centro >= .75, `esperaba aviso fuerte de obstáculo cercano, salió ${r.centro}`);
  assert.ok(r.dist <= 3.5, `distancia al muro demasiado alta: ${r.dist}`);
  assert.equal(Object.keys(RETROVISOR)[0], 'siempre');
  assert.ok(RETROVISOR.auto && RETROVISOR.siempre && RETROVISOR.sensor && RETROVISOR.no);
});

test('la nueva banda sonora de carreras es íntegra, compacta y sin muestras corruptas', () => {
  const json = JSON.parse(readFileSync(new URL('../recursos/musica.json', import.meta.url), 'utf8'));
  const bin = readFileSync(new URL('../recursos/musica.bin', import.meta.url));
  assert.ok(bin.byteLength > 1e6 && bin.byteLength < 6e6, `tamaño inesperado de musica.bin: ${bin.byteLength}`);
  assert.ok(Object.keys(TEMAS).length >= 11);
  // Todos los temas tienen acordes y tempo de carreras modernas (>= 96 BPM)
  for (const [k, T] of Object.entries(TEMAS)) {
    assert.ok(T.bpm >= 96, `tema ${k} demasiado lento: ${T.bpm}`);
    assert.ok(T.acordes?.A?.trim().split(/\s+/).length >= 4, `tema ${k} sin acordes`);
  }
  assert.ok(TEMAS.paseo.acordes.A.startsWith('0m'), 'paseo debe ir en menor');
  const pcm = new Int16Array(bin.buffer, bin.byteOffset, bin.byteLength / 2);
  let pico = 0;
  for (let i = 0; i < pcm.length; i += 97) pico = Math.max(pico, Math.abs(pcm[i]));
  assert.ok(pico > 8000, 'el banco de música no debe estar casi en silencio');
  assert.ok(Object.keys(json.pistas).length >= 51, 'deben existir los instrumentos completos en musica.json');
});

test('las piezas de piel en sombra.bin no heredan manchas oscuras de mangas ni cuellos', () => {
  const raw = gunzipSync(readFileSync(new URL('../recursos/gente/sombra.bin', import.meta.url)));
  const len = raw.readUInt32LE(0);
  const { dir } = JSON.parse(raw.subarray(4, 4 + len).toString());
  const base = 4 + len;
  for (const [id, tope] of [
    ['media/piel:brazo', 25],
    ['media/piel:antebrazo', 15],
    ['media/piel:cuello', 25],
    ['media/piel:escote', 40],
    ['media/piel:oreja', 50],
    ['grande/piel:brazo', 25],
    ['tino/piel:brazo', 25],
  ]) {
    const [off, , n] = dir[id];
    const a = raw.subarray(base + off, base + off + n);
    let suma = 0;
    for (const v of a) suma += v;
    const media = suma / n;
    assert.ok(media < tope, `oclusión excesiva en ${id}: media ${media.toFixed(1)} (tope ${tope})`);
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { BORDADO, CALOTA, RIZOS, VISOR } from '../js/equipo-piloto.js';
import { hacerGente, leerGente, leerSombras, prepararGente } from '../js/gente.js';
import { crearCharla } from '../js/charla.js';
import { diccion } from '../js/diccion.js';
import { medidasCara, cargarTez } from '../js/tez.js';
import { MECHA } from '../js/mechas.js';
import { materialPrenda } from '../js/vestuario.js';
import { microPiel } from '../js/retrato.js';
import { crearCareo } from '../js/careo.js';
import { PerspectiveCamera, Scene, Vector3 } from '../js/three.min.js';
import { crearPersona } from '../js/personas.js';

const fichero = nombre => readFileSync(new URL('../recursos/' + nombre, import.meta.url));
const modelos = new Map();
for (const id of ['guaci', 'tino', 'polvo', 'nira', 'bentor', 'doramas']) {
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

test('la dicción sigue la frase, distingue vocales y vuelve a reposo al cortar', () => {
  const leer = t => { const voz = diccion(t, 2); return voz.situar(voz.tiempo / 2); };
  assert.ok(leer('¡Á').abre > leer('í').abre);
  assert.ok(leer('u').redonda > leer('e').redonda);
  assert.equal(leer('m').abre, 0);
  assert.deepEqual(leer('que'), leer('ke'));
  const voz = diccion('A…a', .8), t = voz.tiempo;
  assert.ok(t > 0 && t <= .52);
  assert.equal(voz.situar(t / 2).abre, 0);
  assert.ok(voz.situar(t * .1).abre > .7);
  assert.deepEqual(voz.situar(t), leer(''));
  assert.deepEqual(voz.situar(0), leer(''));
});

test('la radio comparte la pose de la frase visible y la libera al saltar y cortar', async () => {
  const nodos = { i: { replaceChildren() {} }, b: {}, span: {} };
  const caja = {
    querySelector: k => nodos[k], addEventListener() {}, style: { setProperty() {} },
    classList: { toggle() {}, add() {}, remove() {} },
  };
  let retrato;
  const radio = crearCharla(caja, {
    decirlo: texto => texto.replace('{nombre}', 'Á'),
    retratar: (_, quien, gesto, color, pose) => { retrato = pose; },
  });
  const fin = radio.contar([{ quien:'guaci', txt:'{nombre}' }, { txt:'Recuerdo' }, { quien:'tu', txt:'O' }]);
  assert.equal(retrato, radio.diccion);
  radio.paso(.065);
  assert.ok(retrato.abre > .75);
  const anterior = retrato;
  radio.saltar();
  assert.equal(radio.diccion, null);
  radio.saltar();
  assert.notEqual(retrato, anterior);
  assert.equal(retrato, radio.diccion);
  assert.equal(retrato.abre, 0);
  radio.callar();
  assert.equal(radio.diccion, null);
  assert.equal(await fin, false);
});

test('la selección de material distingue el cuerpo de la cazadora, solapas, camisa, pantalón y mono', () => {
  assert.equal(materialPrenda('cazadora',0,.6,.4),1);
  assert.equal(materialPrenda('cazadora',1,.6,.4),2);
  assert.equal(materialPrenda('cazadora',1,.78,.08),3);
  assert.equal(materialPrenda('cazadora',2,.6,.4),4);
  assert.equal(materialPrenda('monoF',0,.6,.4),5);
});

test('el primer plano conserva gestos y costuras, de lejos se retiran los mechones', async () => {
  await leerGente(datos);
  try {
    let anterior = 0;
    for (const nivel of [0,1,2]) {
      prepararGente(null, nivel === 2, nivel);
      for (const lejos of [false,true]) {
        const { g, filas, gestos } = hacerGente(modelos.get('nira'),lejos);
        const { position, aQ, aG, aCanto } = g.attributes;
        for (const attr of Object.values(g.attributes)) {
          assert.equal(attr.count,position.count);
          assert.ok(attr.array.every(Number.isFinite));
        }
        assert.ok(g.index.array.every(i=>i<position.count));
        assert.ok(aG.array.every(i=>Number.isInteger(i) && i>=-1 && i<filas*gestos.image.width));
        assert.ok(gestos.image.data.every(Number.isFinite));
        assert.equal(aCanto.itemSize,1);
        assert.ok(aCanto.array.includes(0) && aCanto.array.includes(255));
        assert.equal(aQ.array.some((x,i)=>i%3===0 && x===MECHA), !lejos && nivel>0);
        const tris = g.index.count/3;
        assert.ok(tris < (lejos ? 18000 : 85000));
        if (!lejos) { assert.ok(tris>anterior); anterior=tris; }
        g.dispose();
      }
    }
  } finally { prepararGente(null,false); }
});

test('las medidas de la tez respetan la altura de ojos, nariz y boca y el casco no carga piel extra', () => {
  for (const [id, G] of modelos) {
    const { carta, hitos, fichero: nombre } = medidasCara(G);
    const [x,y,radio,alto] = carta, [ojo,nariz,boca] = hitos;
    const png = fichero('gente/'+nombre);
    const w=png.readUInt32BE(16), h=png.readUInt32BE(20);
    assert.equal(w,1254);
    assert.equal(h,1254);
    assert.ok(x-radio>0 && x+radio<w && y>0 && y+alto<h, id);
    assert.ok(ojo>nariz && nariz>boca, id);
    assert.equal(nombre, G.real.cuerpo==='bentor'?'bentor.png':'pigmentos.png');
  }
  assert.equal(cargarTez(modelos.get('polvo'),()=>assert.fail('petición de piel bajo el casco'),true),null);
});

test('la barba de Bentor y Doramas sigue la cara y desaparece su geometría de lejos', async () => {
  await leerGente(datos);
  try {
    prepararGente(null,true,2);
    for(const id of ['bentor','doramas']) for(const lejos of [false,true]) {
      const partes=[], { g, filas, gestos } = hacerGente(modelos.get(id),lejos,partes);
      const { aQ, aG, position, normal }=g.attributes;
      assert.ok(!partes.some(p=>p.q==='barba:larga'));
      let raices=0;
      for(let i=0;i<position.count;i++) {
        if(aQ.getX(i)!==MECHA || aG.getX(i)<0)continue;
        assert.ok(aG.getX(i)<filas*gestos.image.width);
        raices++;
      }
      assert.ok(lejos?raices===0:raices>3000, id);
      assert.ok(position.array.every(Number.isFinite) && normal.array.every(Number.isFinite));
      assert.ok(g.index.count/3 < (lejos ? 18000 : 85000));
      g.dispose();
    }
  } finally { prepararGente(null,false); }
});

test('el material de los actores no usa ningún uniforme que no esté declarado', async () => {
  const lee = async f => (await import('node:fs')).readFileSync(new URL('../js/' + f, import.meta.url), 'utf8'), P = await lee('personas.js'), T = [P, await lee('retrato.js'), await lee('tez.js'), await lee('vestuario.js'), await lee('materiales.js'), await lee('pbr.js')].join('\n');
  const hay = new Set([...T.matchAll(/uniform\s+(?:highp\s+|mediump\s+)?\w+\s+([^;]+);/g)].flatMap(m => m[1].split(',').map(q => q.trim().replace(/\[.*/, ''))));
  const parches = P.match(/fPars: GLSL_FOTO \+ LUZ, albedo: '([^']+)', emision: '([^']+)'/); assert.ok(parches); for (const u of (parches[1] + parches[2]).match(/\bu[A-Z]\w*/g) || []) assert.ok(hay.has(u), u);
});

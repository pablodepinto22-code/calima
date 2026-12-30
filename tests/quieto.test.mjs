import test from 'node:test';
import assert from 'node:assert/strict';
import { BufferAttribute, BufferGeometry, Group, Mesh } from '../js/three.min.js';
import { aquietar, gemelo } from '../js/quieto.js';
import { crearBajocoche, HAZ, NEON, SOMBRA } from '../js/bajocoche.js';

test('el mundo quieto se coloca una vez, y lo que tiene movimiento propio sigue moviéndose', () => {
  const g = new Group(), casa = new Mesh(), barrio = new Group(), foco = new Mesh(); casa.matrixAutoUpdate = barrio.matrixAutoUpdate = false; casa.position.x = 4; casa.updateMatrix(); barrio.add(foco); g.add(casa, barrio); aquietar(g);
  g.updateMatrixWorld(); assert.equal(casa.matrixWorld.elements[12], 4); foco.position.x = 7; g.updateMatrixWorld(); assert.equal(foco.matrixWorld.elements[12], 7);
  const nueva = new Mesh(); nueva.matrixAutoUpdate = false; nueva.position.x = 9; nueva.updateMatrix(); g.add(nueva); g.updateMatrixWorld(); assert.equal(nueva.matrixWorld.elements[12], 9, 'lo que se añade después también se coloca');
});
test('solo se da por fija la malla que está en el origen y no se mueve', () => {
  const g = new Group(), pon = f => { const m = new Mesh(new BufferGeometry()); m.matrixAutoUpdate = false; f?.(m); g.add(m); return m; };
  const casa = pon(), corrida = pon(m => m.matrix.setPosition(3, 0, 0)), viva = pon(m => { m.matrixAutoUpdate = true; }), avisa = pon(m => { m.onBeforeRender = () => {}; }), tinte = pon(m => m.geometry.setAttribute('color', new BufferAttribute(new Float32Array(4), 4)));
  aquietar(g); g.updateMatrixWorld(); assert.equal(casa.fija, 0); for (const m of [corrida, viva, avisa]) assert.equal(m.fija, undefined); assert.equal(tinte.fija, 1, 'el color con alfa pide otro programa');
});
test('lo que dejan los coches en el suelo sale en una orden: primero las luces y encima las sombras', () => {
  const B = crearBajocoche(), coche = (luz, visible = true) => ({ m: { raiz: Object.assign(new Group(), { visible }), suelo(pon, luces) { if (!luces) pon(this.raiz.matrix, SOMBRA, 3, 5, 0, 0, 0, 0, 0); else for (const q of luz) pon(this.raiz.matrix, q, 4, 6, 0, 0, 1, 1, 1); } } });
  B.actualizar([coche([NEON]), coche([NEON, HAZ]), coche([HAZ], false)]); const T = B.malla.geometry.attributes.iTono.array; assert.equal(B.malla.count, 5); assert.deepEqual([3, 7, 11, 15, 19].map(i => T[i]), [NEON, NEON, HAZ, SOMBRA, SOMBRA]);
  B.actualizar([]); assert.equal(B.malla.visible, false); B.actualizar(Array.from({ length: 40 }, () => coche([NEON, HAZ]))); assert.ok(B.malla.count <= 64, 'no se sale de su sitio');
});
test('un material gemelo conserva sus retoques sin compartir programa en marcha', () => {
  const m = new Mesh().material; m.onBeforeCompile = () => {}; m.customProgramCacheKey = () => 'x'; const n = gemelo(m); assert.notEqual(n, m); assert.equal(n.onBeforeCompile, m.onBeforeCompile); assert.equal(n.customProgramCacheKey(), 'x');
});

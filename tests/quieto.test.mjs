import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Mesh } from '../js/three.min.js';
import { aquietar, gemelo } from '../js/quieto.js';

test('el mundo quieto se coloca una vez, y lo que tiene movimiento propio sigue moviéndose', () => {
  const g = new Group(), casa = new Mesh(), barrio = new Group(), foco = new Mesh(); casa.matrixAutoUpdate = barrio.matrixAutoUpdate = false; casa.position.x = 4; casa.updateMatrix(); barrio.add(foco); g.add(casa, barrio); aquietar(g);
  g.updateMatrixWorld(); assert.equal(casa.matrixWorld.elements[12], 4); foco.position.x = 7; g.updateMatrixWorld(); assert.equal(foco.matrixWorld.elements[12], 7);
  const nueva = new Mesh(); nueva.matrixAutoUpdate = false; nueva.position.x = 9; nueva.updateMatrix(); g.add(nueva); g.updateMatrixWorld(); assert.equal(nueva.matrixWorld.elements[12], 9, 'lo que se añade después también se coloca');
});
test('un material gemelo conserva sus retoques sin compartir programa en marcha', () => {
  const m = new Mesh().material; m.onBeforeCompile = () => {}; m.customProgramCacheKey = () => 'x'; const n = gemelo(m); assert.notEqual(n, m); assert.equal(n.onBeforeCompile, m.onBeforeCompile); assert.equal(n.customProgramCacheKey(), 'x');
});

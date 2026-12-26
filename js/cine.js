// Cinemáticas con el propio juego: tomas seguidas, cada una con su cámara. Ni vídeos ni nada pregrabado.
const mez = (a, b, k) => a + (b - a) * k, suave = k => k * k * (3 - 2 * k);
const env = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Dónde está un coche ahora mismo, entre dos pasos de la física */
export const donde = (c, f = 1) => ({ x: mez(c.xa ?? c.x, c.x, f), y: mez(c.ya ?? c.y, c.y, f), z: mez(c.za ?? c.z, c.z, f), rumbo: (c.ra ?? c.rumbo) + env(c.rumbo - (c.ra ?? c.rumbo)) * f });
/** Cámara alrededor de un coche. de, a: { a: ángulo desde el morro, h: altura, d: distancia, fov, m: altura a la que mira } */
export const giro = (cual, de, a = de) => (cam, k, f) => {
  const c = cual(); if (!c) return; const p = donde(c, f), q = suave(k), v = n => mez(de[n] ?? { fov: 42, m: .7 }[n], a[n] ?? { fov: 42, m: .7 }[n], q), an = p.rumbo + v('a');
  cam.position.set(p.x + Math.sin(an) * v('d'), p.y + v('h'), p.z + Math.cos(an) * v('d')); lente(cam, v('fov')); cam.lookAt(p.x, p.y + v('m'), p.z);
};
const lente = (cam, fov) => { const n = fov + (cam.aspect < 1 ? 16 : 0); if (Math.abs(cam.fov - n) > .01) { cam.fov = n; cam.updateProjectionMatrix(); } };

export function crearCine(poner) { // poner(f): da la cámara a la toma, o null para devolverla
  let L = [], i = -1, t = 0, fin = null, f = 1;
  const camara = cam => L[i]?.camara(cam, Math.min(1, t / L[i].dura), f);
  const pasar = () => { L[i]?.paso?.(1, 0); /* aunque se salte, acaba donde debía */ L[i]?.alAcabar?.(); i++; t = 0; if (i >= L.length) { const q = fin; L = []; i = -1; fin = null; poner(null); q?.(); return; } L[i].alEmpezar?.(); };
  return {
    get activo() { return i >= 0; }, get toma() { return i; },
    /** tomas: [{ dura, camara, alEmpezar, alAcabar, paso(k, dt) }]. Se cumple cuando acaba la última */
    rodar(tomas) { return new Promise(q => { L = tomas; i = -1; fin = q; pasar(); poner(camara); }); },
    paso(dt, alfa = 1) { if (i < 0) return; f = alfa; t += dt; L[i].paso?.(Math.min(1, t / L[i].dura), dt); if (t >= L[i].dura) pasar(); },
    /** Pasa a la siguiente toma, si no es de las que esperan a que alguien acabe de hablar */
    saltar() { if (i >= 0 && L[i].dura < 1e3) pasar(); },
    cortar() { while (i >= 0) pasar(); },
  };
}

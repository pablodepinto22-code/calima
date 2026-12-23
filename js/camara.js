// Cámara de persecución con muelle, de capó, cinemática y de presentación.
import { alturaEn } from './trazado.js';

const env = a => Math.atan2(Math.sin(a), Math.cos(a)), mez = (a, b, f) => a + (b - a) * f, ac = (v, a, b) => Math.min(b, Math.max(a, v));
export const VISTAS = ['cerca', 'lejos', 'capo'];

export function crearCamara(cam, { calma = false } = {}) {
  const e = { rumbo: 0, vista: 0, fov: 62, sacudida: 0, y: null, dist: 0, lado: 0, atras: false, t: 0 };
  return Object.assign(e, {
    saltar(c) { e.rumbo = c.rumbo; e.y = null; e.dist = 0; e.lado = 0; },
    golpear(f) { e.sacudida = Math.min(1, e.sacudida + f); },
    // p: posición ya interpolada del coche { x, y, z, rumbo }
    seguir(p, c, t, dt) {
      e.t += dt;
      const k = ac(c.vel / 75, 0, 1.2), der = c.vel > 6 ? env(Math.atan2(c.vx, c.vz) - p.rumbo) : 0;
      const quiere = p.rumbo + der * .42 + (e.atras ? Math.PI : 0);
      e.rumbo = e.atras ? quiere : e.rumbo + env(quiere - e.rumbo) * (1 - Math.exp(-dt * (5.2 + k * 4)));
      const nitro = c.usandoNitro ? 1 : 0;
      e.dist = mez(e.dist, (c.aLong || 0) * .030 + nitro * .55, 1 - Math.exp(-dt * 3.2));
      e.lado = mez(e.lado, ac(c.aLat * .018, -.4, .4), 1 - Math.exp(-dt * 3));
      const s = Math.sin(e.rumbo), q = Math.cos(e.rumbo);
      e.sacudida = Math.max(0, e.sacudida - dt * 2.4);
      const viv = calma ? 0 : 1, am = viv * (e.sacudida ** 2 * .34 + k * k * .009 + nitro * .014), tz = e.t * 31;
      const sx = (Math.sin(tz * 1.1) + Math.sin(tz * 2.3)) * am * .5, sy = (Math.sin(tz * 1.7 + 1) + Math.sin(tz * 2.9)) * am * .5;
      let fov;
      if (VISTAS[e.vista] === 'capo') {
        const f = e.atras ? -1.9 : .35, h = e.atras ? 1.5 : 1.16;
        cam.position.set(p.x + Math.sin(p.rumbo) * f, p.y + h + sy * .5, p.z + Math.cos(p.rumbo) * f);
        cam.lookAt(p.x + s * 20, p.y + h - .35 + p.pend * 20 * (e.atras ? -1 : 1), p.z + q * 20);
        fov = 66 + k * 16 + nitro * 5;
      } else {
        const lejos = VISTAS[e.vista] === 'lejos', D = (lejos ? 7.4 : 5.25) + e.dist + k * .35, h = lejos ? 2.35 : 1.62;
        const x = p.x - s * D - q * (e.lado + sx), z = p.z - q * D + s * (e.lado + sx);
        const suelo = p.y - p.pend * D * (e.atras ? -1 : 1);
        const y = Math.max(suelo, p.y - 1.6) + h;
        e.y = e.y === null ? y : mez(e.y, y, 1 - Math.exp(-dt * 14));
        cam.position.set(x, e.y + sy, z);
        cam.lookAt(p.x + s * 5 - q * e.lado * .4, p.y + .92 + p.pend * 3.2 * (e.atras ? -1 : 1), p.z + q * 5 + s * e.lado * .4);
        fov = 57 + k * 19 + nitro * 7;
      }
      if (cam.aspect < 1) fov += 14;
      e.fov = mez(e.fov, fov, 1 - Math.exp(-dt * 5));
      cam.rotateZ(ac(-c.giroVel * .018 * k, -.05, .05) * viv);
      if (Math.abs(cam.fov - e.fov) > .01) { cam.fov = e.fov; cam.updateProjectionMatrix(); }
    },
    // Vuelo de presentación alrededor del coche parado
    presentar(p, dt, fase) {
      e.t += dt;
      const a = calma ? 2.45 : 2.45 + Math.sin(e.t * .11) * .75, D = (cam.aspect < 1 ? 7.6 : 5.6) + Math.sin(e.t * .17) * .5, h = .92 + .30 * Math.sin(e.t * .13 + 1);
      const f = p.rumbo + a + Math.PI + (fase || 0);
      cam.position.set(p.x + Math.sin(f) * -D, p.y + h, p.z + Math.cos(f) * -D);
      cam.lookAt(p.x, p.y + .62, p.z);
      const fov = cam.aspect < 1 ? 50 : 40; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } e.fov = fov;
    },
    alturaSegura: (t, s, d) => alturaEn(t, s, d),
  });
}

// Cámara de persecución con muelle, de capó, cinemática y de presentación.
import { alturaEn } from './trazado.js';

// Muelle sin rebote: llega sin pasarse y arranca sin golpe. Vale para cualquier duración del fotograma
const muelle = (e, k, v, meta, w, dt, dif = meta - e[k]) => { const x = w * dt, f = 1 / (1 + x + .48 * x * x + .235 * x * x * x), d = -dif, q = (e[v] + w * d) * dt; e[v] = (e[v] - w * q) * f; e[k] = e[k] + dif + (d + q) * f; };
const env = a => Math.atan2(Math.sin(a), Math.cos(a)), mez = (a, b, f) => a + (b - a) * f, ac = (v, a, b) => Math.min(b, Math.max(a, v));
export const VISTAS = ['cerca', 'lejos', 'capo'];

export function crearCamara(cam, { calma = false } = {}) {
  const e = { orbita: null, rumbo: 0, vr: 0, vy: 0, py: null, trepa: 0, cuesta: 0, asoma: 0, va: 0, vista: 0, fov: 62, sacudida: 0, mira: .92, y: null, dist: 0, lado: 0, atras: false, t: 0 };
  return Object.assign(e, {
    saltar(c) { e.rumbo = c.rumbo; e.vr = e.vy = e.asoma = e.va = 0; e.y = e.py = null; e.trepa = e.cuesta = 0; e.dist = 0; e.lado = 0; e.t = 0; e.fov = VISTAS[e.vista] === 'capo' ? 66 : 55; if (cam.aspect < 1) e.fov += 14; cam.fov = e.fov; cam.updateProjectionMatrix(); },
    golpear(f) { e.sacudida = Math.min(1, e.sacudida + f); },
    // p: posición ya interpolada del coche { x, y, z, rumbo }
    seguir(p, c, t, dt) {
      e.t += dt;
      const k = ac(c.vel / 75, 0, 1.2), der = c.vel > 6 ? env(Math.atan2(c.vx, c.vz) - p.rumbo) : 0;
      const loco = !!c.volteo || c.trompo > .05; e.firme = loco ? 0 : Math.min(1, (e.firme ?? 1) + dt * 1.1); // con el coche dando vueltas, la cámara no las da con él; después vuelve detrás poco a poco
      const quiere = loco && !e.atras ? e.rumbo : p.rumbo + der * .42 + (e.atras ? Math.PI : 0);
      if (e.atras) { e.rumbo = quiere; e.vr = 0; } else muelle(e, 'rumbo', 'vr', quiere, (15 + k * 4) * (.22 + .78 * e.firme), dt, env(quiere - e.rumbo));
      // Mira un poco hacia donde va la carretera, antes de llegar a la curva
      let gira = 0; if (t?.curva && !t.paseo && !c.perdido && !e.atras) { const V = c.via || t, i = c.via ? c.iv : c.i, n = Math.round((10 + c.vel * .75) / V.paso), cierra = !c.via; for (let q = 2; q <= n; q += 2) { const j = cierra ? (i + q) % V.n : Math.min(V.n - 1, i + q); gira += (V.curva?.[j] || 0) * V.paso * 2; } }
      muelle(e, 'asoma', 'va', ac(gira * .16, -.13, .13) * ac(c.vel / 20, 0, 1), 3.4, dt);
      const nitro = c.usandoNitro ? 1 : 0;
      e.dist = mez(e.dist, (c.aLong || 0) * .030 + nitro * .55, 1 - Math.exp(-dt * 3.2));
      e.lado = mez(e.lado, ac(c.aLat * .018, -.4, .4), 1 - Math.exp(-dt * 3));
      const s = Math.sin(e.rumbo), q = Math.cos(e.rumbo);
      e.sacudida = Math.max(0, e.sacudida - dt * 2.4);
      const viv = calma ? 0 : 1, am = viv * (e.sacudida ** 2 * .34 + k * k * .0035 + nitro * .009), tz = e.t * 31;
      const sx = (Math.sin(tz * 1.1) + Math.sin(tz * 2.3)) * am * .5, sy = (Math.sin(tz * 1.7 + 1) + Math.sin(tz * 2.9)) * am * .5;
      let fov; const vista = c.volteo ? 'cerca' : VISTAS[e.vista];
      if (vista === 'capo') { e.y = null;
        const f = e.atras ? -1.9 : .35, h = e.atras ? 1.5 : 1.16;
        cam.position.set(p.x + Math.sin(p.rumbo) * f, p.y + h + sy * .5, p.z + Math.cos(p.rumbo) * f);
        cam.lookAt(p.x + s * 20, p.y + h - .35 + p.pend * 20 * (e.atras ? -1 : 1), p.z + q * 20);
        fov = 66 + k * 16 + nitro * 5;
      } else {
        const lejos = vista === 'lejos', D = (lejos ? 7.4 : cam.aspect < 1 ? 6.3 : 4.4) + e.dist + k * .30, h = lejos ? 2.35 : 1.50, baja = lejos ? 0 : .56; // de cerca el coche llena un tercio de la pantalla y se mira algo hacia abajo: el horizonte queda alto y se ve más carretera
        const x = p.x - s * D - q * (e.lado + sx), z = p.z - q * D + s * (e.lado + sx);
        // El muelle de la altura llega tarde: subiendo deprisa la cámara se quedaba baja y el coche tapaba la carretera. Se le suma lo que se retrasa y, cuesta arriba, sube un poco más
        const pend = p.pend * (e.atras ? -1 : 1), sube = e.py === null || !(dt > 0) ? 0 : ac((p.y - e.py) / dt, -18, 18); if (dt > 0 || e.py === null) e.py = p.y;
        e.trepa = mez(e.trepa, sube, 1 - Math.exp(-dt * 9)); e.cuesta = mez(e.cuesta, ac(pend, 0, .3), 1 - Math.exp(-dt * 4));
        const suelo = p.y - pend * D, y = Math.max(suelo, p.y - 1.6) + h + e.cuesta * 3.4 + Math.max(e.trepa * .1, e.trepa * .03); // cuesta abajo, quedarse alta viene bien: se ve más
        if (e.y === null) { e.y = y; e.vy = 0; } else muelle(e, 'y', 'vy', y, 20, dt);
        cam.position.set(x, Math.max(e.y, t?.plano && !c.tabla ? t.plano.altura(x, z) + .75 : -1e9), z); if (c.tabla) t.plano.altos.encerrar(c.tabla, cam.position); cam.position.y += sy; // cuesta abajo, el monte queda detrás y más alto
        cam.lookAt(p.x + s * 5 - q * e.lado * .4, p.y + e.mira - baja + pend * 3.2, p.z + q * 5 + s * e.lado * .4); cam.rotateY(-e.asoma);
        fov = 55 + k * 13 + nitro * 7; // la velocidad la cuenta sobre todo el desenfoque: abrir más la lente empequeñecía el coche
      }
      if (cam.aspect < 1) fov += 14;
      e.fov = mez(e.fov, fov, 1 - Math.exp(-dt * 5));
      cam.rotateZ(ac(-c.giroVel * .018 * k, -.05, .05) * viv);
      if (Math.abs(cam.fov - e.fov) > .01) { cam.fov = e.fov; cam.updateProjectionMatrix(); }
    },
    // Vuelo de presentación alrededor del coche parado
    // hueco: centro de la zona libre de la pantalla, de -1 a 1 en cada eje
    presentar(p, dt, hueco = { x: 0, y: 0 }, largo = 4) {
      e.t += dt;
      const v = calma ? 0 : 1, O = e.orbita; let a = .62 + v * Math.sin(e.t * .16) * .34, D = (cam.aspect < 1 ? 8.6 : 6.6) * Math.max(1, largo / 4), h = 1.12 + v * .16 * Math.sin(e.t * .13);
      if (O) { // en el garaje la cámara va a donde se le pide y se puede girar con el dedo
        const k = O.nueva ? 1 : 1 - Math.exp(-dt * 5); O.nueva = false; O.x = mez(O.x ?? O.a, O.a, k); O.y = mez(O.y ?? O.h, O.h, k); O.z = mez(O.z ?? O.d, O.d, k); a = O.x; h = O.y; D = O.z * Math.max(1, largo / 4) * (cam.aspect < 1 ? 1.36 : 1);
      }
      const f = p.rumbo + a, fov = cam.aspect < 1 ? 50 : 40;
      if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } e.fov = fov;
      // Siempre de tres cuartos por delante; el encuadre se gira para que el coche caiga en el hueco
      const alto = Math.tan(fov * Math.PI / 360), gx = Math.atan(hueco.x * alto * cam.aspect), gy = Math.atan(hueco.y * alto);
      cam.position.set(p.x + Math.sin(f) * D, p.y + h, p.z + Math.cos(f) * D);
      cam.lookAt(p.x, p.y + .58, p.z); cam.rotateY(gx); cam.rotateX(-gy);
    },
    alturaSegura: (t, s, d) => alturaEn(t, s, d),
  });
}

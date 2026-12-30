// Un coche que vuelca: mientras rueda por el suelo deja de ser un coche que se conduce y pasa a ser un bulto con peso, con sus esquinas,
// que gira en el aire, da en tierra y resbala. Al pararse, si ha quedado de pie sigue; si no, se endereza solo. Sin gráficos.
// Ejes del coche: x a la izquierda, y arriba, z hacia el morro. Los giros van en radianes por segundo y en ejes del mundo.
import { hipo } from './hipo.js';
const G = 9.81, acotar = (v, a, b) => Math.min(b, Math.max(a, v));
const mult = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const giro = (x, y, z, a) => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
export const YACE = .8, ENDEREZA = .75, DURA = 5.5; // segundos tirado, segundos que tarda en ponerse de pie y tope de todo el vuelco
/** Actitud de partida: la que tiene al conducir, con su cuesta. av: cuesta hacia delante; de: hacia la derecha */
const actitud = (c, av, de) => mult(mult(giro(0, 1, 0, c.rumbo), giro(1, 0, 0, -Math.atan(av) + c.cabeceo)), giro(0, 0, 1, -Math.atan(de) + c.balanceo));

/** Lo echa a rodar, o le suma giro si ya rodaba. (wx, wy, wz): giro que se añade; sube: m/s hacia arriba */
export function volcar(c, wx, wy, wz, sube = 0) {
  if (c.soloChapa || c.fuera) return null; let V = c.volteo;
  if (!V) { const s = Math.sin(c.rumbo), q = Math.cos(c.rumbo), gx = c.gx || 0, gz = c.gz || 0; V = c.volteo = { q: actitud(c, gx * s + gz * q, -gx * q + gz * s), qa: null, wx: 0, wy: -c.giroVel, wz: 0, t: 0, yace: 0, alza: 0, de: null, golpe: 0, vueltas: 0, toca: 0, del: 0, tras: 0 /* hace cuánto apoyó cada eje */, a: null, y0: 0 }; V.qa = V.q.slice(); c.nVuelcos = (c.nVuelcos || 0) + 1; c.enSuelo = false; c.derrapando = false; c.usandoNitro = false; c.y += .03; }
  if (V.alza) { V.alza = 0; V.t = Math.min(V.t, 2); } V.wx = acotar(V.wx + wx, -11, 11); V.wy = acotar(V.wy + wy, -7, 7); V.wz = acotar(V.wz + wz, -11, 11); c.vy = Math.max(c.vy, 0) + sube; V.yace = 0; return V;
}
/** Rueda hacia donde lo empujan, como un tronco: (dx, dz) unitario; w: radianes por segundo */
export const rodar = (c, dx, dz, w, sube) => volcar(c, dz * w, 0, -dx * w, sube);

const PUNTOS = new Map(), R = new Float64Array(9);
// Donde apoya: las cuatro ruedas, las esquinas de los paragolpes y las del techo. Medidas desde el centro de masas
function puntosDe(m) {
  let P = PUNTOS.get(m.id); if (P && P.largo === m.largo) return P; const h = m.alto * .42, a = m.semi, l = m.largo / 2; P = { largo: m.largo, h, L: [], i: null };
  for (const s of [1, -1]) { for (const z of [1, -1]) P.L.push([s * (a - .06), -h, z * m.batalla / 2, 1], [s * (a - .04), .42 - h, z * (l - .12), 0], [s * a * .70, m.alto - h, z > 0 ? l * .14 : -l * .34, 2]); P.L.push([s * a, .62 - h, 0, 0]); }
  // Inercia por kilo, algo mayor que la de una caja: el motor y las ruedas van en las puntas
  const X = 2 * a, Y = m.alto, Z = m.largo; P.i = [12 / (Y * Y + Z * Z) * .86, 12 / (X * X + Z * Z) * .86, 12 / (X * X + Y * Y) * .80]; PUNTOS.set(m.id, P); return P;
}
function poner(q) { const [x, y, z, w] = q; R[0] = 1 - 2 * (y * y + z * z); R[3] = 2 * (x * y + z * w); R[6] = 2 * (x * z - y * w); R[1] = 2 * (x * y - z * w); R[4] = 1 - 2 * (x * x + z * z); R[7] = 2 * (y * z + x * w); R[2] = 2 * (x * z + y * w); R[5] = 2 * (y * z - x * w); R[8] = 1 - 2 * (x * x + y * y); }
// Inversa de la inercia por un vector, en ejes del mundo
const I3 = [0, 0, 0]; function inv(P, x, y, z) { const a = (R[0] * x + R[3] * y + R[6] * z) * P.i[0], b = (R[1] * x + R[4] * y + R[7] * z) * P.i[1], c = (R[2] * x + R[5] * y + R[8] * z) * P.i[2]; I3[0] = R[0] * a + R[1] * b + R[2] * c; I3[1] = R[3] * a + R[4] * b + R[5] * c; I3[2] = R[6] * a + R[7] * b + R[8] * c; return I3; }
/** Altura del centro de masas, alrededor del que gira */
export const centroDe = m => m.alto * .42;
/** Hacia dónde mira el morro y cuánto mira al cielo el techo */
export const morroDe = q => Math.atan2(2 * (q[0] * q[2] + q[1] * q[3]), 1 - 2 * (q[0] * q[0] + q[1] * q[1])), techoDe = q => 1 - 2 * (q[0] * q[0] + q[2] * q[2]);

/**
 * Un paso. suelo: altura bajo el centro del coche; (gx, gz): su cuesta. da(v, lx, ly, lz, nx, ny, nz): una esquina ha dado en tierra a `v` m/s.
 * c.x, c.z es el centro y c.y, donde estarían las ruedas si estuviera de pie. Devuelve true cuando vuelve a ser un coche
 */
export function voltear(c, dt, suelo, gx, gz, da) {
  const V = c.volteo, P = puntosDe(c.modelo), h = P.h; V.t += dt; V.qa = V.q.slice();
  if (V.alza) { // de pie otra vez: un balanceo y a rodar
    const u = Math.min(1, V.alza / ENDEREZA), e = u * u * (3 - 2 * u); V.alza += dt; let d = V.de[0] * V.a[0] + V.de[1] * V.a[1] + V.de[2] * V.a[2] + V.de[3] * V.a[3]; const s = d < 0 ? -1 : 1, q = V.de.map((v, i) => v * (1 - e) + V.a[i] * s * e), n = Math.hypot(...q) || 1; for (let i = 0; i < 4; i++) V.q[i] = q[i] / n;
    c.vx *= Math.exp(-3 * dt); c.vz *= Math.exp(-3 * dt); c.vy = 0; c.x += c.vx * dt; c.z += c.vz * dt; c.y = suelo + V.y0 * (1 - e) + Math.sin(u * Math.PI) * .42; if (u >= 1) { terminar(c, suelo); return true; } return false;
  }
  c.vy -= G * 1.3 * dt; c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.vy * dt; const w = hipo(V.wx, V.wy, V.wz);
  if (w > .001) { V.q = mult(giro(V.wx / w, V.wy / w, V.wz / w, w * dt), V.q); const n = Math.hypot(...V.q); for (let i = 0; i < 4; i++) V.q[i] /= n; V.vueltas += w * dt; }
  poner(V.q); const cy = c.y + h, n = hipo(gx, 1, gz), nx = -gx / n, ny = 1 / n, nz = -gz / n; let hondo = 0, toca = 0; V.del -= dt; V.tras -= dt;
  for (const p of P.L) {
    const x = R[0] * p[0] + R[1] * p[1] + R[2] * p[2], y = R[3] * p[0] + R[4] * p[1] + R[5] * p[2], z = R[6] * p[0] + R[7] * p[1] + R[8] * p[2], pen = suelo + gx * x + gz * z - (cy + y); if (pen <= 0) continue; if (pen > hondo) hondo = pen; toca++; if (p[3] === 1) { if (p[2] > 0) V.del = .1; else V.tras = .1; }
    let vx = c.vx + V.wy * z - V.wz * y, vy = c.vy + V.wz * x - V.wx * z, vz = c.vz + V.wx * y - V.wy * x; const vn = vx * nx + vy * ny + vz * nz; if (vn >= 0) continue;
    const ax = y * nz - z * ny, ay = z * nx - x * nz, az = x * ny - y * nx; let I = inv(P, ax, ay, az); const k = 1 + ax * I[0] + ay * I[1] + az * I[2], j = -vn * (1 + (p[3] === 1 ? .10 : -vn > 2 ? .26 : 0)) / k;
    c.vx += nx * j; c.vy += ny * j; c.vz += nz * j; V.wx += I[0] * j; V.wy += I[1] * j; V.wz += I[2] * j; if (-vn > 2.2 && p[3] !== 1) da?.(-vn, p[0], p[1] + h, p[2], x, y, z);
    // Rozamiento: la chapa rasca, la goma de lado agarra y de frente rueda
    vx = c.vx + V.wy * z - V.wz * y; vy = c.vy + V.wz * x - V.wx * z; vz = c.vz + V.wx * y - V.wy * x; const e = vx * nx + vy * ny + vz * nz; let tx = vx - nx * e, ty = vy - ny * e, tz = vz - nz * e, mu = R[4] > .45 && p[3] === 0 ? .16 : .46; /* apoyado en un paragolpes, el plástico resbala: si no, se queda clavado de morro */ if (p[3] === 1) { let fx = R[2], fy = R[5], fz = R[8]; const d = fx * nx + fy * ny + fz * nz; fx -= nx * d; fy -= ny * d; fz -= nz * d; const fl = hipo(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl; /* hacia donde rueda, en el suelo */ const f = (tx * fx + ty * fy + tz * fz) * .94; tx -= fx * f; ty -= fy * f; tz -= fz * f; mu = .80; }
    const l = hipo(tx, ty, tz); if (l < .02) continue; tx /= l; ty /= l; tz /= l; const bx = y * tz - z * ty, by = z * tx - x * tz, bz = x * ty - y * tx; I = inv(P, bx, by, bz); const jt = -Math.min(l / (1 + bx * I[0] + by * I[1] + bz * I[2]), mu * j); c.vx += tx * jt; c.vy += ty * jt; c.vz += tz * jt; V.wx += I[0] * jt; V.wy += I[1] * jt; V.wz += I[2] * jt;
  }
  c.y += hondo; V.toca = toca; if (toca && R[4] > .35) { V.wx -= R[7] * 6 * dt; V.wz += R[1] * 6 * dt; } // casi de pie, el peso de la suspensión lo acaba de asentar
  const f = Math.exp(-(toca ? .75 : .10) * dt); V.wx *= f; V.wy *= f; V.wz *= f; const up = R[4], quieto = toca && hipo(c.vx, c.vy, c.vz) < 1.5 && hipo(V.wx, V.wy, V.wz) < 1; V.yace = quieto ? V.yace + dt : Math.max(0, V.yace - dt * .5);
  // Ha caído sobre las ruedas y ya no se balancea: sigue conduciendo con la velocidad que traiga
  const rueda = hipo(V.wx * R[2] + V.wy * R[5] + V.wz * R[8], V.wx * R[0] + V.wy * R[3] + V.wz * R[6]); if (up > .94 && V.del > 0 && V.tras > 0 && rueda < 1.5 && V.t > .15) { terminar(c, suelo); return true; }
  if ((V.yace > YACE || V.t > DURA) && !(c.dano?.roto > 0)) { const g = morroDe(V.q); V.de = V.q.slice(); V.a = giro(0, 1, 0, Math.abs(R[8]) + Math.abs(R[2]) > .2 ? g : c.rumbo); V.y0 = c.y - suelo; V.alza = 1e-6; }
  return false;
}
function terminar(c, suelo) {
  const V = c.volteo, g = morroDe(V.q); c.rumbo = g; c.ra = g; c.giroVel = acotar(-V.wy, -3.5, 3.5); c.volteo = null; c.enSuelo = c.y - suelo < .12; if (c.enSuelo) { c.y = suelo; c.vy = 0; } c.trompo = Math.min(.6, Math.abs(c.giroVel) * .2); c.vh = -.6; c.cabeceo = c.balanceo = 0;
}

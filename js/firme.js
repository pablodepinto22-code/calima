// El asfalto se seca bajo techo. Las depresiones se calculan en metros de vía,
// para que las ruedas y el shader encuentren los mismos charcos en cada vuelta.
import { AMBIENTES } from './ambientes.js';
import { suave } from './ruido.js';
import { ZONAS } from './trazado.js';

export const humedad = via => via.mojado ?? AMBIENTES[via.ficha.ambiente].mojado;
export const expuesto = (via, i) => !via.abierta && ZONAS[via.zona[i]] === 'tunel' ? .12 : 1;

export function charco(s, d, ancho) {
  const rodadura = Math.abs(Math.abs(d) - .235 * ancho) - .82;
  const nivel = .46 + .15 * Math.sin(s * .31 + d * .62) + .13 * Math.sin(s * .73 - d * 1.26)
    + .09 * Math.cos(s * .13 + d * 2.71) + .14 * suave(.65, 0, Math.abs(rodadura));
  return suave(.51, .79, nivel);
}

export const GLSL_CHARCO = /* glsl */`
  float charco(vec2 q, float ancho) {
    float rodadura = abs(abs(q.x) - .235 * ancho) - .82;
    float nivel = .46 + .15 * sin(q.y * .31 + q.x * .62) + .13 * sin(q.y * .73 - q.x * 1.26)
      + .09 * cos(q.y * .13 + q.x * 2.71) + .14 * (1. - smoothstep(0., .65, abs(rodadura)));
    return smoothstep(.51, .79, nivel);
  }`;

// En la ciudad abierta se puede rodar por la acera: resbala algo más y frena un poco
export function leerCalle(c, t, vel) {
  const agua = humedad(t), acera = c.alto || 0;
  const campo = c.campo || 0; c.agua = agua * .62 * (1 - campo); c.adherencia = (1 - acera * .10) * (1 - campo * .24) * (1 - agua * (.115 + .035 * suave(12, 65, vel)));
}

// Coeficiente relativo al asfalto seco. En agua profunda cae más al subir la velocidad.
export function leerFirme(c, via, i, s, d, vel) {
  const ancho = via.ancho[i], agua = humedad(via) * expuesto(via, i);
  const fondo = agua ? charco(s, d, ancho) : 0;
  const tierra = via.tierra, suelto = tierra ? (c.modelo.integral ? .87 : .79) : via.abierta ? .96 : 1;
  const borde = suave(ancho * .5 - 2, ancho * .5, Math.abs(d));
  c.agua = agua * (.48 + .52 * fondo);
  c.adherencia = suelto * (1 - borde * .09) * (1 - agua * (.115 + .12 * fondo * suave(12, 65, vel)));
}

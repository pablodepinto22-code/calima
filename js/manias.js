// Lo que las bandas aprenden de ti. Cada una apunta tus costumbres cuando le ganas; si repites, en la siguiente ya te esperan. Si cambias, se les olvida. Solo reglas.
/** sabe: lo que pasa cuando lo han aprendido. nota: cómo se cuenta al acabar. aviso: lo que te dice Guaci en carrera */
export const MANIAS = {
  atajo: { nombre: 'Siempre por el atajo', nota: 'siempre tiras por el atajo. La próxima vez irán detrás', aviso: 'Se saben tu atajo. Hoy se meten por él también.' },
  salida: { nombre: 'Turbo en la salida', nota: 'sales con el turbo puesto. La próxima vez harán lo mismo', aviso: 'Han visto cómo sales. Hoy gastan turbo desde el principio.' },
  golpe: { nombre: 'A empujones', nota: 'ganas a empujones. La próxima vez vendrán con lastre', aviso: 'Llevan lastre por si empujas. Hoy, mejor por fuera.' },
};
export const APRENDE = .6, PESO = .45; // con dos carreras seguidas haciendo lo mismo, lo saben; con una distinta, se les olvida
const claves = Object.keys(MANIAS);
export const nuevasManias = () => ({});
export function revisarManias(g, bandas) { const m = {}; for (const b of bandas) { const q = g?.[b]; if (!q || typeof q !== 'object') continue; const r = {}; for (const k of claves) if (Number.isFinite(q[k]) && q[k] > .02) r[k] = Math.min(1, q[k]); if (Object.keys(r).length) m[b] = r; } return m; }
/** Lo que ya sabe de ti una banda */
export const sabe = (m, b) => claves.filter(k => (m?.[b]?.[k] || 0) >= APRENDE);
/** Apunta una carrera ganada. visto: { atajo, salida, golpe }, verdadero o falso; lo que no podía pasar en esa carrera se deja sin poner. Devuelve lo que acaba de aprender */
export function apuntar(m, b, visto) {
  const antes = sabe(m, b), q = m[b] ||= {}; for (const k of claves) if (visto[k] !== undefined) { q[k] = +((q[k] || 0) * (1 - PESO) + (visto[k] ? PESO : 0)).toFixed(3); if (q[k] < .02) delete q[k]; }
  if (!Object.keys(q).length) delete m[b]; return sabe(m, b).filter(k => !antes.includes(k));
}
/** Mira cómo corres. Se le pasa cada paso y al final dice qué has hecho */
export function crearOjo(carrera) {
  const yo = carrera.jugador; let atajo = false, salida = 0, golpes = 0; const rivales = carrera.coches.filter(c => !c.equipo).length;
  return {
    paso(dt, sucesos) {
      if (carrera.estado !== 'carrera') return; if (carrera.tiempo < 5 && yo.usandoNitro) salida += dt;
      for (const s of sucesos) { if (s.tipo === 'atajo' && s.coche === yo) atajo = true; if (s.tipo === 'choque' && s.fuerza > 4 && (s.a === yo && !s.b.equipo || s.b === yo && !s.a.equipo)) golpes++; }
    },
    /** null si no había nadie mirando */
    visto: () => rivales ? { ...(carrera.t.atajos.length ? { atajo } : {}), salida: salida > .8, golpe: golpes >= 4 } : null,
  };
}

// Trabajo pesado a trocitos: se cede el paso al navegador para que el menú responda mientras se levanta el mundo
const TOPE = 12; let desde = 0;
/** Si ya se lleva un rato seguido trabajando, toca `await respiro()` */
export const apurado = () => performance.now() - desde > TOPE;
export const respiro = () => new Promise(r => { const sigue = () => { desde = performance.now(); r(); }; if (globalThis.scheduler?.yield) scheduler.yield().then(sigue, sigue); else setTimeout(sigue); });

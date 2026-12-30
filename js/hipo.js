/** Largo de un vector. Math.hypot es exacta con números enormes, pero la llamada es lenta y crea basura; aquí se piden miles por imagen */
export const hipo = (x, y, z = 0) => Math.sqrt(x * x + y * y + z * z);

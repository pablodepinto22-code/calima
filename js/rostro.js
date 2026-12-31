// Las medidas del retrato se expresan en metros respecto al centro de los ojos, en reposo.
// Las correcciones son pequeñas para conservar el contacto entre la cara, los párpados y los dientes.
const suave = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const campana = x => Math.exp(-x*x);
const tallas = { nira: .134, arminda: .117, yaiza: .105, ubay: .069, doramas: .047, guaci: .029, bentor: .029 };

export function modelarCara(id, cy, cz) {
  const ancho = tallas[id] || .016, bentor = id==='bentor';
  return (x, y, z) => {
    const X = Math.abs(x), Y = y - cy, Z = z - cz;
    const mejilla = suave(.038,.076,X) * campana((Y+.029)/.024) * suave(-.065,.016,Z);
    const nariz = campana(x/.011) * campana((Y+.028)/.017) * suave(.022,.046,Z);
    const menton = campana(x/.034) * campana((Y+.094)/.013) * suave(.004,.023,Z);
    const cien = suave(.049,.071,X) * campana((Y-.002)/.018) * suave(-.05,.012,Z);
    const ceño = campana((X-.031)/.023) * campana((Y-.018)/.011) * suave(.012,.030,Z);
    const labio = campana(x/.020) * campana((Y+.064)/.012) * suave(.022,.038,Z);
    // Perfil del maxilar, bolsas bajo los ojos y arco de las cejas. El borde del
    // párpado queda libre para cerrarse sobre el ojo con el gesto de parpadeo.
    const maxilar = suave(.025,.056,X)*campana((Y+.08)/.033)*suave(-.085,-.021,Z);
    const bolsa = campana((X-.032)/.019)*campana((Y+.015)/.006)*suave(-.006,.010,Z);
    const lateral = suave(.034,.061,X)*suave(-.057,.001,Z)*campana((Y+.04)/.025);
    const surco = campana((X-.020+.43*(Y+.05))/.0038)*campana((Y+.056)/.024)*suave(.004,.023,Z);
    const puente = campana(x/.016)*campana((Y+.040)/.022)*suave(.021,.040,Z);
    const mandibula = campana((Y+.096)/.024)*suave(-.035,.013,Z);
    return [
      x * (1 - ancho * mejilla + .021 * cien + (bentor?.131:.018)*maxilar + (bentor?.06:.01)*lateral) + .0007 * nariz,
      y + (bentor?.0028:.0005)*puente + .0013 * mejilla + .0011 * ceño + .00064 * Math.sign(x) * labio,
      z - .0025 * mejilla - .0018 * nariz + .0017 * menton - .0012 * ceño - .0019 * labio
        + (bentor?.0015:.0006)*(bolsa-surco) + (bentor?.0058:.0006)*mandibula
        + (bentor?.0017:.0004)*ceño - (bentor?.0015:0)*puente,
    ];
  };
}

// Subdivisión de la cara para primer plano. Se comparte un punto por arista y se corrige la
// curvatura proyectando el segmento sobre los dos planos tangentes. Se interpolan los diez gestos.
export function* pulirCara(S, normales, caras, fin, hasta) {
  const nuevos = [], aristas = new Map(), p = S.p, indice = S.i;
  function medio(a, b) {
    const k = Math.min(a,b) * fin + Math.max(a,b);
    if (aristas.has(k)) return aristas.get(k);
    const i = S.g.length, u = 3*a, v = 3*b;
    aristas.set(k,i);
    let da = 0, db = 0;
    for (let j = 0; j < 3; j++) {
      const d = p[v+j] - p[u+j];
      da += d * normales[u+j];
      db += d * normales[v+j];
    }
    const l = nuevos.length;
    for (let j = 0; j < 3; j++) {
      const A = normales[u+j], B = normales[v+j];
      p.push(.5 * (p[u+j]+p[v+j]) + .115 * (db*B-da*A));
      nuevos.push(A+B);
      S.c.push(.5 * (S.c[u+j]+S.c[v+j]));
      S.q.push(.5 * (S.q[u+j]+S.q[v+j]));
    }
    const mag = Math.hypot(nuevos[l], nuevos[l+1], nuevos[l+2]) || 1;
    for (let j = 0; j < 3; j++) nuevos[l+j] /= mag;
    // La cara va unida a la cabeza. A lo largo de la nuca también interviene el cuello.
    const h = S.h;
    if (h[u] === h[v] && h[u+1] === h[v+1]) {
      h.push(h[u],h[u+1],(h[u+2]+h[v+2])*.5);
    } else {
      // Si cambia el orden de los huesos, reunir primero los pesos por articulación.
      const pesos = new Map();
      for (const q of [u,v]) for (let j=0; j<2; j++) {
        const id = h[q+j], w = j ? h[q+2] : 1-h[q+2];
        pesos.set(id,(pesos.get(id)||0)+w);
      }
      const [[a,wa],[b,wb]=[a,0]] = [...pesos].sort((a,b)=>b[1]-a[1]);
      h.push(a,b,wb/(wa+wb));
    }
    for (let j = 0; j < 2; j++) S.uv.push((S.uv[2*a+j]+S.uv[2*b+j])*.5);
    const ta = caras[S.g[a]], tb = caras[S.g[b]];
    const d = new Float32Array(ta.length);
    for (let j = 0; j < d.length; j++) d[j] = .5*(ta[j]+tb[j]);
    S.g.push(caras.length); caras.push(d);
    return i;
  }
  for (let i = 0; i < hasta; i += 3) {
    if (!(i % 768)) yield;
    const a = indice[i], b = indice[i+1], c = indice[i+2];
    const ab = medio(a,b), bc = medio(b,c), ca = medio(c,a);
    indice[i+1] = ab; indice[i+2] = ca;
    indice.push(ab,b,bc, ca,bc,c, ab,bc,ca);
  }
  return nuevos;
}

// Una pieza de lo que se rompe.
/** Todas las piezas nacen con las mismas casillas y en el mismo orden: son miles y, si se les añaden sobre la marcha, el motor de JavaScript las guarda en su modo lento, que ocupa más y crea basura en cada cambio */
export class Pieza {
  constructor(o) {
    this.tipo = o.tipo; this.T = o.T; this.g = o.g; this.via = o.via; this.i = o.i; this.x0 = o.x0; this.y0 = o.y0; this.z0 = o.z0; this.q0 = o.q0; this.tinte = o.tinte; this.k = o.k;
    this.largo = o.largo; this.ancla = o.ancla; this.resto = o.resto; this.dibujo = o.dibujo; this.tono = o.tono; this.caja = undefined; this.cayo = undefined; this.cada = 0; this.c = 0;
    this.x = o.x0; this.y = o.y0; this.z = o.z0; this.q = o.q0; this.vx = this.vy = this.vz = this.wx = this.wy = this.wz = 0; this.estado = 0; this.espera = this.tregua = 0; this.golpes = 0; this.vida = this.quieta = this.suelo = 0; this.pos = null; this.topa = 0; this.hondo = null; this.de = null; this.vez = 0; this.vacia = this.mecha = false; this.enser = null;
  }
}

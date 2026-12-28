// Las luces de la Ronda: una barra en el techo que parpadea en azul y ámbar y un resplandor que se ve de lejos.
import { AdditiveBlending, CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry } from './three.min.js';
const AZUL = new Color(0x2f6bff), AMBAR = new Color(0xffa21f); let bola = null, hoja = null, halo = null;
const deHalo = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new CanvasTexture(c); };
/** alto: el techo del coche. Devuelve { raiz, paso(t, camara), liberar() } */
export function crearLuces(alto) {
  bola ||= new SphereGeometry(1, 12, 8); hoja ||= new PlaneGeometry(1, 1); halo ||= deHalo(); const raiz = new Group(), base = new MeshBasicMaterial({ color: 0x0b0d12 }), b = new Mesh(bola, base), L = []; b.scale.set(.56, .035, .13); b.position.set(0, 0, 0); raiz.add(b);
  for (const [x, c] of [[-.34, AZUL], [.34, AMBAR]]) { const m = new MeshBasicMaterial({ color: c.clone() }), n = new Mesh(bola, m), h = new MeshBasicMaterial({ map: halo, color: c.clone(), transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending }), q = new Mesh(hoja, h); n.scale.set(.21, .065, .10); n.position.set(x, .055, 0); q.position.set(x, .10, 0); q.renderOrder = 4; raiz.add(n, q); L.push({ c, m, h, q }); }
  raiz.position.set(0, alto, -.25);
  return { raiz, paso(t, camara) { L.forEach(({ c, m, h, q }, i) => { const f = (t * 2.1 + i * .5) % 1, v = f < .09 || f > .16 && f < .26 || f > .32 && f < .42 ? 1 : .05; m.color.copy(c).multiplyScalar(.12 + v * 3.2); h.opacity = v * .85; q.visible = v > .5; q.quaternion.copy(raiz.parent.getWorldQuaternion(q.quaternion)).invert().multiply(camara.quaternion); q.scale.setScalar(2.1); }); }, liberar() { base.dispose(); for (const { m, h } of L) { m.dispose(); h.dispose(); } } };
}

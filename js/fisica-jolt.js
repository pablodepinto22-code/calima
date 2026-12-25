// PRUEBA: mueve con Jolt Physics las piezas sueltas de destruccion.js. La conducción y lo que decide qué se rompe no cambian.
// El suelo se crea por losetas de 20 m a medida que hacen falta; las piezas quietas de alrededor entran como cuerpos dormidos.
import { alturaEn, localizar } from './trazado.js';

const LADO = 20, N = 10, QUIETO = 0, MOVIL = 1; let J = null;
export async function cargarJolt() { if (J) return J; const { default: abrir } = await import('./jolt/jolt-physics.wasm.js'); return J = await abrir(); }

export function crearMotor(t, alcance) {
  const S = new J.JoltSettings(); S.mMaxWorkerThreads = 0; S.mMaxBodies = 1500; S.mMaxBodyPairs = 6000; S.mMaxContactConstraints = 3000;
  const F = new J.ObjectLayerPairFilterTable(2); F.EnableCollision(QUIETO, MOVIL); F.EnableCollision(MOVIL, MOVIL);
  const L = new J.BroadPhaseLayerInterfaceTable(2, 2); L.MapObjectToBroadPhaseLayer(QUIETO, new J.BroadPhaseLayer(0)); L.MapObjectToBroadPhaseLayer(MOVIL, new J.BroadPhaseLayer(1));
  S.mObjectLayerPairFilter = F; S.mBroadPhaseLayerInterface = L; S.mObjectVsBroadPhaseLayerFilter = new J.ObjectVsBroadPhaseLayerFilterTable(L, 2, F, 2);
  const mundo = new J.JoltInterface(S); J.destroy(S); const sis = mundo.GetPhysicsSystem(), B = sis.GetBodyInterface(); { const g = new J.Vec3(0, -9.81 * 1.25, 0); sis.SetGravity(g); J.destroy(g); }
  const V = new J.Vec3(0, 0, 0), W = new J.Vec3(0, 0, 0), R = new J.RVec3(0, 0, 0), Q = new J.Quat(0, 0, 0, 1), formas = new Map(), losetas = new Map(), cuerpos = new Map(), coches = new Map(), loc = {}; const plano = t.plano;
  const forma = p => { const T = p.T; let f = formas.get(p.tipo); if (!f) { const r = Math.min(.02, T.hx * .4, T.hy * .4, T.hz * .4); if (T.cil) f = new J.CylinderShape(T.medio, T.r, Math.min(.02, T.r * .4)); else { V.Set(T.hx, T.hy, T.hz); f = new J.BoxShape(V, r); } f.AddRef(); formas.set(p.tipo, f); } return f; };
  const altura = (v, i, x, z) => { if (plano) return plano.en(x, z) ? plano.altura(x, z) + (plano.en(x, z) > 1 ? .15 : 0) : -40; localizar(v, x, z, i, loc); return alturaEn(v, loc.s, Math.max(-14, Math.min(14, loc.d))); };
  function loseta(p) {
    for (const [ox, oz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = Math.floor((p.x + ox * 5) / LADO), b = Math.floor((p.z + oz * 5) / LADO), k = a + ',' + b; if (losetas.has(k)) continue; const e = LADO / N, H = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) H.push(altura(p.via || t, p.i, (a * N + i) * e, (b * N + j) * e));
      const T = new J.TriangleList(); T.resize(N * N * 2); let n = 0; const pon = (...q) => { const u = T.at(n++); q.forEach(([i, j], c) => { const f = u.get_mV(c); f.x = (a * N + i) * e; f.y = H[i * (N + 1) + j]; f.z = (b * N + j) * e; }); };
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { pon([i, j], [i, j + 1], [i + 1, j]); pon([i + 1, j], [i, j + 1], [i + 1, j + 1]); }
      const M = new J.PhysicsMaterialList(), ms = new J.MeshShapeSettings(T, M), f = ms.Create().Get(); R.Set(0, 0, 0); Q.Set(0, 0, 0, 1); const c = new J.BodyCreationSettings(f, R, Q, J.EMotionType_Static, QUIETO); c.mFriction = .7; const cu = [B.CreateAndAddBody(c, J.EActivation_DontActivate)]; J.destroy(c); J.destroy(ms); J.destroy(T); J.destroy(M);
      if (plano) { const v = new Set(); for (let i = 1; i < N; i += 2) for (let j = 1; j < N; j += 2) for (const m of plano.cerca((a * N + i) * e, (b * N + j) * e) || []) if (!m.coche && !m.arbol && m.top === undefined) v.add(m); for (const m of v) { if (m.enJolt?.has(mundo)) continue; (m.enJolt ||= new WeakSet()).add(mundo); V.Set(m.hx, 6, m.hz); const s = new J.BoxShape(V, .05); R.Set(m.x, plano.altura(m.x, m.z) + 5, m.z); const g = Math.atan2(m.s, m.c) / 2; Q.Set(0, Math.sin(g), 0, Math.cos(g)); const q = new J.BodyCreationSettings(s, R, Q, J.EMotionType_Static, QUIETO); B.CreateAndAddBody(q, J.EActivation_DontActivate); J.destroy(q); } }
      losetas.set(k, cu);
    }
  }
  function meter(p, viva) {
    R.Set(p.x, p.y, p.z); Q.Set(p.q[0], p.q[1], p.q[2], p.q[3]); const T = p.T, s = new J.BodyCreationSettings(forma(p), R, Q, J.EMotionType_Dynamic, MOVIL); s.mFriction = T.clase === 'metal' ? .45 : .7; s.mRestitution = T.clase === 'goma' ? .5 : T.clase === 'fruta' ? .4 : .18; s.mLinearDamping = .1; s.mAngularDamping = .25;
    s.mOverrideMassProperties = J.EOverrideMassProperties_CalculateInertia; s.mMassPropertiesOverride.mMass = Math.max(1, T.masa * 1370); const c = B.CreateBody(s); J.destroy(s); B.AddBody(c.GetID(), viva ? J.EActivation_Activate : J.EActivation_DontActivate); const d = { c, id: c.GetID(), p, v: [NaN, 0, 0, 0, 0, 0], vez: p.vez, y: 0 }; cuerpos.set(p, d); return d;
  }
  const sacar = d => { B.RemoveBody(d.id); B.DestroyBody(d.id); cuerpos.delete(d.p); };
  return {
    cuerpos, get losetas() { return losetas.size; },
    /** vivas: piezas sueltas. alGolpe(p, v): cae fuerte. alMover(p): una quieta se ha movido. alParar(p) */
    paso(vivas, lista, dt, { alGolpe, alMover, alParar }) {
      for (const p of vivas) { loseta(p); let d = cuerpos.get(p); if (d && d.vez !== p.vez) { sacar(d); d = null; } if (!d) d = meter(p, true); const v = d.v; if (v[0] !== p.vx || v[1] !== p.vy || v[2] !== p.vz || v[3] !== p.wx || v[4] !== p.wy || v[5] !== p.wz) { V.Set(p.vx, p.vy, p.vz); W.Set(p.wx, p.wy, p.wz); R.Set(p.x, p.y, p.z); Q.Set(p.q[0], p.q[1], p.q[2], p.q[3]); B.SetPositionRotationAndVelocity(d.id, R, Q, V, W); B.ActivateBody(d.id); } d.y = p.vy;
        if (p.T.masa > .004) for (const q of alcance(p.x, p.z, Math.max(p.T.hx, p.T.hy, p.T.hz) + 2.4)) if (q.estado === 0 && !q.T.mota && !q.largo && !cuerpos.has(q)) meter(q, false); }
      for (const c of lista) { let k = coches.get(c); const m = c.modelo; if (!k) { V.Set(m.semi, m.alto * .36, m.largo / 2); const s = new J.BoxShape(V, .05); R.Set(c.x, c.y + m.alto * .5, c.z); Q.Set(0, 0, 0, 1); const q = new J.BodyCreationSettings(s, R, Q, J.EMotionType_Kinematic, MOVIL); k = B.CreateBody(q); J.destroy(q); B.AddBody(k.GetID(), J.EActivation_Activate); coches.set(c, k); } R.Set(c.x, c.y + m.alto * .5, c.z); Q.Set(0, Math.sin(c.rumbo / 2), 0, Math.cos(c.rumbo / 2)); B.MoveKinematic(k.GetID(), R, Q, dt); }
      mundo.Step(dt, 1);
      for (const [p, d] of cuerpos) {
        if (p.estado === 2) { sacar(d); continue; } const activo = d.c.IsActive(); if (p.estado === 0) { if (!activo) continue; const x = d.c.GetPosition(); if (Math.hypot(x.GetX() - p.x, x.GetY() - p.y, x.GetZ() - p.z) < .03) continue; alMover(p); d.v[0] = NaN; }
        const x = d.c.GetPosition(), X = x.GetX(), Y = x.GetY(), Z = x.GetZ(), q = d.c.GetRotation(); p.q[0] = q.GetX(); p.q[1] = q.GetY(); p.q[2] = q.GetZ(); p.q[3] = q.GetW(); const v = d.c.GetLinearVelocity(), a = v.GetX(), b = v.GetY(), c = v.GetZ(), w = d.c.GetAngularVelocity(); d.v[0] = p.vx = a; d.v[1] = p.vy = b; d.v[2] = p.vz = c; d.v[3] = p.wx = w.GetX(); d.v[4] = p.wy = w.GetY(); d.v[5] = p.wz = w.GetZ();
        alGolpe(p, X, Y, Z, d.y < -7.5 && b > d.y * .4 ? -d.y : 0); if (!activo && p.estado === 1) alParar(p);
      }
    },
    cerrar() { J.destroy(mundo); for (const f of formas.values()) f.Release(); },
  };
}

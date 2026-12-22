import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { T };
const M = (c, o = {}) => new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .32, clearcoat: .7, clearcoatRoughness: .18 }, o));
export const m = {
  gold: M(0xffc02e, { metalness: .62, roughness: .26, emissive: 0x6a3a00, emissiveIntensity: .55 }), goldL: M(0xffe08a, { metalness: .45, roughness: .25, emissive: 0x7a4a00, emissiveIntensity: .5 }),
  red: M(0xc40a22), redD: M(0x8e0a1c), white: M(0xf6f7fb, { roughness: .28 }), fur: M(0xffffff, { roughness: .95, clearcoat: 0 }),
  green: M(0x0f9a4c), greenD: M(0x0a5c30), navy: M(0x1c2766), ink: M(0x161226, { roughness: .4 }), skin: M(0xffc49c, { roughness: .5, clearcoat: .2 }), pink: M(0xf0637f), brown: M(0x7a4212),
  screen: M(0x2f5bff, { emissive: 0x0a2cc0, emissiveIntensity: .35, roughness: .15 }), ice: M(0xa9dcff, { emissive: 0x3c8fd0, emissiveIntensity: .25 }), snow: M(0xf4faff, { roughness: .85, clearcoat: 0 }),
  orange: M(0xff3a00, { emissive: 0xa81c00, emissiveIntensity: .3, envMapIntensity: .35, clearcoat: .35 }), yellow: M(0xffa800, { emissive: 0xc86400, emissiveIntensity: .35, envMapIntensity: .4, clearcoat: .35 }), holly: M(0x07662f, { roughness: .5, clearcoat: .25, envMapIntensity: .3 }), blue: M(0x3f6bff), coal: M(0x2a2733, { roughness: .45, flatShading: true }), puff: M(0xa8dc6a, { roughness: .8, clearcoat: 0 }),
  glass: new T.MeshPhysicalMaterial({ color: 0xd6f0ff, transparent: true, opacity: .3, roughness: .05, metalness: 0, clearcoat: 1 })
};
export const G = (...k) => { const g = new T.Group(); k.flat().forEach(x => x && g.add(x)); return g; };
export const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); if (s) Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); return o; };
const mesh = (g, mt) => { const o = new T.Mesh(g, mt); o.castShadow = o.receiveShadow = true; return o; };
export const ball = (r, mt) => mesh(new T.SphereGeometry(r, 48, 32), mt);
export const box = (w, h, d, r, mt) => mesh(new RoundedBoxGeometry(w, h, d, 6, r), mt);
export const cyl = (a, b, h, mt) => mesh(new T.CylinderGeometry(a, b, h, 64), mt);
export const ring = (r, t, mt) => mesh(new T.TorusGeometry(r, t, 24, 80), mt);
export const cap = (r, l, mt) => mesh(new T.CapsuleGeometry(r, l, 12, 24), mt);
export const lathe = (p, mt) => mesh(new T.LatheGeometry(new T.SplineCurve(p.map(q => new T.Vector2(...q))).getPoints(60), 72), Object.assign(mt.clone(), { side: T.DoubleSide }));
export const tube = (p, r, mt) => { const c = new T.CatmullRomCurve3(p.map(q => new T.Vector3(q[0], q[1], q[2] || 0))), a = p[0], b = p.at(-1); return G(mesh(new T.TubeGeometry(c, 80, r, 16), mt), at(ball(r, mt), a[0], a[1], a[2] || 0), at(ball(r, mt), b[0], b[1], b[2] || 0)); };
export const ext = (sh, d, b, mt) => { const g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 8, curveSegments: 40 }); g.translate(0, 0, -d / 2); return mesh(g, mt); };
export const shape = f => { const s = new T.Shape(); f(s); return s; };
export const star = (R, r, d, mt, n = 5) => ext(shape(s => { for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } s.closePath(); }), d, .06, mt);
export const Q = (mt, r = .13) => G(tube([[-.36, .42], [-.3, .72], [0, .86], [.32, .72], [.36, .4], [.16, .12], [0, -.08], [0, -.28]], r, mt), at(ball(r * 1.2, mt), 0, -.66));
export const three = (mt, r = .1) => tube([[-.26, .46], [-.05, .6], [.22, .48], [.22, .2], [-.02, .06], [.26, -.1], [.28, -.42], [0, -.56], [-.28, -.42]], r, mt);
export const two = (mt, r = .09) => G(tube([[-.26, .34], [-.12, .54], [.14, .54], [.26, .32], [.1, .02], [-.26, -.42]], r, mt), tube([[-.26, -.42], [.28, -.42]], r, mt));
export const check = (mt, r = .13) => G(tube([[-.5, .02], [-.16, -.36]], r, mt), tube([[-.16, -.36], [.52, .42]], r, mt));
export const hat = (mt, bob) => { const pts = [], c = new T.CatmullRomCurve3([[0, 0, 0], [.02, .45, 0], [-.18, .85, 0], [-.6, .95, .05], [-.92, .62, .1]].map(p => new T.Vector3(...p))), g = new T.TubeGeometry(c, 60, 1, 32), P = g.attributes.position, v = new T.Vector3(); for (let i = 0; i <= 60; i++) { const o = c.getPointAt(i / 60), k = .72 * Math.pow(1 - i / 60, .85) + .07; for (let j = 0; j <= 32; j++) { const n = i * 33 + j; v.fromBufferAttribute(P, n).sub(o).multiplyScalar(k).add(o); P.setXYZ(n, v.x, v.y, v.z); } } g.computeVertexNormals(); return G(mesh(g, mt), at(ball(.19, bob), -.95, .52, .1)); };
export const furRing = (r, t) => { const g = G(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; g.add(at(ball(t * (.92 + .16 * Math.sin(i * 7)), m.fur), Math.cos(a) * r, Math.sin(i * 5) * .02, Math.sin(a) * r)); } return g; };
export const crown = () => { const n = 5, g = G(at(ring(.8, .1, m.gold), 0, -.42, 0, Math.PI / 2)), wall = new T.CylinderGeometry(.98, .8, .8, 120, 6, true), P = wall.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), a = Math.atan2(P.getZ(i), P.getX(i)), k = Math.abs(((a / 6.283 * n * 2 + 20) % 2) - 1); P.setY(i, -.4 + (y + .4) * (.45 + .95 * k)); } wall.computeVertexNormals(); const w = mesh(wall, Object.assign(m.gold.clone(), { side: T.DoubleSide })); g.add(w, at(cyl(.79, .79, .05, m.redD), 0, -.3)); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n; const top = !(i % 2); g.add(at(ball(top ? .13 : .1, [m.red, m.green, m.blue][i % 3]), Math.cos(a) * (top ? .99 : .87), top ? .8 : -.18, Math.sin(a) * (top ? .99 : .87))); } return g; };
export function stage(w, h, cam) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(w, h); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.0;
  const sc = new T.Scene(); sc.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), .03).texture; sc.environmentIntensity = .8;
  const k = new T.DirectionalLight(0xfff2d8, 2.3); k.position.set(-3, 5, 6); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.radius = 6; k.shadow.bias = -.0006; k.shadow.normalBias = .03; Object.assign(k.shadow.camera, { left: -8, right: 8, top: 4, bottom: -4 }); sc.add(k);
  const rim = new T.DirectionalLight(0x8fa8ff, 1.6); rim.position.set(4, 1, -3); sc.add(rim);
  return { r, sc, cam, shot: o => { sc.add(o); r.render(sc, cam); sc.remove(o); return r.domElement.toDataURL('image/png'); } };
}

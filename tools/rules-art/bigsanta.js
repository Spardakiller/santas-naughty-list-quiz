import { T, m, G, at, ball, box, cyl, ring, cap, tube, hat, furRing } from './kit.js';
const P = Math.PI, H = P / 2, red = m.red, fur = m.fur;
const fluff = (n, f) => G(...[...Array(n).keys()].map(f));
const mit = () => G(ball(.36, m.green), at(cap(.13, .2, m.green), .27, .1, .05, 0, 0, -.7));
export const body = () => G(
  at(ball(1.75, red), 0, -2.35, 0, 0, 0, 0, [1, 1.12, .88]), at(ball(1.12, red), 0, -1.05, -.05, 0, 0, 0, [1.18, .8, .85]),
  fluff(9, i => at(ball(.2 + .02 * Math.sin(i * 3), fur), 0, -1.2 - i * .24, 1.0 + .5 * Math.sin((i + 1.4) / 9 * 2.3))),
  at(ring(1.72, .17, m.ink), 0, -2.75, 0, H, 0, 0, [1, .9, 1.25]), at(box(.78, .62, .16, .08, m.gold), 0, -2.75, 1.62), at(box(.46, .3, .12, .04, m.ink), 0, -2.75, 1.7),
  // far arm, resting on his tummy
  at(cap(.36, .8, red), -1.36, -1.7, .35, .1, 0, .35), at(cap(.33, .55, red), -1.2, -2.25, 1.0, 1.0, 0, -.75), at(furRing(.27, .13), -.9, -2.2, 1.42, 1.1, 0, -.9), at(mit(), -.68, -2.12, 1.62, 0, 0, -1.0, 1),
  at(ball(1.0, m.skin), 0, .22, .1),
  // beard: three soft layers, then the moustache
  fluff(26, i => { const a = -P * .02 + (i / 25) * P * 1.04; return at(ball(.3, fur), Math.cos(a) * .92, .1 - Math.sin(a) * .72, .34 + .28 * Math.sin(a)); }), fluff(18, i => { const a = .16 + (i / 17) * (P - .32); return at(ball(.33, fur), Math.cos(a) * .7, -.1 - Math.sin(a) * .95, .55 + .22 * Math.sin(a)); }), fluff(12, i => { const a = .4 + (i / 11) * (P - .8); return at(ball(.33, fur), Math.cos(a) * .42, -.32 - Math.sin(a) * .82, .8); }), at(ball(.5, fur), 0, -.62, .72),
  ...[-1, 1].map(k => at(ball(.3, fur), k * .3, -.12, 1.06, 0, 0, k * -.38, [1.45, .72, .8])), at(ball(.19, m.redD), 0, -.38, 1.08, 0, 0, 0, [1.2, .7, .6]),
  at(ball(.2, m.pink), 0, .1, 1.18), ...[-1, 1].map(k => at(ball(.2, m.pink), k * .56, .02, .86, 0, 0, 0, [1, .7, .5])),
  ...[-1, 1].map(k => at(cap(.085, .24, fur), k * .36, .64, .99, 0, 0, H - k * .22)),
  at(furRing(.95, .24), 0, .95, .04, .14), at(hat(red, fur), .02, .98, .02, 0, 0, 0, 1.28));
export const eyes = () => G(...[-1, 1].map(k => G(at(ball(.17, m.white), k * .34, .38, .92), at(ball(.095, m.ink), k * .34 + .03, .38, 1.04), at(ball(.032, m.white), k * .34, .425, 1.12))));
export const lids = () => G(...[-1, 1].map(k => at(cap(.035, .2, m.brown), k * .34, .36, 1.08, 0, 0, H)));
export const arm = () => G(at(cap(.38, .85, red), 1.62, -1.35, .1, 0, 0, -.95), at(cap(.34, .75, red), 2.12, -.55, .35, .1, 0, .06), at(furRing(.32, .14), 2.1, .06, .4), at(mit(), 2.08, .42, .42, 0, 0, .12, 1.12));

// Where the quiz keeps its answers. This key is meant to be public: the database only allows the three quiz functions with it.
const NN = { bases: ['https://svhhjbotjlhogtynarir.supabase.co/rest/v1/rpc/', '/db/'], key: 'sb_publishable_vGVwvdY_Xb7Gt69rEI9cPg_F1skCalk' };

// "Play this round" on the host page opens try.html, which loads this same page three times (TV, phone, host) with ?try on the end.
// Those copies talk to try.html instead of the internet, so a try-out can never touch the real show.
if (new URLSearchParams(location.search).has('try')) {
  const role = location.hash.slice(1) || 'play', wait = {}, up = m => parent.postMessage(m, location.origin); let n = 0, begun = false;
  const go = () => { H.start(); H.begin(); };
  addEventListener('message', e => {
    const m = e.data || {}; if (e.origin !== location.origin || e.source !== parent) return;
    if (m.re && wait[m.re]) { m.err ? wait[m.re][1](new Error(m.err)) : wait[m.re][0](m.ok); delete wait[m.re]; }
    if (m.press && role === 'host') { const b = document.querySelector('#app [data-act="' + m.press + '"]' + (m.id ? '[data-id="' + m.id + '"]' : '')); if (b) b.click(); }
    if (m.again && role === 'host') go();
    if (m.sound !== undefined && role === 'tv') { Fx.pref = m.sound ? 'on' : 'off'; Fx.sync(); Sound.on(); }
  });
  NN.trying = true;
  NN.call = (fn, body) => parent === window ? Promise.reject(new Error('no page')) : new Promise((ok, no) => { const id = ++n; wait[id] = [ok, no]; up({ id, role, fn, body }); });
  NN.boot = () => { if (role === 'tv') { ui.tvOn = true; Fx.pref = 'off'; Fx.sync(); } };
  NN.drawn = () => {
    if (role !== 'host') return;
    if (!begun && S.quiz && S.state && S.loaded.scores && order().length === 5 && Object.keys(S.signup).length === 5) { begun = true; setTimeout(go, 0); }
    up({ bar: [...document.querySelectorAll(st0().status === 'burst' ? '[data-act=won]' : '.bar button')].slice(0, st0().status === 'burst' ? 9 : 2).map(b => ({ a: b.dataset.act, id: b.dataset.id, t: b.textContent, off: b.disabled })), st: eff() === 'intro' && !st0().chk ? 'rules' : eff(), type: (st0().rd || {}).type, artist: !!(st0().cur && st0().cur.drawer === 'pyou'), write: st0().status === 'write' });
  };
}

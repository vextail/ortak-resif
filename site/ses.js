// Tankin sesi: ilk dokunusla baslar (tarayici kurali), dosyalar da ancak o zaman iner. Secim hatirlanir, sekme gizlenince susar.
// is -> [dosya, siddet, hiz, sure sn (uzun isler)]
const OLAY = { yem: ['yem', .8, 1], mercan: ['yem', .6, .8], cam: ['cam', 1, 1, 9], kum: ['kum', .9, 1, 9], filtre: ['filtre', .6, 1], su: ['su', .7, 1], tatli: ['su', .5, 1.2], mineral: ['damla', .6, .85], oy: ['damla', .45, 1.15], gel: ['balik', 1, 1] };
const PAY = .1, DONGU = 28; // ortam.mp3: 28 sn'lik kusursuz dongu, bas ve sonunda pay var
export function sesKur({ sessiz = false, degisti = () => { } } = {}) {
  let istek = true, ctx = null, ana = null, acik = false; const tampon = {}, son = {}, calan = {};
  try { istek = localStorage.getItem('resif-ses') !== 'kapali'; } catch { }
  const al = ad => tampon[ad] ||= fetch(`./ses/${ad}.mp3`).then(r => { if (!r.ok) throw Error(ad); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).catch(() => { delete tampon[ad]; return null; });
  const durum = a => { if (acik !== a) { acik = a; degisti(a); } };
  async function ac() {
    istek = true; const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    if (!ctx) {
      ctx = new C(); ana = ctx.createGain(); ana.gain.value = 0; ana.connect(ctx.destination);
      al('ortam').then(b => { if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = PAY; s.loopEnd = PAY + DONGU; g.gain.value = .5; s.connect(g).connect(ana); s.start(0, PAY); });
      for (const ad of new Set(Object.values(OLAY).map(x => x[0]))) al(ad);
    }
    try { await ctx.resume(); } catch { } if (!istek || ctx.state !== 'running') return;
    const t = ctx.currentTime; ana.gain.cancelScheduledValues(t); ana.gain.setValueAtTime(ana.gain.value, t); ana.gain.linearRampToValueAtTime(1, t + 1.2); durum(true);
  }
  function kapat() { istek = false; durum(false); if (!ctx) return; const t = ctx.currentTime; ana.gain.cancelScheduledValues(t); ana.gain.setValueAtTime(ana.gain.value, t); ana.gain.linearRampToValueAtTime(0, t + .2); setTimeout(() => { if (!istek) ctx.suspend(); }, 260); }
  async function cal(k, benim) {
    if (!acik || !OLAY[k]) return; const [ad, siddet, hiz, uzun] = OLAY[k], an = performance.now(); if (an - (son[ad] || -9e9) < (benim ? 80 : 1200)) return; son[ad] = an;
    const b = await al(ad); if (!b || !acik || performance.now() - an > 1500) return; // gec inen ses goruntuden kopuk calmasin
    const t = ctx.currentTime, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = hiz * (uzun ? 1 : .96 + Math.random() * .08); g.gain.value = siddet * (benim ? 1 : .45); s.connect(g).connect(ana); s.start();
    if (uzun) { if (calan[ad]) try { calan[ad].stop(); } catch { } calan[ad] = s; g.gain.setValueAtTime(g.gain.value, t + uzun - .5); g.gain.linearRampToValueAtTime(0, t + uzun); s.stop(t + uzun + .05); }
  }
  if (!sessiz) {
    const ilk = e => { if (e.target?.closest?.('#sesac')) return; if (acik || !istek) return; ac(); }; for (const o of ['pointerup', 'click', 'keydown']) addEventListener(o, ilk, true);
    document.addEventListener('visibilitychange', () => { if (!ctx || !istek) return; document.hidden ? ctx.suspend() : ctx.resume().catch(() => { }); });
  }
  return { cal, acik: () => acik, cevir() { acik ? kapat() : ac(); try { localStorage.setItem('resif-ses', istek ? 'acik' : 'kapali'); } catch { } }, ic: () => ({ ctx, ana, tampon }) };
}

// Tarayicinin tanka baglantisi. Sunucu varsa ortak tank, yoksa ayni kurallarla tek kisilik tank.
import { Oda, SIFAT, HAYVAN } from './oda.js';
const oku = (k, y) => { try { return JSON.parse(localStorage.getItem(k)) ?? y; } catch { return y; } }, yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
export function ben() { let b = oku('resif-ben'); if (!b?.no || !SIFAT[b.ad?.[0]] || !HAYVAN[b.ad?.[1]]) { const r = crypto.getRandomValues(new Uint32Array(4)); b = { no: r[2].toString(36) + r[3].toString(36), ad: [r[0] % SIFAT.length, r[1] % HAYVAN.length] }; yaz('resif-ben', b); } return b; }
export async function baglan({ tek, kayitsiz, saat, veri, al, turler }) {
  const b = ben(); let ws = null, yol = null, canli = false, bek = 1000;
  const yerel = () => { const o = new Oda({ veri: veri || (kayitsiz ? null : oku('resif-tek')), saat, turler, sinirsiz: kayitsiz, gonder: (_, m) => al(kayitsiz ? m : structuredClone(m)), kaydet: () => { if (!kayitsiz) yaz('resif-tek', o.veri()); } }); yol = m => o.mesaj('ben', m); o.gir('ben', b.no, b.ad); return o; };
  const dene = ilk => new Promise(c => { let bitti = false; const son = x => { if (!bitti) { bitti = true; c(x); } }; try { ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); } catch { return son(false); } if (ilk) setTimeout(() => { if (!bitti) { ws.onclose = null; ws.close(); son(false); } }, 4000);
    ws.onopen = () => ws.send(JSON.stringify({ t: 'gir', no: b.no, ad: b.ad })); ws.onmessage = e => { const m = JSON.parse(e.data); al(m); if (m.t === 'tam') { canli = true; bek = 1000; al({ t: 'hat', acik: true }); son(true); } };
    ws.onclose = () => { son(false); if (canli) { al({ t: 'hat', acik: false }); setTimeout(() => dene(false), bek + Math.random() * 500); bek = Math.min(20000, bek * 1.7); } }; });
  let oda = null; if (tek || !await dene(true)) oda = yerel(); else yol = m => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
  return { ortak: !oda, oda, ben: b, is: k => yol({ t: 'is', k }), oy: k => yol({ t: 'oy', k }) };
}

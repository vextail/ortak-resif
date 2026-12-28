// Ortak tankin Cloudflare sunucusu. Tek bir Durable Object herkesi ayni tankta toplar; kurallar site/oda.js icinde.
// Kimse bir sey yapmazken nesne uyur, baglantilar acik kalir; uyaninca kisiler baglantilarin uzerindeki notlardan geri kurulur.
import { DurableObject } from 'cloudflare:workers';
import { Oda } from '../site/oda.js';
const AG_HAT = 60, EN_COK = 5000, ILETI = 4096;
// IPv6'da ev basina /64 verilir, son yarisi sayilmaz
const agi = ip => { if (!ip.includes(':')) return ip; const [a, b] = ip.split('::'), x = a.split(':').filter(Boolean), y = b === undefined ? [] : b.split(':').filter(Boolean); return [...x, ...Array(b === undefined ? 0 : Math.max(0, 8 - x.length - y.length)).fill('0'), ...y].slice(0, 4).join(':'); };

export class Tank extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.hat = new Map(); this.sel = new WeakMap();
    ctx.blockConcurrencyWhile(async () => {
      this.tuz = await ctx.storage.get('tuz'); if (!this.tuz) { this.tuz = crypto.randomUUID(); await ctx.storage.put('tuz', this.tuz); }
      this.oda = new Oda({ veri: await ctx.storage.get('tank'), kaydet: () => { ctx.storage.put('tank', this.oda.veri()); }, gonder: (id, m) => { try { this.hat.get(id)?.send(JSON.stringify(m)); } catch { } } });
      for (const w of ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (!a) continue; this.hat.set(a.id, w); if (a.anahtar) this.oda.kisi.set(a.id, { anahtar: a.anahtar, ad: a.ad, ag: a.ag, pay: 10 }); }
    });
  }
  // ag adresi ham haliyle hicbir yere yazilmaz
  async ag(ip) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(this.tuz + agi(ip))); return [...new Uint8Array(h, 0, 8)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  async fetch(q) {
    const ag = await this.ag(q.headers.get('CF-Connecting-IP') || ''), acik = this.ctx.getWebSockets();
    if (acik.length >= EN_COK || acik.filter(w => w.deserializeAttachment()?.ag === ag).length >= AG_HAT) return new Response('Tank kalabalık', { status: 503 });
    const { 0: istemci, 1: s } = new WebSocketPair(), id = crypto.randomUUID().slice(0, 13); this.ctx.acceptWebSocket(s); s.serializeAttachment({ id, ag }); this.hat.set(id, s);
    return new Response(null, { status: 101, webSocket: istemci });
  }
  async webSocketMessage(w, v) {
    const a = w.deserializeAttachment(); if (!a) return; if (typeof v !== 'string' || v.length > ILETI) return this.kapat(w, 1009);
    // surekli ileti yagdiran hat kapatilir (gunluk ucretsiz hak korunur)
    const t = Date.now(), y = this.sel.get(w) || { t, n: 0 }; if (t - y.t > 10000) { y.t = t; y.n = 0; } this.sel.set(w, y); if (++y.n > 60) return this.kapat(w, 1008);
    let j; try { j = JSON.parse(v); } catch { return; } if (!j || typeof j !== 'object') return;
    if (a.anahtar) return this.oda.mesaj(a.id, j);
    if (j.t !== 'gir') return; a.anahtar = typeof j.no === 'string' && j.no ? j.no.slice(0, 40) : a.id; this.oda.gir(a.id, a.anahtar, j.ad, a.ag); ({ ad: a.ad, anahtar: a.anahtar } = this.oda.kisi.get(a.id)); w.serializeAttachment(a);
  }
  kapat(w, kod) { const a = w.deserializeAttachment(); if (a && this.hat.delete(a.id)) this.oda.cik(a.id); try { kod ? w.close(kod) : w.close(); } catch { } }
  webSocketClose(w) { this.kapat(w); }
  webSocketError(w) { this.kapat(w); }
}

export default {
  fetch(q, env) {
    const u = new URL(q.url); if (u.pathname !== '/ws') return env.ASSETS.fetch(q);
    if (q.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return new Response('WebSocket gerekir', { status: 426 });
    const o = q.headers.get('Origin'); if (o) { let h = ''; try { h = new URL(o).host; } catch { } if (h !== u.host) return new Response('Yasak', { status: 403 }); }
    return env.TANK.get(env.TANK.idFromName('ortak'), { locationHint: 'eeur' }).fetch(q);
  }
};

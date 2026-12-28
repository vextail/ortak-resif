// Ortak tankin kurallari: kim ne yapabilir, ne kadar beklenir, gunluge ne yazilir.
// Tasiyicidan bagimsizdir: yerel sunucu, Cloudflare ve tek kisilik deneme ayni sinifi kullanir.
import * as D from './denge.js';
import { TURLER, HEDEF, TAVAN, YERLI } from './turler.js';
export const SIFAT = ['Mavi', 'Sakin', 'Meraklı', 'Gece', 'Benekli', 'Hızlı', 'Minik', 'Uykucu', 'Neşeli', 'Gümüş', 'Çizgili', 'Kıvırcık', 'Sabırlı', 'Parlak', 'Utangaç', 'Tuzlu'];
export const HAYVAN = ['Vatoz', 'Denizatı', 'Ahtapot', 'Yengeç', 'Kalamar', 'Karides', 'Balina', 'Yunus', 'Kaplumbağa', 'Istakoz', 'Deniz Yıldızı', 'Fok', 'Mürekkep Balığı', 'Orkinos', 'Kefal', 'Midye'];
export const adi = a => SIFAT[a[0]] + ' ' + HAYVAN[a[1]];
const DK = 6e4, SA = 36e5;
// ara: tank icin en az bekleme, gun: 24 saatte en fazla, kisi: ayni kisinin beklemesi
export const KURAL = {
  yem: { ara: 2 * SA, gun: 5, kisi: 6 * SA }, mercan: { ara: 8 * SA, gun: 2, kisi: 20 * SA }, filtre: { ara: 4 * SA, gun: 3, kisi: 8 * SA },
  su: { ara: 2 * SA, gun: 4, kisi: 6 * SA }, tatli: { ara: 10 * DK, gun: 12, kisi: 30 * DK }, mineral: { ara: 2 * SA, gun: 4, kisi: 6 * SA }, isi: { ara: 30 * DK, gun: 12, kisi: 2 * SA },
  cam: { ara: 20 * DK, gun: 12, kisi: 2 * SA }, kum: { ara: 20 * DK, gun: 12, kisi: 2 * SA }
};
const GUN = 24 * SA, AG_GUN = 100; // ayni agdan (ev, okul) gunde en fazla destek
export const HAK = 10; // bir kisinin gunluk destegi
const gunNo = t => Math.floor((t + 3 * SA) / GUN); // gun Turkiye saatiyle gece yarisi doner

export class Oda {
  // gonder(id, ileti): tek kisiye; kaydet(veri): kalici yaz; saat(): simdiki an
  constructor({ veri, gonder, kaydet = () => { }, saat = () => Date.now(), sinirsiz = false, turler = TURLER.filter(x => x.hazir) }) {
    const v = veri && veri.d?.s === 2 && veri.d.cam?.length === D.NX * D.NY && veri.d.kum?.length === D.KX * D.KZ ? veri : null;
    this.d = v ? v.d : D.yeni(saat()); this.gunluk = v?.gunluk || []; this.yap = v?.yap || {}; this.ks = v?.ks || {}; this.halk = v?.halk || { oy: {}, gelen: [], gun: 0, kim: {}, ag: {} }; Object.assign(this, { turler, gonder, kaydet, saat, sinirsiz }); this.kisi = new Map(); this.sira = this.gunluk.at(-1)?.n || 0;
  }
  veri() { return { d: this.d, gunluk: this.gunluk, yap: this.yap, ks: this.ks, halk: this.halk }; }
  herkes(m, haric) { for (const id of this.kisi.keys()) if (id !== haric) this.gonder(id, m); }
  // k isi bu kisi icin ne zaman acilir; neden: tank | gun | kisi
  acilis(k, anahtar) {
    if (this.sinirsiz) return { an: 0 }; const K = KURAL[k], t = this.saat(), l = (this.yap[k] || []).filter(x => t - x < GUN), e = { an: 0 }; const ek = (an, neden) => { if (an > t && an > e.an) { e.an = an; e.neden = neden; } };
    if (l.length) ek(l.at(-1) + K.ara, 'tank'); if (l.length >= K.gun) ek(l[l.length - K.gun] + GUN, 'gun'); ek((this.ks[anahtar]?.[k] || 0) + K.kisi, 'kisi'); return e;
  }
  bekle(anahtar) { return Object.fromEntries(Object.keys(KURAL).map(k => [k, this.acilis(k, anahtar)])); }
  // sonraki balik: herkes gunde HAK kadar destek verir, hedefi dolan ve tanki dengede bulan balik gelir
  adaylar() { const h = this.halk; return YERLI + h.gelen.length >= TAVAN ? [] : this.turler.filter(x => !h.gelen.some(g => g.k === x.k)).slice(0, 3).map(x => x.k); }
  hedef() { return HEDEF[Math.min(this.halk.gelen.length, HEDEF.length - 1)]; }
  dengede() { return !!this.d.iyi && D.skor(this.d) >= 80; }
  halkOzet() { const h = this.halk, hedef = this.hedef(); return { hedef, dengede: this.dengede(), aday: this.adaylar().map(k => ({ k, oy: h.oy[k] || 0 })), gelen: h.gelen }; }
  // kisinin bugun verdigi destekler: { tur: sayi } (ilk surumde yalnizca tur adiydi)
  oylarim(anahtar) { const x = this.halk.gun === gunNo(this.saat()) && Object.hasOwn(this.halk.kim, anahtar) ? this.halk.kim[anahtar] : null; return typeof x === 'string' ? { [x]: 1 } : { ...x }; }
  kalan(anahtar) { return this.sinirsiz ? HAK : Math.max(0, HAK - Object.values(this.oylarim(anahtar)).reduce((t, n) => t + n, 0)); }
  oy(id, p, k) {
    const h = this.halk, t = this.saat(), g = gunNo(t); if (!this.adaylar().includes(k)) return; if (h.gun !== g) { h.gun = g; h.kim = {}; h.ag = {}; }
    if (!this.sinirsiz) { if (!this.kalan(p.anahtar)) return this.gonder(id, { t: 'hayir', soz: 'Bugünkü desteklerini verdin, yarın yine gel.' }); if (p.ag && (h.ag[p.ag] || 0) >= AG_GUN) return this.gonder(id, { t: 'hayir', soz: 'Bu ağdan bugün çok destek geldi, yarın yine dene.' }); }
    const x = this.oylarim(p.anahtar); x[k] = (x[k] || 0) + 1; h.kim[p.anahtar] = x; if (p.ag) h.ag[p.ag] = (h.ag[p.ag] || 0) + 1; h.oy[k] = (h.oy[k] || 0) + 1; h.son = p.ad; D.ilerle(this.d, t);
    this.herkes({ t: 'oy', kim: id, ad: p.ad, k, halk: this.halkOzet() }); this.gelis(); this.kaydet();
  }
  gelis() {
    const h = this.halk, hedef = this.hedef(), k = this.adaylar().filter(k => (h.oy[k] || 0) >= hedef).sort((a, b) => h.oy[b] - h.oy[a])[0]; if (!k || !this.dengede()) return;
    const n = h.oy[k]; delete h.oy[k]; h.gelen.push({ k, n, z: this.saat() }); this.d.yuk = +(1 + h.gelen.reduce((t, g) => t + (TURLER.find(x => x.k === g.k)?.yuk || .1), 0)).toFixed(2);
    const o = this.yaz({ k: 'gel', ad: h.son || [0, 0], r: { k, n } }); this.herkes({ t: 'gel', o, d: this.d, simdi: this.saat(), halk: this.halkOzet() }); this.kaydet();
  }
  gir(id, anahtar, ad, ag) {
    if (!Array.isArray(ad) || !Number.isInteger(ad[0]) || !Number.isInteger(ad[1]) || !SIFAT[ad[0]] || !HAYVAN[ad[1]]) ad = [0, 0];
    if (anahtar in {}) anahtar = id; // __proto__ gibi adlar ortak kaydi bozamaz
    this.kisi.set(id, { anahtar, ad, ag, pay: 10 }); D.ilerle(this.d, this.saat()); this.gelis();
    this.gonder(id, { t: 'tam', simdi: this.saat(), d: this.d, gunluk: this.gunluk, bekle: this.bekle(anahtar), kisi: this.kisi.size, ben: id, halk: this.halkOzet(), oylarim: this.oylarim(anahtar), kalan: this.kalan(anahtar) }); this.herkes({ t: 'kisi', n: this.kisi.size }, id);
  }
  cik(id) { if (this.kisi.delete(id)) { this.herkes({ t: 'kisi', n: this.kisi.size }); } }
  yaz(o) { o.n = ++this.sira; o.z = this.saat(); this.gunluk.push(o); if (this.gunluk.length > 60) this.gunluk.shift(); return o; }
  mesaj(id, m) {
    const p = this.kisi.get(id); if (!p || !m || typeof m !== 'object') return; const t = this.saat();
    // ileti yagmuruna karsi: saniyede en fazla 2, ani 10
    const g = Date.now(); p.pay = Math.min(10, p.pay + (g - (p.g || g)) * .002); p.g = g; if (p.pay < 1) return; p.pay--;
    if (m.t === 'oy' && typeof m.k === 'string') return this.oy(id, p, m.k);
    if (m.t === 'is' && Object.hasOwn(KURAL, m.k)) {
      const a = this.acilis(m.k, p.anahtar); if (a.an) return this.gonder(id, { t: 'hayir', k: m.k, bekle: this.bekle(p.anahtar) });
      D.ilerle(this.d, t); const r = D.IS[m.k](this.d); if (r.olmaz) return this.gonder(id, { t: 'hayir', k: m.k, soz: r.olmaz, bekle: this.bekle(p.anahtar) });
      (this.yap[m.k] = (this.yap[m.k] || []).filter(x => t - x < GUN)).push(t); (this.ks[p.anahtar] ||= {})[m.k] = t; this.temizlik(t);
      const o = this.yaz({ k: m.k, ad: p.ad, r }); for (const [k, q] of this.kisi) this.gonder(k, { t: 'is', kim: id, o, simdi: t, d: this.d, bekle: this.bekle(q.anahtar) }); this.gelis(); this.kaydet();
    }
  }
  temizlik(t) { for (const a in this.ks) { for (const k in this.ks[a]) if (t - this.ks[a][k] > GUN) delete this.ks[a][k]; if (!Object.keys(this.ks[a]).length) delete this.ks[a]; } }
}

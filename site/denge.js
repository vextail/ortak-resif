// Tankin dengesi. Cizimden bagimsizdir: tarayicida da sunucuda da ayni dosya calisir.
// Durum, son hesaptan bu yana gecen sureye gore ilerletilir; tank kimse bakmazken de yasar.
export const NX = 30, NY = 10, KX = 30, KZ = 6; // on camdaki yosun ve kumdaki tortu izgaralari
const sik = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), yum = (a, b, x) => { x = sik((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const zar = (x, y) => Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1, ort = a => a.reduce((t, x) => t + x, 0) / a.length;
// yosun kenarlarda ve isigin vurdugu orta yukseklikte once tutunur; tortu cukurlarda toplanir
export const HUY = Array.from({ length: NX * NY }, (_, i) => { const x = i % NX, y = i / NX | 0; return .62 + .5 * zar(x, y) + .35 * Math.abs(x / (NX - 1) * 2 - 1) ** 3 + .15 * Math.sin(y / NY * 3.1); });
export const KHUY = Array.from({ length: KX * KZ }, (_, i) => { const x = i % KX, z = i / KX | 0; return .45 + .75 * zar(x + 7, z + 3) + .35 * Math.sin(x * .7 + z) ** 2; });

export const yeni = simdi => ({ s: 2, dogum: simdi, son: simdi, aclik: .35, mac: .3, kir: 8, su: 1, tuz: 35, isi: 25.4, guc: 3.5, min: 8.6, filtre: .15, sok: 0, balik: 1, mercan: 1, iyi: simdi, rekor: 0, cam: HUY.map(h => +(h * .1).toFixed(3)), kum: KHUY.map(h => +(h * .08).toFixed(3)) });
export const tuzluluk = d => d.tuz / d.su, yosun = d => ort(d.cam), tortu = d => ort(d.kum);
// odanin sicakligi gunlere yayilan yavas bir dalgayla degisir; isitici bunun ustune ekler
export const oda = ms => { const g = ms / 864e5; return 21.8 + 2.7 * Math.sin(g * 1.13) + .7 * Math.sin(g * 6.2832 - 2.2); };
export const skor = d => Math.round(100 * sik(.45 * d.balik + .45 * d.mercan + .1 * (1 - yum(.3, 1, yosun(d)))));

// zorlanma: 0 rahat, 1 cok kotu
export const zor = d => { const t = tuzluluk(d); return { aclik: yum(.7, 1.45, d.aclik), mac: yum(.85, 1.6, d.mac), kir: yum(18, 60, d.kir), tuz: Math.max(yum(36.3, 40, t), yum(33.6, 30.5, t)), isi: Math.max(yum(27.2, 30.5, d.isi), yum(23.8, 20.5, d.isi)), min: Math.max(yum(7.2, 4.8, d.min), yum(10.8, 14, d.min)), sok: yum(.25, .8, d.sok), yosun: yum(.45, 1, yosun(d)) }; };

export function ilerle(d, simdi) {
  let kalan = sik((simdi - d.son) / 36e5, 0, 24 * 60), an = Math.max(d.son, simdi) - kalan * 36e5; d.son = Math.max(d.son, simdi); if (!kalan) return d;
  let y = yosun(d), k = tortu(d), buyu = 0, cok = 0;
  while (kalan > 1e-9) {
    const yuk = d.yuk || 1, h = Math.min(.25, kalan), g = h / 24, sf = 1 - .8 * d.filtre * d.filtre; kalan -= h; an += h * 36e5;
    d.aclik = Math.min(1.4, d.aclik + h / 32 * (1 - .45 * d.aclik));   // ac balik yavaslar, daha az harcar
    d.mac = Math.min(1.5, d.mac + h / 95);                            // mercanlar isikla da beslenir, gec acikir
    d.kir += (.25 * yuk + 1.6 * k - d.kir * .075 * (.25 + .75 * sf)) * g;   // tortu curur; tikali filtre az arindirir
    d.filtre = Math.min(1, d.filtre + (.16 + .25 * k) * g);
    d.su = Math.max(.8, d.su - .015 * g);                              // yalniz su buharlasir, tuz kalir
    d.isi += (oda(an) + d.guc - d.isi) * (1 - Math.exp(-h / 6));
    d.min -= .38 * (.25 + .75 * d.mercan) * g * sik(d.min / 5);       // mercan iskeletini bundan orer
    d.sok *= Math.exp(-h / 9);
    const b = (.040 + .15 * Math.min(2.5, d.kir / 15) + .05 * yum(26.5, 30, d.isi) - (y > .02 ? .05 : 0)) * g; buyu += b; y = sik(y + b); // salyangozlar bir kismini yer
    const c = .075 * yuk * g; cok += c; k = sik(k + c);
    const z = zor(d), zb = Math.max(z.aclik, z.kir, z.tuz, z.isi, z.sok), zm = Math.max(z.kir, z.tuz, z.isi, z.min, z.sok * .8, z.yosun * .7, z.mac * .5);
    d.balik += (1 - zb - d.balik) * (1 - Math.exp(-h / 9));
    d.mercan += (1 - zm - d.mercan) * (1 - Math.exp(-h / (1 - zm < d.mercan ? 60 : 90 - 25 * (1 - sik(d.mac))))); // gec solar, daha gec toparlar; tok mercan cabuk
    if (.45 * d.balik + .45 * d.mercan < .72) d.iyi = 0; else if (!d.iyi) d.iyi = an; if (d.iyi) d.rekor = Math.max(d.rekor, an - d.iyi);
  }
  for (let i = 0; i < d.cam.length; i++) d.cam[i] = sik(d.cam[i] + buyu * HUY[i]);
  for (let i = 0; i < d.kum.length; i++) d.kum[i] = sik(d.kum[i] + cok * KHUY[i]);
  return d;
}

const cok = (d, m) => { for (let i = 0; i < d.kum.length; i++) d.kum[i] = sik(d.kum[i] + m * KHUY[i] * (Math.abs(i % KX - KX / 2) < 7 ? 1.7 : .5)); };
// Isler: durumu degistirir, ne oldugunu soyler
export const IS = {
  // bir olcu yem, balik sayisi arttikca daha az doyurur
  yem(d) { const olcu = .4 / (d.yuk || 1), yenen = Math.min(olcu, Math.max(0, d.aclik)), artan = 1 - yenen / olcu; d.aclik -= yenen; d.kir += .8 * (1 - artan) + 1.6 * artan; cok(d, .015 + .12 * artan); return { artan: +artan.toFixed(2) }; },
  mercan(d) { const artan = 1 - Math.min(.6, d.mac) / .6; d.mac = Math.max(0, d.mac - .6); d.kir += .5 + 1.8 * artan; return { artan: +artan.toFixed(2) }; },
  filtre(d) { const once = d.filtre; d.filtre = .04; if (once < .25) d.kir += 1.5; return { once: +once.toFixed(2) }; }, // temiz filtreyi yikamak yararli bakterileri goturur
  su(d) { const once = d.kir; d.kir *= .88; d.tuz = d.tuz * .88 + 35 * d.su * .12; d.min += (8.6 - d.min) * .12; d.sok += .17; return { fark: +(once - d.kir).toFixed(1), sok: +d.sok.toFixed(2) }; },
  tatli(d) { if (d.su >= 1.08) return { olmaz: 'Tank dolu, daha fazla su almaz.' }; d.su += .01; return { tuz: +tuzluluk(d).toFixed(1) }; },
  mineral(d) { d.min += .6; return { min: +d.min.toFixed(1) }; },
  // isiticiyi, suyu 25,5 dereceye getirecek yone en fazla bir derece cevirir
  isi(d) { const y = sik(d.guc + sik(25.5 - oda(d.son) - d.guc, -1, 1), 0, 8), f = y - d.guc; if (Math.abs(f) < .25) return { olmaz: 'Isıtıcı zaten doğru ayarda.' }; d.guc = y; return { yon: Math.sign(f), hedef: +(oda(d.son) + y).toFixed(1) }; },
  cam(d) { const n = yosun(d); if (n < .02) return { olmaz: 'Cam zaten tertemiz.' }; d.cam.fill(0); return { n: +n.toFixed(2) }; },
  kum(d) { const n = tortu(d); if (n < .02) return { olmaz: 'Kum zaten tertemiz.' }; d.kum.fill(0); return { n: +n.toFixed(2) }; }
};

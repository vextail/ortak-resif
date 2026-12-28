// Bakim arayuzu: raftaki her kutu bir degeri acik gosterir; kutuya tek dokunus o isi yapar. Gunluk kimin ne yaptigini yazar.
import { adi } from './oda.js';
import { sesKur } from './ses.js';
import { TURLER, YERLILER, SALYANGOZ } from './turler.js';
const IKON = {
  yem: '<path d="M3 12c3-5 9-6 13-2l4-3v10l-4-3c-4 4-10 3-13-2z"/><path d="M8 11h.01"/>',
  mercan: '<path d="M12 21v-8M12 16c-4 0-5-2.5-5-6M12 14c4 0 5-2.5 5-6M12 13V5M7 10V6.5M4.5 8.5L7 10.5M17 8V4M19.5 6.5L17 9M8 21h8"/>',
  cam: '<rect x="4" y="8" width="16" height="8" rx="2"/><path d="M8 8V5h8v3M6 20h12"/>',
  kum: '<path d="M14 3v11M18 3v11M14 14h4M16 14v3M3 20c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M5 15h.01M8.5 13h.01M9 16.5h.01"/>',
  filtre: '<path d="M4 5h16l-6 7.5V19l-4 2v-8.5z"/>',
  su: '<path d="M4 10a8 8 0 0 1 14-3.5M18.5 3v4h-4M20 14a8 8 0 0 1-14 3.5M5.5 21v-4h4"/>',
  tatli: '<path d="M12 3.5s6 6.3 6 10.7a6 6 0 0 1-12 0c0-4.4 6-10.7 6-10.7zM12 11.5v5.5M9.25 14.25h5.5"/>',
  mineral: '<path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 15h9"/>',
  isi: '<path d="M14 14.5V5a2 2 0 0 0-4 0v9.5a4 4 0 1 0 4 0zM12 9v8M17 6h3M17 9.5h2"/>'
};
const tr = (x, k = 0) => x.toLocaleString('tr-TR', { minimumFractionDigits: k, maximumFractionDigits: k });
const sure = ms => { const d = Math.max(1, Math.ceil(ms / 6e4)); return d < 60 ? d + ' dk' : d < 1440 ? Math.floor(d / 60) + ' sa' + (d % 60 ? ' ' + d % 60 + ' dk' : '') : Math.floor(d / 1440) + ' gün'; };
const kisa = ms => ms < 36e5 ? Math.max(1, Math.ceil(ms / 6e4)) + ' dk' : Math.ceil(ms / 36e5) + ' sa';
const once = ms => ms < 9e4 ? 'az önce' : (ms < 36e5 ? Math.round(ms / 6e4) + ' dk' : ms < 864e5 ? Math.round(ms / 36e5) + ' saat' : Math.round(ms / 864e5) + ' gün') + ' önce';
const kac = (x, ...e) => { let i = 0; while (i < e.length && x >= e[i]) i++; return i; };

export function arayuzKur(o) {
  const { T_, D } = o, ui = document.getElementById('ui'), T = d => D.tuzluluk(d), yuzde = v => '%' + tr(v * 100);
  // ad: deger, is: dugme, v: deger, ol: olcek, iyi: iyi aralik, hal: 0 iyi 1 dikkat 2 kotu, bit: gunluk satiri
  const IS = {
    yem: { ad: 'Balıklar', is: 'Yem ver', v: d => d.aclik, ol: [0, 1.4], iyi: [0, .7], y: v => ['Tok', 'Acıkıyor', 'Aç', 'Çok aç'][kac(v, .35, .7, 1.1)], hal: v => kac(v, .7, 1.1), bit: r => r.artan > .7 ? 'yem verdi ama balıklar toktu, çoğu dibe çöktü' : r.artan > .25 ? 'yem verdi, bir kısmı arttı' : 'balıkları besledi' },
    mercan: { ad: 'Mercanlar', is: 'Plankton', v: d => d.mac, ol: [0, 1.5], iyi: [0, .85], y: v => ['Tok', 'Acıkıyor', 'Aç'][kac(v, .45, .85)], hal: v => kac(v, .85, 1.25), bit: r => r.artan > .5 ? 'mercanlara plankton verdi, fazlası suda kaldı' : 'mercanları besledi' },
    cam: { ad: 'Yosun', is: 'Camı sil', v: () => o.kir('cam'), ol: [0, 1], iyi: [0, .35], y: yuzde, hal: v => kac(v, .35, .65), bit: () => 'camı sildi' },
    kum: { ad: 'Tortu', is: 'Süpür', v: () => o.kir('kum'), ol: [0, 1], iyi: [0, .4], y: yuzde, hal: v => kac(v, .4, .7), bit: () => 'kumu süpürdü' },
    filtre: { ad: 'Filtre kiri', is: 'Yıka', v: d => d.filtre, ol: [0, 1], iyi: [0, .55], y: yuzde, hal: v => kac(v, .55, .85), bit: r => r.once < .25 ? 'temiz filtreyi yıkadı, yararlı bakteriler azaldı' : 'filtreyi yıkadı' },
    su: { ad: 'Nitrat', is: 'Su değiştir', v: d => d.kir, ol: [0, 60], iyi: [0, 18], y: v => tr(v) + ' mg/L', hal: v => kac(v, 18, 36), bit: r => `suyu tazeledi, nitrat ${tr(r.fark, 1)} düştü` },
    tatli: { ad: 'Tuzluluk', is: 'Tatlı su', v: T, ol: [30, 40], iyi: [33.6, 36.3], y: v => '‰ ' + tr(v, 1), hal: v => v > 33.6 && v < 36.3 ? 0 : v > 32 && v < 38 ? 1 : 2, bit: r => `tatlı su ekledi, tuzluluk binde ${tr(r.tuz, 1)}` },
    mineral: { ad: 'Mineral', is: 'Ekle', v: d => d.min, ol: [4, 14], iyi: [7.2, 10.8], y: v => tr(v, 1) + ' dKH', hal: v => v > 7.2 && v < 10.8 ? 0 : v > 5.8 && v < 12.4 ? 1 : 2, bit: r => `mineral ekledi, ${tr(r.min, 1)} dKH oldu` },
    isi: { ad: 'Sıcaklık', is: 'Ayarla', v: d => d.isi, ol: [19, 32], iyi: [23.8, 27.2], y: v => tr(v, 1) + ' °C', hal: v => v > 23.8 && v < 27.2 ? 0 : v > 22 && v < 29 ? 1 : 2, bit: r => `${r.yon > 0 ? 'ısıtıcıyı açtı' : 'ısıtıcıyı kıstı'}, su ${tr(r.hedef, 1)} dereceye gidiyor` }
  };
  ui.innerHTML = `<div id="adlar"></div><div id="ustsol"><b></b><span><span class="uz2">Balıklar</span><span class="dr2"></span> <em></em></span><span>Mercanlar <em></em></span><p class="nufus"></p></div><div id="ustsag"><span><i></i><span id="kisi"></span></span><button id="sesac" aria-label="Sesi aç" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="sv" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/><path class="sy" d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button><button id="gunac" aria-label="Bakım günlüğü" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 9h6M9 13h6"/></svg><span>Günlük</span></button></div>
  <div id="haber" role="status" aria-live="polite"></div><section id="gunluk" hidden aria-label="Bakım günlüğü"><h2>Bakım günlüğü</h2><p class="nufus"></p><ol></ol><footer>Palyaço balığı: <a href="https://sketchfab.com/3d-models/47ba2679d91a4f14b3fc0bf8e3805af5" target="_blank" rel="noopener">Clownfish</a>, zixisun51, <a href="https://creativecommons.org/licenses/by/4.0/deed.tr" target="_blank" rel="noopener">CC BY 4.0</a>, sadeleştirildi. Diğer canlılar: ffishAsia ve floraZia. Mercanlar: Smithsonian. Kum ve kaya: Poly Haven. Sesler: ElevenLabs.</footer></section>
  <section id="halk" hidden aria-label="Sıradaki balık"><p></p><div></div></section>
  <nav id="raf" aria-label="Tankın değerleri ve bakım işleri">${Object.entries(IS).map(([k, i]) => { const [a, b] = i.ol, z = x => (x - a) / (b - a) * 100; return `<button class="is" id="is-${k}"><small>${i.ad}</small><b></b><span class="cub"><i style="left:${z(i.iyi[0])}%;right:${100 - z(i.iyi[1])}%"></i><u></u></span><span class="alt"><svg viewBox="0 0 24 24" aria-hidden="true">${IKON[k]}</svg><span>${i.is}</span></span></button>`; }).join('')}</nav>`;
  if (/[?&]cekim\b/.test(location.search)) ui.classList.add('cekim'); // ?deneme&cekim : ekran kaydi icin deneme dugmeleri gizli
  const $ = s => ui.querySelector(s), gun = $('#gunluk'); let bekle = {}, gunluk = [], kisi = 1, mesaj = null, mBit = 0, bagli = true, hat = null, kimim = null; const yolda = {};
  const benler = new Set((() => { try { return JSON.parse(localStorage.getItem('resif-isler')) || []; } catch { return []; } })()), benim = x => benler.has(x.n + '/' + x.k), benEkle = x => { benler.add(x.n + '/' + x.k); if (!o.deneme) try { localStorage.setItem('resif-isler', JSON.stringify([...benler].slice(-60))); } catch { } };
  const yaz = (e, t) => { if (e.textContent !== t) e.textContent = t; }, kacis = t => t.replace(/[<>&]/g, ''), de = (t, sn = 5) => { mesaj = t; mBit = performance.now() + sn * 1000; ciz(); }, tur = k => TURLER.find(t => t.k === k), satir = x => x.k === 'gel' ? `tanka ${x.r.n} destekle katıldı` : IS[x.k].bit(x.r), kimin = x => x.k === 'gel' ? tur(x.r.k).ad : benim(x) ? 'Sen' : adi(x.ad);
  const ONERI = { yem: ['Balıklar acıktı, yem bekliyorlar.', 'Balıklar çok aç, halsiz yüzüyorlar.'], mercan: ['Mercanlar acıktı, polipler kapanıyor.', 'Mercanlar aç kaldı.'], cam: ['Cam yosun tutuyor, silmek gerek.', 'Cam yosundan görünmüyor.'], kum: ['Kumda tortu birikti.', 'Kum tortuyla kaplandı, suyu kirletiyor.'], filtre: ['Filtre doluyor.', 'Filtre tıkandı, su arınmıyor.'], su: ['Su kirleniyor, biraz su değiştirmek iyi gelir.', 'Su çok kirli, balıklar zorlanıyor.'], tatli: ['Tuzluluk yükseldi, tatlı su gerek.', 'Tuzluluk tehlikeli seviyede yüksek.'], mineral: ['Mineral azaldı, mercanlar büyüyemiyor.', 'Mineral çok düşük, mercanlar soluyor.'], isi: ['Su soğudu, ısıtıcı biraz açılmalı.', 'Su çok soğuk.'] };
  const ONERI2 = { tatli: ['Tuzluluk düştü, su değiştirmek yükseltir.', 'Tuzluluk çok düşük.'], mineral: ['Mineral fazla geldi.', 'Mineral çok yüksek, mercanlar zorlanıyor.'], isi: ['Su ısındı, ısıtıcı biraz kısılmalı.', 'Su çok sıcak.'] };
  function genel() {
    const d = T_.d, L = Object.keys(IS).map(k => { const i = IS[k], v = i.v(d), or = (i.iyi[0] + i.iyi[1]) / 2; return [k, i.hal(v), Math.abs(v - or) / (i.ol[1] - i.ol[0]), v > or]; }).filter(x => x[1]).sort((a, b) => b[1] - a[1] || b[2] - a[2]);
    if (L.length) { const [k, n, , ust] = L[0], ters = k === 'tatli' ? !ust : (k === 'mineral' || k === 'isi') && ust; return (ters ? ONERI2 : ONERI)[k][n - 1]; }
    return d.mercan < .75 ? 'Değerler iyi, mercanlar yavaş yavaş toparlanıyor.' : d.balik < .75 ? 'Değerler iyi, balıklar toparlanıyor.' : 'Tank dengede.';
  }
  const ap = k => { const b = bekle[k]; return b && b.an > T_.simdi() ? b : null; };
  const neden = (k, w) => { const s = gunluk.findLast(x => x.k === k); return `${{ kisi: 'Bunu az önce sen yaptın', gun: 'Bugünlük bu kadar yeter', tank: s && !benim(s) ? adi(s.ad) + ' bunu yeni yaptı' : 'Bu iş yeni yapıldı' }[w.neden]}, ${sure(w.an - T_.simdi())} sonra yeniden yapılabilir.`; };
  const gunAc = a => { gun.hidden = !a; $('#gunac').setAttribute('aria-expanded', a); gunCiz(); };
  function gunCiz() { if (gun.hidden) return; const t = T_.simdi(); gun.querySelector('ol').innerHTML = gunluk.length ? gunluk.toReversed().map(x => `<li><b>${kacis(kimin(x))}</b> ${kacis(benim(x) ? sen(satir(x)) : satir(x))}<time>${once(t - x.z)}</time></li>`).join('') : '<li>Henüz kimse bir şey yapmadı. İlk bakım senden olabilir.</li>'; }
  const sen = s => s.replace(/(besledi|sildi|süpürdü|yıkadı|tazeledi|ekledi|açtı|kıstı|verdi)(?=$|,| ama)/, '$1n');
  function ciz() {
    const d = T_.d; for (const k in IS) { const i = IS[k], v = i.v(d), h = i.hal(v), w = ap(k), e = $('#is-' + k), [a, b] = i.ol; e.classList.toggle('bek', !!w); e.classList.toggle('dik', h === 1); e.classList.toggle('kotu', h === 2); yaz(e.querySelector('b'), i.y(v)); yaz(e.querySelector('.alt span'), w ? kisa(w.an - T_.simdi()) + ' sonra' : i.is); e.setAttribute('aria-disabled', !!w); const x = (Math.max(0, Math.min(1, (v - a) / (b - a))) * 100).toFixed(1) + '%', u = e.querySelector('u'); if (u.style.left !== x) u.style.left = x; }
    const g = Math.floor((d.son - d.dogum) / 864e5) + 1, den = d.iyi ? Math.floor((d.son - d.iyi) / 864e5) : -1; yaz($('#ustsol b'), `${g}. gün` + (den >= 1 ? `, ${den} gündür dengede` : den < 0 ? ', denge bozuk' : ''));
    [d.balik, d.mercan].forEach((v, i) => { const e = ui.querySelectorAll('#ustsol em')[i]; yaz(e, yuzde(v)); e.className = v > .75 ? '' : v > .45 ? 'dik' : 'kotu'; });
    const dar = innerWidth < 430; yaz($('#kisi'), !bagli ? dar ? '…' : 'Bağlanıyor' : hat && !hat.ortak ? dar ? 'Tek' : 'Tek kişilik' : dar && kisi > 99 ? tr(kisi) : innerWidth < 760 ? kisi + ' kişi' : kisi === 1 ? 'Yalnız sen' : kisi + ' kişi burada'); $('#ustsag').classList.toggle('yok', !bagli || !!hat && !hat.ortak); yaz($('#haber'), mesaj && performance.now() < mBit ? mesaj : genel());
  }
  let halk = null, oylarim = {}, kalan = 0;
  function nufusCiz() {
    const g = halk?.gelen || [], say = {}; for (const [n, a] of [...YERLILER, ...g.map(x => [1, tur(x.k).dar.toLocaleLowerCase('tr')])]) say[a] = (say[a] || 0) + n;
    const l = [...Object.entries(say).map(([a, n]) => `${n} ${a}`), `${SALYANGOZ} salyangoz`].join(', '); ui.querySelectorAll('.nufus').forEach(e => yaz(e, l)); yaz($('.dr2'), `${Object.values(say).reduce((t, n) => t + n, 0)} balık`);
  }
  function halkCiz() {
    nufusCiz();
    const e = $('#halk'); e.hidden = !halk || !halk.aday.length; if (e.hidden) return; const dolu = halk.aday.some(a => a.oy >= halk.hedef), kut = e.querySelector('div'), im = halk.aday.map(a => a.k).join();
    yaz(e.querySelector('p'), dolu && !halk.dengede ? 'Balık hazır, tankın dengeye gelmesini bekliyor' : !kalan ? 'Bugünkü desteklerini verdin, yarın yine gel' : o.deneme ? 'Sıradaki balığı seç' : `Sıradaki balığı seç, bugün ${kalan} desteğin var`);
    if (kut.dataset.im !== im) { kut.dataset.im = im; kut.innerHTML = halk.aday.map(a => `<button class="aday" data-k="${a.k}"><img src="./modeller/tur_${a.k}.png" alt="" onerror="this.remove()"><span class="ab"><span class="aa"><span class="uz">${tur(a.k).kisa}</span><span class="dr">${tur(a.k).dar}</span></span><span class="ac"></span><span class="ay"><u></u></span></span></button>`).join(''); }
    for (const a of halk.aday) { const b = kut.querySelector(`[data-k="${a.k}"]`); yaz(b.querySelector('.ac'), `${tr(a.oy)} / ${tr(halk.hedef)} destek`); b.querySelector('u').style.width = Math.min(100, a.oy / halk.hedef * 100) + '%'; b.classList.toggle('sec', !!oylarim[a.k]); b.classList.toggle('kap', !kalan); b.setAttribute('aria-label', `${tur(a.k).ad}, ${a.oy} destek, hedef ${halk.hedef}${kalan ? '. Destek ver' : ''}`); }
  }
  const ses = sesKur({ degisti: a => { const b = $('#sesac'); b.setAttribute('aria-pressed', a); b.setAttribute('aria-label', a ? 'Sesi kapat' : 'Sesi aç'); } }); $('#sesac').onclick = () => ses.cevir();
  function olay(m) {
    if (m.t === 'is') ses.cal(m.o.k, m.kim === kimim); if (m.t === 'gel') ses.cal('gel', true); if (m.t === 'oy' && m.kim === kimim) ses.cal('oy', true);
    if (m.gunluk) gunluk = [...m.gunluk]; if (m.bekle) bekle = m.bekle; if (m.t === 'tam') { kisi = m.kisi; kimim = m.ben; } if (m.t === 'kisi') kisi = m.n; if (m.t === 'hat') bagli = m.acik; if (m.halk) halk = m.halk; if (m.t === 'tam') { oylarim = m.oylarim || {}; kalan = m.kalan ?? 0; }
    if (m.t === 'oy') { if (m.kim === kimim) { if (!o.deneme) { oylarim[m.k] = (oylarim[m.k] || 0) + 1; kalan = Math.max(0, kalan - 1); } const a = halk.aday.find(a => a.k === m.k); if (a) de(`${tur(m.k).ad} için ${a.oy < halk.hedef ? tr(halk.hedef - a.oy) + ' destek kaldı' : 'hedef doldu'}.${o.deneme ? '' : kalan ? ` Senin ${kalan} hakkın var.` : ' Bugünkü hakkın bitti.'}`); } }
    if (m.t === 'gel') { gunluk.push(m.o); if (gunluk.length > 60) gunluk.shift(); de(`${tur(m.o.r.k).ad} ${tr(m.o.r.n)} destekle tanka geldi!`, 12); }
    if (m.t === 'tam' || m.halk) halkCiz(); if (m.t === 'is') { if (halk) halk.dengede = !!m.d.iyi && D.skor(m.d) >= 80; halkCiz(); }
    if (m.t === 'is') { const b = m.kim === kimim; if (b) benEkle(m.o); gunluk.push(m.o); if (gunluk.length > 60) gunluk.shift(); const y = b ? sen(satir(m.o)) : satir(m.o); de(b ? y[0].toLocaleUpperCase('tr') + y.slice(1) + '.' : adi(m.o.ad) + ' ' + y + '.'); }
    if (m.t === 'hayir') { const w = ap(m.k); de(m.soz || (w ? neden(m.k, w) : 'Biraz beklemek gerek.')); } if (m.k || m.o) yolda[m.k || m.o.k] = 0; yolda.oy = 0; ciz(); gunCiz();
  }
  $('#raf').onclick = e => { const b = e.target.closest('.is'); if (!b) return; const k = b.id.slice(3), w = ap(k); if (!bagli) return de('Bağlantı koptu, yeniden bağlanıyor.'); if (w) return de(neden(k, w)); if (performance.now() - (yolda[k] || -9e3) < 1500 && yolda[k]) return; yolda[k] = performance.now(); o.is(k); };
  $('#halk').onclick = e => { const b = e.target.closest('.aday'); if (!b) return; if (!bagli) return de('Bağlantı koptu, yeniden bağlanıyor.'); if (!kalan) return de('Bugünkü desteklerini verdin, yarın yine gel.'); if (yolda.oy && performance.now() - yolda.oy < 250) return; yolda.oy = performance.now(); o.oy(b.dataset.k); };
  $('#gunac').onclick = () => gunAc(gun.hidden); addEventListener('keydown', e => { if (e.key === 'Escape') gunAc(false); }); document.getElementById('c').addEventListener('pointerdown', () => gunAc(false));
  if (o.deneme) { const d = document.createElement('div'); d.id = 'dnm'; d.innerHTML = [['Normal', 1], ['Saniyede 1 saat', 3600], ['6 saat', 21600]].map(([a, h]) => `<button data-h="${h}" class="${h === 1 ? 's' : ''}">${a}</button>`).join('') + '<button data-s="1">Baştan</button>'; ui.append(d); d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s) { o.sifirla(); return ciz(); } o.ileri(+b.dataset.h); d.querySelectorAll('[data-h]').forEach(x => x.classList.toggle('s', x === b)); }; }
  return { ciz, olay, ses, hat: h => { hat = h; } };
}

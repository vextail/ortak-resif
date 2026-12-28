// Ekran kaydi sahnesi: ?deneme&cekim&ihmal   Bosluk tusu baslatir, tekrar basinca bastan baslar.
// temiz tank -> 12 gun bakimsiz -> buyuk bakim -> duzenli bakimla toparlanma
const GUN = 864e5, IHMAL = 12, TOPAR = 10, bekle = ms => new Promise(r => setTimeout(r, ms));
export function ihmalKur({ T_, D, hat, sifirla }) {
  const e = document.createElement('div'); e.id = 'buyukgun'; e.innerHTML = '<b></b><span></span>'; document.getElementById('ui').append(e); document.getElementById('ui').classList.add('ihmal'); let kosu = 0;
  const yaz = (a, b) => { e.firstChild.textContent = a; e.lastChild.textContent = b; }; yaz('Hazır', 'Başlatmak için boşluk tuşuna bas');
  const is = k => { hat.oda.kisi.get('ben').pay = 9; hat.is(k); };
  async function akit(no, gun, hiz, her) { const b = T_.simdi(); let son = -1; T_.hiz = hiz; while (kosu === no) { const g = (T_.simdi() - b) / GUN; if (g >= gun) break; const n = Math.floor(g * 2); if (n !== son) { son = n; her(Math.floor(g), n); } await bekle(30); } if (kosu === no) T_.hiz = 1; }
  async function oyna() {
    const no = ++kosu, dur = async ms => { await bekle(ms); return kosu !== no; }; T_.hiz = 1; sifirla(); yaz('Bugün', 'Tank dengede'); if (await dur(3500)) return;
    await akit(no, IHMAL, 14 * 3600, g => yaz(`${g + 1}. gün`, 'Kimse bakmıyor')); if (await dur(2200)) return;
    yaz('Bakım', 'Cam, kum, filtre, su, yem'); is('cam'); if (await dur(700)) return; is('kum'); if (await dur(4300)) return; is('filtre'); is('isi');
    for (let i = 0; i < 3; i++) { is('su'); if (await dur(450)) return; } for (let i = 0; i < 20 && D.tuzluluk(T_.d) > 35.2; i++) is('tatli'); for (let i = 0; i < 8 && T_.d.min < 8.4; i++) is('mineral'); is('mercan'); is('yem'); if (await dur(2500)) return;
    await akit(no, TOPAR, 20 * 3600, (g, n) => { yaz(`${g + 1}. gün`, 'Düzenli bakım'); const d = T_.d, I = D.IS; I.yem(d); while (d.isi && I.isi(d).olmaz === undefined); if (n % 2 === 0) { I.cam(d); I.kum(d); I.mercan(d); while (D.tuzluluk(d) > 35.2 && !I.tatli(d).olmaz); if (d.min < 8.4) I.mineral(d); } if (n % 4 === 0) I.su(d); if (n % 6 === 0) I.filtre(d); });
    if (kosu === no) yaz('Tank dengede', '');
  }
  addEventListener('keydown', k => { if (k.code === 'Space') { k.preventDefault(); if (document.activeElement) document.activeElement.blur(); oyna(); } }); return oyna;
}

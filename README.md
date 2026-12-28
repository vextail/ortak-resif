# Ortak Resif

Herkesin birlikte baktığı canlı bir deniz akvaryumu. Tek bir tank var: yemi, suyu, camı ve filtreyi ziyaretçiler dengede tutar. Herkes günde 10 destekle sıradaki balığı seçer.

- `site/` sayfa, modeller ve tankın kuralları (`denge.js`, `oda.js`)
- `bulut/tank.js` ortak tankı tutan Cloudflare Worker ve Durable Object
- `wrangler.jsonc` yayın ayarı

Yayın: depo Cloudflare Workers'a bağlanır, her değişiklikte `npx wrangler deploy` çalışır.

Modellerin sahipleri ve lisansları: [KAYNAKLAR.md](KAYNAKLAR.md)

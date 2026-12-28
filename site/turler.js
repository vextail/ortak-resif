// Desteklenince tanka gelebilecek turler. Yalniz modeli hazir olanlar (hazir: true) aday olur.
// boy: tanktaki uzunluk (1 = 10 cm), yuk: yem ihtiyacina ve kirlenmeye eklenen pay, tempo: yuzus hizi, y: sevdigi yukseklik araligi
export const TURLER = [
  { k: 'melek', ad: 'Mavi çizgili melek balığı', kisa: 'Melek balığı', dar: 'Melek', boy: 1.25, yuk: .22, tempo: .26, y: [1.8, 3.6], hazir: true },
  { k: 'balon', ad: 'Valentin balonu', kisa: 'Valentin balonu', dar: 'Balon', boy: .82, yuk: .14, tempo: .20, y: [1.5, 3.2], hazir: true },
  { k: 'cizgili', ad: 'Çizgili kardinal', kisa: 'Çizgili kardinal', dar: 'Kardinal', boy: .78, yuk: .10, tempo: .22, y: [2.2, 3.8], hazir: true },
  { k: 'lapin', ad: 'Kırmızı lapin', kisa: 'Kırmızı lapin', dar: 'Lapin', boy: 1.15, yuk: .18, tempo: .34, y: [1.6, 3.4], hazir: true }
];
export const HEDEF = [50, 150, 400, 1000], TAVAN = 12, YERLI = 6; // sonraki her balik icin son hedef gecerlidir; tankta en cok 12 balik
// bastan beri tankta olanlar (resif.js'teki suru ve salyangozlarla ayni olmali)
export const YERLILER = [[2, 'palyaço'], [3, 'kardinal'], [1, 'kayabalığı']], SALYANGOZ = 6;

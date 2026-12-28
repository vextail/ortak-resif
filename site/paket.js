// kaynak/paketle.mjs ile paketlenen mercan dosyasini tarayicida acar
export async function indir(r, meta) { return ac(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), meta); }
export function ac(ham, meta, boy) {
  const H = new Uint8Array(ham), bas = Math.min(...Object.values(meta.ornek).map(o => o.off), meta.yuk.off); let o = 0, son = 0;
  for (const e of Object.values(meta.gruplar)) { son += e.t * 12; for (const [a, b] of SUTUN) if (e[a] !== undefined) son += e.n * b; }
  const cik = new ArrayBuffer(boy || bas + H.length - son), C = new Uint8Array(cik);
  for (const e of Object.values(meta.gruplar)) {
    const N = e.t * 3, n = e.n, I = new Uint32Array(cik, e.idx, N); let en = 0; for (let i = 0; i < N; i++) { const d = H[o + i] | H[o + N + i] << 8 | H[o + 2 * N + i] << 16 | H[o + 3 * N + i] << 24; I[i] = en - d; if (!d) en++; } o += N * 4;
    for (const [a, b, gen, kisa] of SUTUN) {
      if (e[a] === undefined) continue;
      if (kisa) { const D = new Uint16Array(cik, e[a], n * gen); for (let k = 0; k < gen; k++) { let p = 0; const x = o + k * 2 * n; for (let i = 0; i < n; i++) { const q = H[x + i] | H[x + n + i] << 8; p = p + (q >>> 1 ^ -(q & 1)) & 65535; D[i * gen + k] = p; } } }
      else { const D = new Uint8Array(cik, e[a], n * gen); for (let k = 0; k < gen; k++) { let p = 0; const x = o + k * n; for (let i = 0; i < n; i++) { p = p + H[x + i] & 255; D[i * gen + k] = p; } } }
      o += n * b;
    }
  }
  C.set(H.subarray(o), bas); return cik;
}
const SUTUN = [['pos', 8, 4, 1], ['nrm', 4, 4, 0], ['lt', 4, 4, 0], ['ca', 4, 4, 0], ['cb', 4, 4, 0], ['uv', 4, 2, 1]];

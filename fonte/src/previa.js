// Prévia desenhada: redistribui a pintura da foto oficial com o deslocamento e o giro reais de cada seed.
import { rng, xform } from './motor.js';
import { carregarFolha, COLUNAS } from './dados.js';

export const CW = 320, CH = 240;

function preencher(d, w, h) { // completa os pixels transparentes para a pintura poder andar
  const lv = [{ w, h, c: new Float32Array(w * h * 4) }];
  for (let i = 0; i < w * h; i++) { const a = d[i * 4 + 3] / 255; lv[0].c.set([d[i * 4] * a, d[i * 4 + 1] * a, d[i * 4 + 2] * a, a], i * 4); }
  while (lv[lv.length - 1].w > 1 || lv[lv.length - 1].h > 1) {
    const p = lv[lv.length - 1], nw = Math.max(1, Math.ceil(p.w / 2)), nh = Math.max(1, Math.ceil(p.h / 2)), c = new Float32Array(nw * nh * 4);
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const s = (y * p.w + x) * 4, t = ((y >> 1) * nw + (x >> 1)) * 4; for (let k = 0; k < 4; k++) c[t + k] += p.c[s + k]; }
    for (let i = 0; i < nw * nh; i++) { const a = c[i * 4 + 3]; if (a > 1) for (let k = 0; k < 4; k++) c[i * 4 + k] /= a; }
    lv.push({ w: nw, h: nh, c });
  }
  for (let l = lv.length - 2; l >= 0; l--) {
    const p = lv[l], q = lv[l + 1];
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const s = (y * p.w + x) * 4, a = Math.min(1, p.c[s + 3]);
      if (a < 1) {
        const fx = Math.min(q.w - 1, Math.max(0, (x - 0.5) / 2)), fy = Math.min(q.h - 1, Math.max(0, (y - 0.5) / 2)), x0 = fx | 0, y0 = fy | 0, x1 = Math.min(q.w - 1, x0 + 1), y1 = Math.min(q.h - 1, y0 + 1), tx = fx - x0, ty = fy - y0;
        for (let k = 0; k < 3; k++) {
          const g = (xx, yy) => { const t = (yy * q.w + xx) * 4; return q.c[t + k] / Math.max(q.c[t + 3], 1e-6); };
          p.c[s + k] += (1 - a) * ((g(x0, y0) * (1 - tx) + g(x1, y0) * tx) * (1 - ty) + (g(x0, y1) * (1 - tx) + g(x1, y1) * tx) * ty);
        }
        p.c[s + 3] = 1;
      }
    }
  }
  const o = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) { const a = lv[0].c[i * 4 + 3] || 1; o[i * 4] = lv[0].c[i * 4] / a; o[i * 4 + 1] = lv[0].c[i * 4 + 1] / a; o[i * 4 + 2] = lv[0].c[i * 4 + 2] / a; o[i * 4 + 3] = 255; }
  return o;
}
function ruido(w, h) {
  const R = rng(1337), N = new Float32Array(w * h);
  for (const [cell, amp] of [[48, 0.55], [20, 0.3], [7, 0.15]]) {
    const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, v = [];
    for (let i = 0; i < gw * gh; i++) v.push(R(0, 1));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const fx = x / cell, fy = y / cell, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      N[y * w + x] += amp * ((v[iy * gw + ix] * (1 - sx) + v[iy * gw + ix + 1] * sx) * (1 - sy) + (v[(iy + 1) * gw + ix] * (1 - sx) + v[(iy + 1) * gw + ix + 1] * sx) * sy);
    }
  }
  for (let k = 0; k < 60; k++) {
    let x = R(0, w), y = R(0, h);
    const an = R(0, 6.28), len = R(10, 60);
    for (let t = 0; t < len; t++) { const i = Math.round(y) * w + Math.round(x); if (i >= 0 && i < w * h) N[i] -= 0.35; x += Math.cos(an); y += Math.sin(an); }
  }
  return N;
}
function contorno(d) {
  let x0 = CW, y0 = CH, x1 = 0, y1 = 0;
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (d[(y * CW + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < x0 ? [0, 0, CW, CH] : [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
}
const espelho = (t, n) => { t = ((t % (2 * n)) + 2 * n) % (2 * n); return t < n ? t : 2 * n - 1 - t; };

let grao = null, ultima = null;
const nova = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

/** Prepara a skin para desenhar (recorta a miniatura da folha e completa a textura). */
export async function preparar(s) {
  if (ultima?.s === s) return ultima;
  if (s.g == null) return null;
  const im = await carregarFolha(s.g), c = nova(CW, CH), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(im, (s.c % COLUNAS) * CW, Math.floor(s.c / COLUNAS) * CH, CW, CH, 0, 0, CW, CH);
  const base = x.getImageData(0, 0, CW, CH), tex = preencher(base.data, CW, CH), cheia = nova(CW, CH);
  cheia.getContext('2d').putImageData(new ImageData(tex, CW, CH), 0, 0);
  return (ultima = { s, base: base.data, tex, cheia, caixa: contorno(base.data), saida: nova(CW, CH) });
}
/** Desenha a prévia do seed e do float em p.saida. */
export function desenhar(p, seed, flt) {
  const { s, base: b, tex, caixa, saida } = p, t = xform(s, seed), cx = saida.getContext('2d'), img = cx.createImageData(CW, CH), d = img.data, uso = Math.max(0, (flt - 0.02) / 0.98);
  if (!t) d.set(b);
  else {
    const a = (-t.r * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), [bx, by, bw, bh] = caixa, ox = t.x * bw, oy = t.y * bh, mx = bx + bw / 2, my = by + bh / 2;
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      const i = (y * CW + x) * 4;
      if (b[i + 3] < 8) { d[i + 3] = 0; continue; }
      const px = x - mx, py = y - my, u = bx + Math.round(espelho(px * ca - py * sa + bw / 2 + ox, bw)), v = by + Math.round(espelho(px * sa + py * ca + bh / 2 + oy, bh)), j = (Math.min(CH - 1, v) * CW + Math.min(CW - 1, u)) * 4;
      // mantém a luz e o detalhe da foto (luma) e move só a cor da pintura (croma)
      const Y = 0.299 * b[i] + 0.587 * b[i + 1] + 0.114 * b[i + 2], tY = 0.299 * tex[j] + 0.587 * tex[j + 1] + 0.114 * tex[j + 2];
      const Cb = (tex[j + 2] - tY) * 0.85 + (b[i + 2] - Y) * 0.15, Cr = (tex[j] - tY) * 0.85 + (b[i] - Y) * 0.15, L = Y * 0.8 + tY * 0.2;
      d[i] = L + Cr; d[i + 2] = L + Cb; d[i + 1] = (L - 0.299 * (L + Cr) - 0.114 * (L + Cb)) / 0.587; d[i + 3] = b[i + 3];
    }
  }
  if (uso > 0) { // desgaste simulado: aparece metal e a pintura perde cor
    grao ??= ruido(CW, CH);
    for (let q = 0, n = CW * CH; q < n; q++) {
      const i = q * 4;
      if (d[i + 3] < 8) continue;
      const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, ds = uso * 0.3;
      let r = d[i] + (l - d[i]) * ds, g = d[i + 1] + (l - d[i + 1]) * ds, z = d[i + 2] + (l - d[i + 2]) * ds;
      if (grao[q] < uso * 0.75 - 0.08) { const m = Math.min(1, (uso * 0.75 - 0.08 - grao[q]) * 5), mt = 70 + l * 0.35; r += (mt - r) * m; g += (mt - g) * m; z += (mt + 6 - z) * m; }
      d[i] = r; d[i + 1] = g; d[i + 2] = z;
    }
  }
  cx.putImageData(img, 0, 0);
  return saida;
}
/** Mapa: a textura inteira apagada, com a área deste seed acesa. */
export function desenharMapa(p, tela, seed, cor) {
  const { s, cheia, caixa: [bx, by, bw, bh], saida } = p, t = xform(s, seed), W = tela.width, H = tela.height, mx = tela.getContext('2d'), sc = W / (Math.max(bw, bh) * 2.4);
  mx.clearRect(0, 0, W, H);
  mx.save(); mx.translate(W / 2, H / 2); mx.scale(sc, sc); mx.translate(-bw / 2, -bh / 2);
  for (let gy = -3; gy <= 3; gy++) for (let gx = -3; gx <= 3; gx++) {
    mx.save(); mx.translate(gx * bw, gy * bh);
    if (gx & 1) { mx.translate(bw, 0); mx.scale(-1, 1); }
    if (gy & 1) { mx.translate(0, bh); mx.scale(1, -1); }
    mx.drawImage(cheia, bx, by, bw, bh, 0, 0, bw, bh); mx.restore();
  }
  mx.fillStyle = 'rgba(22,28,34,.62)'; mx.fillRect(-bw * 4, -bh * 4, bw * 9, bh * 9);
  if (t) {
    const w2 = v => (((v % 2) + 3) % 2) - 1;
    mx.save(); mx.translate(bw / 2 + w2(t.x) * bw, bh / 2 + w2(t.y) * bh); mx.rotate((-t.r * Math.PI) / 180); mx.translate(-(bx + bw / 2), -(by + bh / 2));
    mx.beginPath(); mx.rect(bx, by, bw, bh); mx.save(); mx.clip(); mx.drawImage(cheia, 0, 0); mx.drawImage(saida, 0, 0); mx.restore();
    mx.lineWidth = 3 / sc; mx.strokeStyle = cor; mx.stroke(); mx.restore();
  }
  mx.restore();
}

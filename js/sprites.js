'use strict';
// Pixel art desenhada por código: Manu, arraias, rainha e itens.
const COR = {
  linha: '#1a1020', pele: '#c98a62', peleS: '#a96c49', peleL: '#dfa47c',
  cabelo: '#2c1812', cabeloL: '#5a3424', boca: '#8c3a3a', dente: '#fff6ee',
  blusa: '#f4f1e8', blusaS: '#cfccc4', estampa: '#2f8fb0',
  jeans: '#3f6394', jeansS: '#2d476e', jeansL: '#5c82b4',
  cinto: '#7a4a2a', ouro: '#f2c14e', sandalia: '#f8f5ee', sandaliaS: '#c9c4ba',
  mochila: '#8a5530', mochilaS: '#5f381f', mochilaL: '#b0764a',
  unif: '#59c2bd', unifS: '#37918f', unifL: '#8fe0d8',
};

function novaTela(w, h) {
  const t = document.createElement('canvas');
  t.width = w; t.height = h;
  const c = t.getContext('2d', { willReadFrequently: true });
  c.imageSmoothingEnabled = false;
  return [t, c];
}
function contornar(c, w, h, cor) {
  const d = c.getImageData(0, 0, w, h).data;
  const cheio = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  c.fillStyle = cor;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    if (!cheio(x, y) && (cheio(x - 1, y) || cheio(x + 1, y) || cheio(x, y - 1) || cheio(x, y + 1))) c.fillRect(x, y, 1, 1);
}

// Manu olhando para a direita, numa tela de 32x46 (pés na linha 44).
function desenharManu(c, roupa, pose, q) {
  const r = (x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(x, y, w, h); };
  const enf = roupa === 'enfermeira';
  const corre = pose === 'corre', ar = pose === 'pulo' || pose === 'queda';
  const b = (corre && q % 2 === 1) ? -1 : (pose === 'parada' && q === 1 ? 1 : 0); // balanço

  // cabelo de trás
  const voo = corre ? [0, 1, 2, 1][q] : (pose === 'queda' ? 3 : pose === 'pulo' ? 1 : 0);
  r(9, 5 + b, 7, 16, COR.cabelo);
  r(8 - voo, 11 + b, 7, 13, COR.cabelo);
  r(8 - voo - (voo ? 1 : 0), 20 + b - voo, 5, 5, COR.cabelo);
  r(10 - voo, 13 + b, 1, 9, COR.cabeloL);

  // mochila
  if (!enf) {
    r(7, 19 + b, 7, 11, COR.mochila);
    r(7, 19 + b, 7, 2, COR.mochilaL);
    r(7, 27 + b, 7, 3, COR.mochilaS);
    r(8, 24 + b, 4, 3, COR.mochilaL);
    r(9, 25 + b, 2, 1, COR.ouro);
  }

  // pernas
  const perna = (x, y, alt, atras) => {
    const calca = enf ? (atras ? COR.unifS : COR.unif) : null;
    r(x, y, 4, alt, calca || (atras ? COR.peleS : COR.pele));
    if (!enf && !atras) r(x + 1, y, 1, alt - 2, COR.peleL);
    r(x, y + alt, 5, 2, atras ? COR.sandaliaS : COR.sandalia);
    if (!enf) r(x, y + alt - 2, 4, 1, COR.sandalia);
  };
  const topo = 33;
  if (corre) {
    const p = [[[-4, 8], [4, 9]], [[-1, 6], [1, 9]], [[4, 9], [-4, 8]], [[1, 9], [-1, 6]]][q];
    perna(14 + p[0][0], topo, p[0][1], true);
    perna(15 + p[1][0], topo, p[1][1], false);
  } else if (ar) {
    perna(11, topo - 1, 7, true);
    perna(18, topo - 1, pose === 'pulo' ? 6 : 9, false);
  } else {
    perna(12, topo, 9, true);
    perna(17, topo, 9, false);
  }

  // quadril
  if (enf) {
    r(12, 29 + b, 10, 5, COR.unif);
  } else {
    r(12, 29 + b, 10, 6, COR.jeans);
    r(12, 29 + b, 2, 6, COR.jeansS);
    r(17, 31 + b, 1, 4, COR.jeansS);
    r(18, 31 + b, 3, 2, COR.jeansL);
    r(12, 34 + b, 10, 1, COR.jeansL);
    r(12, 29 + b, 10, 1, COR.cinto);
    r(18, 29 + b, 2, 2, COR.ouro);
    r(19, 31 + b, 1, 3, COR.cinto);
  }

  // tronco
  const cam = enf ? COR.unif : COR.blusa, camS = enf ? COR.unifS : COR.blusaS;
  r(12, 19 + b, 10, 10, cam);
  r(12, 19 + b, 2, 10, camS);
  r(12, 28 + b, 10, 1, camS);
  if (enf) {
    r(17, 19 + b, 1, 3, COR.unifL);
    r(19, 23 + b, 2, 1, '#fff'); r(20, 22 + b, 1, 3, '#fff'); r(19, 23 + b, 3, 1, '#fff');
    r(15, 20 + b, 1, 5, '#2b2b3a'); r(15, 25 + b, 2, 2, '#c9d4e0');
  } else {
    r(16, 22 + b, 5, 1, COR.estampa); r(17, 24 + b, 1, 1, COR.estampa);
    r(19, 24 + b, 1, 1, COR.estampa); r(18, 23 + b, 1, 3, COR.cabelo);
    r(14, 19 + b, 1, 8, COR.mochilaS); // alça
  }

  // cabeça
  r(15, 17 + b, 4, 3, COR.peleS);
  r(12, 6 + b, 11, 11, COR.pele);
  r(13, 17 + b, 8, 1, COR.pele);
  r(22, 12 + b, 1, 2, COR.peleL);
  r(17, 10 + b, 2, 1, COR.cabelo); r(21, 10 + b, 2, 1, COR.cabelo);
  if (pose === 'dano') {
    r(17, 12 + b, 2, 1, COR.linha); r(21, 12 + b, 1, 1, COR.linha);
    r(18, 15 + b, 3, 2, COR.boca);
  } else {
    r(18, 11 + b, 1, 2, COR.linha); r(21, 11 + b, 1, 2, COR.linha);
    r(17, 14 + b, 5, 1, COR.boca); r(18, 15 + b, 3, 1, COR.dente); r(19, 16 + b, 2, 1, COR.boca);
    r(16, 14 + b, 1, 1, '#d98170');
  }
  // cabelo da frente
  r(11, 3 + b, 11, 4, COR.cabelo);
  r(13, 2 + b, 7, 1, COR.cabelo);
  r(10, 5 + b, 5, 12, COR.cabelo);
  r(21, 5 + b, 3, 4, COR.cabelo);
  r(11, 17 + b, 3, 7, COR.cabelo);
  r(14, 6 + b, 4, 2, COR.cabelo);
  r(14, 4 + b, 5, 1, COR.cabeloL); r(12, 8 + b, 1, 7, COR.cabeloL);
  if (enf) { r(14, 1 + b, 7, 3, '#fff'); r(17, 1 + b, 1, 3, COR.unifS); r(16, 2 + b, 3, 1, COR.unifS); }

  // braço da frente
  const manga = enf ? COR.unif : COR.blusa;
  const braco = (x, y, w, h) => { r(x, y, w, h, COR.pele); };
  if (pose === 'soco') {
    r(17, 20 + b, 4, 4, manga); braco(21, 21 + b, 6, 3); r(26, 20 + b, 4, 5, COR.peleL);
  } else if (pose === 'joga') {
    r(17, 19 + b, 4, 3, manga); braco(20, 17 + b, 3, 4); braco(22, 14 + b, 3, 4);
  } else if (ar) {
    r(17, 20 + b, 4, 3, manga); braco(21, 19 + b, 3, 3); braco(23, 16 + b, 3, 4);
  } else {
    const d = corre ? [3, 0, -3, 0][q] : 0;
    r(16, 20 + b, 4, 4, manga);
    braco(16 + Math.round(d / 2), 24 + b, 3, 4); braco(16 + d, 27 + b, 3, 4);
  }
  contornar(c, 32, 46, COR.linha);
}

const cacheManu = {};
function spriteManu(roupa, pose, q) {
  const k = roupa + pose + q;
  if (!cacheManu[k]) {
    const [t, c] = novaTela(32, 46);
    desenharManu(c, roupa, pose, q);
    cacheManu[k] = t;
  }
  return cacheManu[k];
}
// (x, y) = posição dos pés, no centro da personagem.
function manu(x, y, { roupa = 'aventura', pose = 'parada', q = 0, vira = false, esc = 1 } = {}) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(vira ? -esc : esc, esc);
  ctx.drawImage(spriteManu(roupa, pose, q), -17, -44);
  ctx.restore();
}

// Arraia vista de três quartos; q = fase da batida das asas (0 a 3).
const PALETAS = {
  azul: ['#3d78b8', '#6fb0e0', '#24497a', '#d9ecf5'],
  roxa: ['#7a4fb0', '#ad85da', '#4b2d78', '#eaddf5'],
  rosa: ['#c25585', '#ea8fb4', '#7d2f55', '#f8e0ea'],
  rainha: ['#5b2a86', '#8d4fc0', '#341552', '#e9cdf2'],
};
const cacheArraia = {};
function spriteArraia(cor, q, esc) {
  const k = cor + q + esc;
  if (cacheArraia[k]) return cacheArraia[k];
  const w = Math.round(44 * esc) + 4, h = Math.round(30 * esc) + 4;
  const [t, c] = novaTela(w, h);
  const [base, luz, sombra, barriga] = PALETAS[cor];
  const cx = w / 2 + 2 * esc, cy = h / 2;
  const asa = [-9, -3, 6, -3][q] * esc;
  const poli = (pts, cor2) => {
    c.fillStyle = cor2;
    const ys = pts.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = [];
      pts.forEach((p, i) => {
        const n = pts[(i + 1) % pts.length];
        if ((p[1] > y + 0.5) !== (n[1] > y + 0.5)) xs.push(p[0] + (y + 0.5 - p[1]) / (n[1] - p[1]) * (n[0] - p[0]));
      });
      xs.sort((a, b2) => a - b2);
      for (let i = 0; i + 1 < xs.length; i += 2) c.fillRect(Math.round(xs[i]), y, Math.round(xs[i + 1] - xs[i]), 1);
    }
  };
  const P = (x, y) => [cx + x * esc, cy + y * esc];
  // cauda (para a direita, a arraia voa para a esquerda)
  for (let i = 0; i < 14; i++) {
    c.fillStyle = sombra;
    const [px, py] = P(8 + i, Math.sin(i / 3 + q * 1.5) * 1.5);
    c.fillRect(Math.round(px), Math.round(py), Math.ceil(esc), Math.max(1, Math.round((i < 6 ? 2 : 1) * esc)));
  }
  poli([P(-12, -1), P(2, -3), [cx + 2 * esc, cy + asa - 3 * esc], P(12, 0)], sombra); // asa de trás
  poli([P(-18, 1), P(-6, -5), P(8, -3), P(11, 1), P(4, 5), P(-10, 5)], base);        // corpo
  poli([P(-10, 1), P(8, 0), [cx + 4 * esc, cy - asa + 4 * esc], [cx - 2 * esc, cy - asa * 0.6 + 4 * esc]], base); // asa da frente
  poli([P(-9, 2), P(5, 1), [cx + 2 * esc, cy - asa * 0.6 + 3 * esc]], luz);
  poli([P(-16, 3), P(-4, 4), P(3, 4), P(-6, 6)], barriga);
  elipse(cx - 2 * esc, cy - 3 * esc, 5 * esc, 1.2 * esc, luz, c);
  // olho e boca
  const [ex, ey] = P(-12, -2);
  c.fillStyle = '#fff'; c.fillRect(Math.round(ex), Math.round(ey), Math.round(3 * esc), Math.round(3 * esc));
  c.fillStyle = '#10101c'; c.fillRect(Math.round(ex), Math.round(ey + esc), Math.round(2 * esc), Math.round(2 * esc));
  c.fillRect(Math.round(ex - esc), Math.round(ey - 1.5 * esc), Math.round(4 * esc), Math.ceil(esc));
  c.fillRect(Math.round(cx - 15 * esc), Math.round(cy + 2 * esc), Math.round(5 * esc), Math.ceil(esc * 0.7));
  if (cor === 'rainha') {
    const [kx, ky] = P(-9, -6);
    poli([[kx, ky], [kx - esc, ky - 8 * esc], [kx + 2 * esc, ky - 3 * esc], [kx + 4 * esc, ky - 9 * esc],
      [kx + 6 * esc, ky - 3 * esc], [kx + 9 * esc, ky - 8 * esc], [kx + 8 * esc, ky]], '#f2c14e');
    c.fillStyle = '#e8455a'; c.fillRect(Math.round(kx + 3 * esc), Math.round(ky - 2 * esc), Math.round(2 * esc), Math.round(2 * esc));
  }
  contornar(c, w, h, COR.linha);
  return (cacheArraia[k] = t);
}
// (x, y) = centro. vira=true faz a arraia olhar para a direita.
function arraia(x, y, cor, t, { esc = 1, vira = false, branco = false } = {}) {
  const s = spriteArraia(cor, Math.floor(t * 7) % 4, esc);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (vira) ctx.scale(-1, 1);
  if (branco) ctx.filter = 'brightness(2.4)';
  ctx.drawImage(s, -Math.round(s.width / 2), -Math.round(s.height / 2));
  ctx.restore();
}

function ampola(x, y, ang = 0) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(ang);
  ret(-3, -4, 7, 11, COR.linha); ret(-2, -7, 5, 4, COR.linha);
  ret(-1, -6, 3, 3, '#dff4ff'); ret(-2, -3, 5, 9, '#dff4ff');
  ret(-2, 0, 5, 6, '#ff5c74'); ret(-2, 0, 1, 6, '#ffa3b0'); ret(-1, -2, 1, 3, '#fff'); ret(-1, -5, 3, 1, '#8aa');
  ctx.restore();
}
function coracao(x, y, cheio) {
  const linhas = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
  linhas.forEach((l, j) => [...l].forEach((v, i) => {
    if (v === '1') { ret(x + i * 2 - 1, y + j * 2 - 1, 4, 4, COR.linha); }
  }));
  linhas.forEach((l, j) => [...l].forEach((v, i) => { if (v === '1') ret(x + i * 2, y + j * 2, 2, 2, cheio ? '#ff4d6d' : '#4a4060'); }));
  if (cheio) ret(x + 2, y + 2, 2, 2, '#ffc2cc');
}
function portal(x, y, raio, t) {
  if (raio < 1) return;
  ['#2a1060', '#5a24a8', '#9b4de0', '#4fd8ff', '#e8fbff'].forEach((cor, i) => {
    const f = 1 - i * 0.18;
    elipse(x + Math.cos(t * 4 + i) * i, y + Math.sin(t * 5 + i) * i, raio * 0.7 * f, raio * f, cor);
  });
  for (let i = 0; i < 28; i++) {
    const a = t * 3 + i * 0.9, d = raio * (0.3 + ((i * 7 + t * 20) % 20) / 16);
    ret(x + Math.cos(a) * d * 0.72, y + Math.sin(a) * d, 2, 2, i % 2 ? '#bff' : '#c9f');
  }
}

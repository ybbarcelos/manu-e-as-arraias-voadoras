'use strict';
// Base: tela, teclado, mouse, utilidades e fonte pixel.
const W = 480, H = 270;
const canvas = document.getElementById('tela');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

function ajustarTela() {
  const e = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = Math.floor(W * e) + 'px';
  canvas.style.height = Math.floor(H * e) + 'px';
}
addEventListener('resize', ajustarTela);
if (window.visualViewport) visualViewport.addEventListener('resize', ajustarTela);
ajustarTela();

const MAPA = {
  ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir',
  ArrowUp: 'cima', KeyW: 'cima', ArrowDown: 'baixo', KeyS: 'baixo',
  Space: 'pulo', KeyJ: 'soco', KeyK: 'ampola',
  ShiftLeft: 'esquiva', ShiftRight: 'esquiva', KeyL: 'esquiva',
  Enter: 'ok', NumpadEnter: 'ok', Escape: 'pausa', KeyP: 'pausa', KeyM: 'mudo',
  Digit1: 'n1', Digit2: 'n2', Digit3: 'n3', Digit4: 'n4',
  Numpad1: 'n1', Numpad2: 'n2', Numpad3: 'n3', Numpad4: 'n4',
};

const Input = {
  segurando: {}, novos: {}, mouse: { x: -1, y: -1, clique: false, moveu: false },
  down(a) { return !!this.segurando[a]; },
  press(a) { return !!this.novos[a]; },
  confirma() { return this.press('ok') || this.press('pulo'); },
  limpar() { this.novos = {}; this.mouse.clique = false; this.mouse.moveu = false; },
};

// Alguns teclados não informam o código físico do Shift, só o nome da tecla.
const acaoDaTecla = e => MAPA[e.code] || (e.key === 'Shift' ? 'esquiva' : undefined);
addEventListener('keydown', e => {
  const a = acaoDaTecla(e);
  if (!a) return;
  e.preventDefault();
  if (!e.repeat) Input.novos[a] = true;
  Input.segurando[a] = true;
  Som.iniciar();
});
addEventListener('keyup', e => { const a = acaoDaTecla(e); if (a) Input.segurando[a] = false; });
addEventListener('blur', () => { Input.segurando = {}; });

function posMouse(e) {
  const r = canvas.getBoundingClientRect();
  Input.mouse.x = (e.clientX - r.left) * W / r.width;
  Input.mouse.y = (e.clientY - r.top) * H / r.height;
}
// Ponteiro cobre mouse e dedo.
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { posMouse(e); Input.mouse.moveu = true; } });
canvas.addEventListener('pointerdown', e => { e.preventDefault(); posMouse(e); Input.mouse.clique = true; Som.iniciar(); });
canvas.addEventListener('pointerup', () => Som.iniciar());

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const colide = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
// Aleatório com semente, para o cenário ficar sempre igual.
function semente(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function ret(x, y, w, h, cor, c = ctx) { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function elipse(cx, cy, rx, ry, cor, c = ctx) {
  c.fillStyle = cor;
  for (let y = -Math.floor(ry); y <= ry; y++) {
    const l = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
    c.fillRect(Math.round(cx) - l, Math.round(cy) + y, l * 2 + 1, 1);
  }
}
function degrade(y0, y1, cores) {
  const faixa = (y1 - y0) / cores.length;
  cores.forEach((cor, i) => ret(0, y0 + i * faixa, W, faixa + 1, cor));
}

// ---------- Fonte pixel 5x7 ----------
const GLIFOS = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110',
  C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001',
  I: '01110 00100 00100 00100 00100 00100 01110', J: '00111 00010 00010 00010 00010 10010 01100',
  K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001',
  O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000',
  Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100',
  U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100',
  W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110',
  2: '01110 10001 00001 00110 01000 10000 11111', 3: '11110 00001 00001 01110 00001 00001 11110',
  4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
  6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
  8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100',
  '.': '00000 00000 00000 00000 00000 01100 01100', ',': '00000 00000 00000 00000 01100 00100 01000',
  '!': '00100 00100 00100 00100 00100 00000 00100', '?': '01110 10001 00001 00110 00100 00000 00100',
  ':': '00000 01100 01100 00000 01100 01100 00000', '-': '00000 00000 00000 11111 00000 00000 00000',
  '/': '00001 00010 00010 00100 01000 01000 10000', '(': '00010 00100 01000 01000 01000 00100 00010',
  ')': '01000 00100 00010 00010 00010 00100 01000', '+': '00000 00100 00100 11111 00100 00100 00000',
  '"': '01010 01010 00000 00000 00000 00000 00000', '°': '01100 10010 01100 00000 00000 00000 00000',
};
const ACENTOS = { '́': [[3, -2], [2, -1]], '̀': [[1, -2], [2, -1]], '̂': [[2, -2], [1, -1], [3, -1]],
  '̃': [[1, -1], [2, -2], [3, -1], [4, -2]], '̧': [[2, 7], [1, 8]] };

function larguraTexto(s, esc = 1) { return ([...s].length * 6 - 1) * esc; }
function texto(s, x, y, cor = '#fff', esc = 1, alinhar = 'esq', sombra = '#10101c') {
  s = String(s);
  if (alinhar === 'centro') x -= larguraTexto(s, esc) / 2;
  if (alinhar === 'dir') x -= larguraTexto(s, esc);
  x = Math.round(x); y = Math.round(y);
  const passada = (dx, dy, c) => {
    ctx.fillStyle = c;
    [...s.toUpperCase()].forEach((ch, i) => {
      const [base, ...marcas] = ch.normalize('NFD');
      const g = GLIFOS[base];
      const ox = x + dx + i * 6 * esc, oy = y + dy;
      if (g) g.split(' ').forEach((linha, ly) => {
        for (let lx = 0; lx < 5; lx++) if (linha[lx] === '1') ctx.fillRect(ox + lx * esc, oy + ly * esc, esc, esc);
      });
      marcas.forEach(m => (ACENTOS[m] || []).forEach(([ax, ay]) => ctx.fillRect(ox + ax * esc, oy + ay * esc, esc, esc)));
    });
  };
  if (sombra) passada(esc, esc, sombra);
  passada(0, 0, cor);
}
function quebrar(s, largura) {
  const linhas = [''];
  for (const p of s.split(' ')) {
    const atual = linhas[linhas.length - 1];
    const tenta = atual ? atual + ' ' + p : p;
    if (larguraTexto(tenta) > largura && atual) linhas.push(p); else linhas[linhas.length - 1] = tenta;
  }
  return linhas;
}
function caixa(x, y, w, h, borda = '#ffd86b', fundo = 'rgba(16,14,40,0.92)') {
  ret(x, y, w, h, borda); ret(x + 2, y + 2, w - 4, h - 4, '#10101c'); ret(x + 3, y + 3, w - 6, h - 6, fundo);
}

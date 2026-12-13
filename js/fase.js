'use strict';
// Fase 1: plataforma pelo Vale das Arraias.
const T = 16, LINHAS = 17, CHAO = 14;

function fundoMundo(cam) {
  degrade(0, H, ['#2b2a6e', '#3b3a8c', '#5750a6', '#8264b4', '#b877b0', '#e8919c', '#f7b08a', '#fbcf94']);
  elipse(380, 70, 30, 30, '#ffe9b0'); elipse(380, 70, 24, 24, '#fff6d5');
  const camada = (vel, base, alt, passo, cor, luz) => {
    const desl = -((cam * vel) % passo);
    for (let i = -1; i < W / passo + 2; i++) {
      const id = i + Math.floor((cam * vel) / passo);
      const h = alt * (0.6 + 0.4 * Math.abs(Math.sin(id * 2.3)));
      const x = desl + i * passo + passo / 2;
      for (let y = 0; y < h; y += 2) { const l = (passo * 0.8) * (y / h); ret(x - l, base - h + y, l * 2, 2, cor); }
      for (let y = 0; y < h * 0.3; y += 2) { const l = (passo * 0.8) * (y / h); ret(x - l, base - h + y, l, 2, luz); }
    }
    ret(0, base, W, H - base, cor);
  };
  camada(0.1, 200, 110, 140, '#6a4c93', '#9672b4');
  camada(0.25, 226, 80, 100, '#48356f', '#66508f');
  camada(0.45, 248, 45, 60, '#2f2a55', '#3f3a6c');
  for (let i = 0; i < 6; i++) {
    const x = ((i * 137 - cam * 0.06) % 560 + 560) % 560 - 40, y = 26 + (i * 41) % 90;
    elipse(x, y, 22, 5, 'rgba(255,230,240,0.55)'); elipse(x + 9, y - 4, 13, 5, 'rgba(255,230,240,0.55)');
  }
}

// Monta o mapa: # chão, = plataforma, B bloco, ? bloco com ampolas, C coral.
function montarFase() {
  const COLS = 250;
  const g = Array.from({ length: LINHAS }, () => Array(COLS).fill(' '));
  const chao = (a, b) => { for (let x = a; x <= b; x++) for (let y = CHAO; y < LINHAS; y++) g[y][x] = '#'; };
  const linha = (x, y, n, c) => { for (let i = 0; i < n; i++) g[y][x + i] = c; };
  const coral = (x, alt) => { for (let i = 1; i <= alt; i++) { g[CHAO - i][x] = 'C'; g[CHAO - i][x + 1] = 'C'; } };
  const escada = (x, n, sobe) => { for (let i = 0; i < n; i++) { const alt = sobe ? i + 1 : n - i; for (let j = 1; j <= alt; j++) g[CHAO - j][x + i] = 'B'; } };
  chao(0, 27); chao(31, 55); chao(60, 74); chao(79, 112); chao(124, 146); chao(151, 160); chao(165, 199); chao(204, COLS - 1);
  linha(14, 10, 2, 'B'); g[10][16] = '?'; linha(17, 10, 2, 'B');
  coral(23, 2);
  linha(36, 10, 4, '='); linha(42, 7, 4, '=');
  coral(49, 3);
  linha(62, 10, 1, '?'); linha(65, 10, 3, 'B'); linha(69, 7, 3, '=');
  escada(84, 4, true); escada(91, 4, false);
  linha(100, 10, 3, 'B'); g[10][101] = '?';
  linha(114, 12, 3, '='); linha(119, 10, 3, '=');
  coral(132, 2); coral(140, 3);
  linha(154, 10, 3, '='); g[10][155] = '?';
  linha(170, 10, 3, '='); linha(175, 7, 4, '='); linha(181, 10, 3, '=');
  linha(188, 10, 2, 'B'); g[10][190] = '?';
  escada(194, 5, true);
  linha(210, 10, 4, '='); coral(222, 2);
  escada(230, 5, true);
  return g;
}

const ARRAIAS_FASE = [
  // [coluna, linha, alcance em x, amplitude em y, velocidade, cor]
  [20, 10, 40, 6, 35, 'azul'], [34, 12, 50, 3, 40, 'azul'], [46, 9, 45, 18, 40, 'roxa'], [68, 12, 55, 4, 48, 'azul'],
  [77, 9, 20, 28, 30, 'rosa'], [96, 12, 40, 3, 50, 'azul'], [108, 8, 60, 22, 55, 'roxa'], [118, 7, 50, 14, 45, 'rosa'],
  [128, 12, 45, 3, 55, 'azul'], [137, 8, 60, 20, 60, 'roxa'], [149, 9, 20, 30, 35, 'rosa'], [163, 9, 20, 28, 40, 'azul'],
  [173, 12, 70, 4, 60, 'roxa'], [183, 7, 60, 18, 55, 'azul'], [202, 8, 18, 30, 40, 'rosa'], [214, 12, 60, 3, 65, 'roxa'],
  [220, 8, 70, 24, 60, 'azul'], [240, 11, 40, 10, 45, 'rosa'],
];
const AMPOLAS_FASE = [[8,12],[9,12],[10,12],[29,10],[37,9],[38,9],[43,6],[44,6],[57,11],[58,10],[70,6],[76,10],[87,8],[88,8],
  [115,10],[120,8],[149,10],[162,11],[176,6],[177,6],[201,8],[202,8],[211,9],[212,9]];

class Fase {
  constructor(aoVencer, aoPerder, salvo) {
    this.vencer = aoVencer; this.perder = aoPerder;
    this.g = montarFase();
    this.largura = this.g[0].length * T;
    this.t = 0; this.cam = 0; this.vidas = 3; this.ampolas = 0; this.particulas = [];
    this.ponto = { x: 40, y: CHAO * T };
    this.pontos = [81, 167].map(c => ({ x: c * T, y: CHAO * T, ativo: false }));
    this.itens = AMPOLAS_FASE.map(([c, l]) => ({ x: c * T + 8, y: l * T + 8, pego: false }));
    this.meta = 244 * T;
    this.p = { x: 40, y: CHAO * T, vx: 0, vy: 0, chao: true, vira: false, coiote: 0, buffer: 0, inv: 0, passo: 0, esquiva: 0, protegida: 0, recarga: 0 };
    this.avisos = [];
    this.criarArraias();
    if (salvo) this.retomar(salvo);
    Som.tocar('fase');
  }
  // Volta à última bandeira alcançada; o que ficou para trás já foi coletado.
  retomar({ ponto, ampolas }) {
    this.ampolas = ampolas || 0;
    const marco = this.pontos[ponto - 1];
    if (!marco) return;
    this.pontos.slice(0, ponto).forEach(c => (c.ativo = true));
    this.ponto = marco; this.p.x = marco.x;
    this.cam = clamp(marco.x - W * 0.42, 0, this.largura - W);
    this.itens.forEach(it => { if (it.x < marco.x) it.pego = true; });
    this.g.forEach(lin => lin.forEach((c, x) => { if (c === '?' && x * T < marco.x) lin[x] = 'B'; }));
  }
  criarArraias() {
    this.arraias = ARRAIAS_FASE.map(([c, l, ax, ay, v, cor], i) => ({ bx: c * T, by: l * T, ax, ay, v, cor, fase: i, x: c * T, y: l * T, dir: -1, morta: 0 }));
  }
  solido(c, l) {
    if (c < 0 || c >= this.g[0].length) return true;
    if (l < 0 || l >= LINHAS) return false;
    return this.g[l][c] !== ' ';
  }
  // Move a Manu um eixo por vez, parando nos blocos. Caixa: 12x36.
  mover(dx, dy) {
    const p = this.p, meio = 6, alt = 36;
    const livre = (x, y) => {
      for (let l = Math.floor((y - alt) / T); l <= Math.floor((y - 0.01) / T); l++)
        for (let c = Math.floor((x - meio) / T); c <= Math.floor((x + meio - 0.01) / T); c++)
          if (this.solido(c, l) && !(this.g[l] && this.g[l][c] === '=')) return false;
      return true;
    };
    if (dx) {
      if (livre(p.x + dx, p.y)) p.x += dx;
      else { p.x = dx > 0 ? Math.floor((p.x + dx + meio) / T) * T - meio : Math.ceil((p.x + dx - meio) / T) * T + meio; p.vx = 0; }
    }
    if (!dy) return;
    const ny = p.y + dy;
    const c0 = Math.floor((p.x - meio) / T), c1 = Math.floor((p.x + meio - 0.01) / T);
    if (dy > 0) {
      for (let l = Math.ceil(p.y / T - 0.001); l * T <= ny; l++)
        for (let c = c0; c <= c1; c++)
          if (this.solido(c, l)) { p.y = l * T; p.vy = 0; p.chao = true; return; }
      p.y = ny; p.chao = false;
    } else {
      p.chao = false;
      if (livre(p.x, ny)) { p.y = ny; return; }
      const l = Math.floor((ny - alt) / T);
      const meioCol = Math.floor(p.x / T);
      for (const c of [meioCol, c0, c1]) {
        if (this.g[l] && this.g[l][c] === '?') {
          this.g[l][c] = 'B'; this.ampolas += 2; Som.sfx('item'); this.estourar(c * T + 8, l * T, '#ff5c74');
          if (this.vidas < 3) { this.vidas++; this.avisos.push({ x: c * T + 8, y: l * T - 8, t: 1.2, s: '+1 VIDA' }); }
          else this.avisos.push({ x: c * T + 8, y: l * T - 8, t: 1.2, s: '+2 AMPOLAS' });
          break;
        }
      }
      p.y = (l + 1) * T + alt; p.vy = 0;
    }
  }
  estourar(x, y, cor) {
    for (let i = 0; i < 10; i++) this.particulas.push({ x, y, vx: Math.cos(i * 0.63) * 70, vy: Math.sin(i * 0.63) * 70 - 60, t: 0.5, cor });
  }
  ferir(caiu) {
    const p = this.p;
    if (p.inv > 0 && !caiu) return;
    this.vidas--; Som.sfx('dano'); p.inv = 1.6;
    if (this.vidas <= 0) return this.perder();
    if (caiu) Object.assign(p, { x: this.ponto.x, y: this.ponto.y, vx: 0, vy: 0, chao: true });
    else { p.vy = -200; p.vx = p.vira ? 150 : -150; p.chao = false; this.atordoada = 0.25; }
  }
  update(dt) {
    const p = this.p;
    this.t += dt; p.inv = Math.max(0, p.inv - dt); this.atordoada = Math.max(0, (this.atordoada || 0) - dt);
    const dir = this.atordoada ? 0 : (Input.down('dir') ? 1 : 0) - (Input.down('esq') ? 1 : 0);
    if (!this.atordoada) {
      const alvo = dir * 135, acel = (p.chao ? 900 : 650) * dt;
      p.vx += clamp(alvo - p.vx, -acel, acel);
      if (dir) p.vira = dir < 0;
    }
    for (const k of ['esquiva', 'protegida', 'recarga']) p[k] = Math.max(0, p[k] - dt);
    if (!this.atordoada && Input.press('esquiva') && !p.recarga) { p.esquiva = 0.28; p.protegida = 0.4; p.recarga = 0.75; Som.sfx('esquiva'); }
    if (p.esquiva > 0) p.vx = (p.vira ? -1 : 1) * 300;
    p.coiote = p.chao ? 0.1 : p.coiote - dt;
    p.buffer = (Input.press('pulo') || Input.press('cima')) ? 0.12 : p.buffer - dt;
    if (p.buffer > 0 && p.coiote > 0) { p.vy = -370; p.chao = false; p.coiote = p.buffer = 0; this.pulou = true; Som.sfx('pulo'); }
    if (this.pulou && p.vy < -130 && !Input.down('pulo') && !Input.down('cima')) { p.vy = -130; this.pulou = false; }
    p.vy = Math.min(420, p.vy + 900 * dt);
    this.mover(p.vx * dt, 0);
    this.mover(0, p.vy * dt);
    p.passo += Math.abs(p.vx) * dt / 11;
    if (p.y > LINHAS * T + 48) return this.ferir(true);

    const corpo = { x: p.x - 6, y: p.y - 34, w: 12, h: 34 };
    for (const a of this.arraias) {
      if (a.morta) { a.morta += dt; a.y += a.morta * 260 * dt; continue; }
      if (Math.abs(a.bx - p.x) > W) continue;
      a.x += a.dir * a.v * dt;
      if (a.x < a.bx - a.ax) a.dir = 1;
      if (a.x > a.bx + a.ax) a.dir = -1;
      a.y = a.by + Math.sin(this.t * 2.2 + a.fase) * a.ay;
      if (colide(corpo, { x: a.x - 15, y: a.y - 6, w: 28, h: 12 })) {
        if (p.vy > 40 && p.y < a.y + 8) {
          a.morta = 0.01; p.vy = Input.down('pulo') || Input.down('cima') ? -330 : -220; this.pulou = false;
          Som.sfx('pisao'); this.estourar(a.x, a.y, '#bfe6ff');
        } else if (p.protegida > 0) a.errou = true; // esquivou desta arraia
        else if (!a.errou) this.ferir(false);
        if (this.vidas <= 0) return;
      } else a.errou = false;
    }
    for (const it of this.itens) {
      if (!it.pego && colide(corpo, { x: it.x - 6, y: it.y - 8, w: 12, h: 16 })) { it.pego = true; this.ampolas++; Som.sfx('item'); }
    }
    this.pontos.forEach((c, i) => {
      if (c.ativo || p.x <= c.x) return;
      c.ativo = true; this.ponto = c; this.vidas = 3; Som.sfx('certo');
      Progresso.salvar('fase', this.ampolas, i + 1);
      this.avisos.push({ x: c.x + 8, y: c.y - 48, t: 1.6, s: 'PROGRESSO SALVO' });
    });
    for (const a of this.avisos) { a.t -= dt; a.y -= 14 * dt; }
    this.avisos = this.avisos.filter(a => a.t > 0);
    for (const q of this.particulas) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; }
    this.particulas = this.particulas.filter(q => q.t > 0);
    this.cam = clamp(p.x - W * 0.42, 0, this.largura - W);
    if (p.x >= this.meta) this.vencer();
  }
  bloco(x, y, c, col, lin) {
    if (c === '#') {
      const topo = lin === CHAO || this.g[lin - 1][col] !== '#';
      ret(x, y, T, T, '#4a2f55'); ret(x + 2, y + 6, 4, 3, '#5f3d6a'); ret(x + 10, y + 11, 3, 3, '#392344');
      if (topo) { ret(x, y, T, 5, '#46b894'); ret(x, y, T, 2, '#86e6b8'); ret(x + 3, y + 5, 2, 3, '#46b894'); ret(x + 11, y + 5, 2, 2, '#46b894'); }
    } else if (c === '=') {
      ret(x, y, T, 8, '#10101c'); ret(x, y + 1, T, 3, '#f5a3b8'); ret(x, y + 4, T, 3, '#c26688'); ret(x + 4, y + 2, 2, 2, '#ffd6e0');
    } else if (c === 'B' || c === '?') {
      ret(x, y, T, T, '#10101c');
      if (c === '?') {
        ret(x + 1, y + 1, 14, 14, Math.floor(this.t * 4) % 2 ? '#ffd45c' : '#f2b134'); ret(x + 1, y + 1, 14, 2, '#fff0b0');
        ret(x + 6, y + 4, 4, 9, '#fff'); ret(x + 4, y + 6, 8, 4, '#fff'); ret(x + 7, y + 5, 2, 7, '#e8455a'); ret(x + 5, y + 7, 6, 2, '#e8455a');
      } else {
        ret(x + 1, y + 1, 14, 14, '#b5785a'); ret(x + 1, y + 1, 14, 2, '#dfa47c'); ret(x + 1, y + 13, 14, 2, '#7d4c38'); ret(x + 1, y + 7, 14, 1, '#7d4c38'); ret(x + 8, y + 2, 1, 5, '#7d4c38'); ret(x + 4, y + 8, 1, 5, '#7d4c38');
      }
    } else if (c === 'C') {
      const topo = this.g[lin - 1][col] !== 'C';
      const esq = this.g[lin][col - 1] !== 'C';
      ret(x, y, T, T, '#e06a78'); ret(x + (esq ? 2 : 6), y, 3, T, '#f7979c'); ret(x + (esq ? 0 : 14), y, 2, T, '#8c3650');
      ret(x + 8, y + 6, 2, 2, '#ffc2c2'); if (topo) { ret(x, y, T, 3, '#ffb3b0'); ret(x, y, T, 1, '#10101c'); }
    }
  }
  draw() {
    const cam = Math.round(this.cam), p = this.p;
    fundoMundo(cam);
    for (let lin = 0; lin < LINHAS; lin++)
      for (let col = Math.floor(cam / T); col <= Math.floor((cam + W) / T) && col < this.g[0].length; col++)
        if (this.g[lin][col] !== ' ') this.bloco(col * T - cam, lin * T, this.g[lin][col], col, lin);
    for (const c of this.pontos) {
      ret(c.x - cam, c.y - 34, 2, 34, '#eee'); ret(c.x - cam + 2, c.y - 34, 16, 10, c.ativo ? '#57e08a' : '#e8455a');
    }
    // entrada da floresta
    const m = this.meta - cam;
    if (m < W + 80) {
      for (const [dx, h] of [[-6, 96], [44, 120]]) {
        ret(m + dx, CHAO * T - h, 14, h, '#4a2c22'); ret(m + dx + 3, CHAO * T - h, 3, h, '#6e4632');
        elipse(m + dx + 7, CHAO * T - h, 30, 24, '#1f6b45'); elipse(m + dx + 2, CHAO * T - h - 6, 18, 14, '#2f8f55');
      }
      texto('FLORESTA', m + 27, CHAO * T - 56, '#fff', 1, 'centro');
    }
    for (const it of this.itens) if (!it.pego) ampola(it.x - cam, it.y + Math.sin(this.t * 4 + it.x) * 2);
    for (const a of this.arraias) {
      if (a.x - cam < -40 || a.x - cam > W + 40 || a.y > H + 40) continue;
      arraia(a.x - cam, a.y, a.cor, this.t + a.fase * 0.1, { vira: a.dir > 0 });
    }
    const pose = this.atordoada ? 'dano' : !p.chao ? (p.vy < 0 ? 'pulo' : 'queda') : Math.abs(p.vx) > 10 ? 'corre' : 'parada';
    if (p.esquiva > 0) for (let i = 1; i <= 3; i++) { ctx.globalAlpha = 0.45 - i * 0.12; manu(p.x - cam - (p.vira ? -1 : 1) * i * 12, p.y, { pose: 'corre', vira: p.vira }); ctx.globalAlpha = 1; }
    if (!(p.inv > 0 && Math.floor(this.t * 14) % 2))
      manu(p.x - cam, p.y, { pose, vira: p.vira, q: pose === 'corre' ? Math.floor(p.passo) % 4 : pose === 'parada' ? Math.floor(this.t * 2) % 2 : 0 });
    for (const q of this.particulas) ret(q.x - cam, q.y, 3, 3, q.cor);
    for (const a of this.avisos) texto(a.s, a.x - cam, a.y, '#7dffa8', 1, 'centro');
    for (let i = 0; i < 3; i++) coracao(8 + i * 18, 8, i < this.vidas);
    ampola(72, 13); texto('X ' + this.ampolas, 80, 10);
    const prog = clamp(p.x / this.meta, 0, 1);
    ret(W - 130, 10, 120, 8, '#10101c'); ret(W - 128, 12, 116 * prog, 4, '#ffd86b'); texto('FASE 1', W - 136, 10, '#fff', 1, 'dir');
    if (this.t < 5) texto(dica('SETAS: ANDAR   ESPAÇO: PULAR   SHIFT: ESQUIVAR   PISE NAS ARRAIAS!', 'PISE NAS ARRAIAS!'), W / 2, 34, '#fff', 1, 'centro');
  }
}

'use strict';
// Fase 3: a torre da Arraia Rainha.
const PISO = 224;

function fundoTorre(t) {
  degrade(0, H, ['#150c2e', '#1f1040', '#2a1652', '#371c64', '#452474']);
  // janelas em arco com céu
  for (const x of [50, 215, 380]) {
    ret(x - 4, 56, 58, 110, '#5a4880'); elipse(x + 25, 58, 29, 24, '#5a4880');
    ret(x, 58, 50, 104, '#2b2a6e'); elipse(x + 25, 58, 25, 20, '#2b2a6e');
    ret(x + 8, 70 + (x % 40), 2, 2, '#fff'); ret(x + 34, 96, 2, 2, '#fff'); ret(x + 22, 130, 1, 1, '#fff');
    ret(x + 24, 40, 2, 122, '#5a4880');
  }
  elipse(240, 76, 11, 11, '#fff3c4');
  // colunas e tochas
  for (const x of [10, 140, 312, 446]) {
    ret(x, 0, 24, PISO, '#4a3a6e'); ret(x + 3, 0, 4, PISO, '#6c5896'); ret(x + 19, 0, 5, PISO, '#32264e');
    ret(x + 8, 120, 8, 14, '#6e4632');
    const f = Math.sin(t * 12 + x) * 2;
    elipse(x + 12, 112, 6, 9 + f, '#ff8a3c'); elipse(x + 12, 114, 3, 5 + f / 2, '#ffe27a');
  }
  ret(0, PISO, W, H - PISO, '#3b2f57'); ret(0, PISO, W, 4, '#9886c0');
  for (let x = 0; x < W; x += 40) { ret(x, PISO + 4, 1, 20, '#251c3a'); ret(x + 20, PISO + 24, 1, 22, '#251c3a'); }
  ret(0, PISO + 24, W, 1, '#251c3a');
}

const VIDA_RAINHA = 60;

class Rainha {
  constructor(ampolas, aoVencer, aoPerder) {
    this.vencer = aoVencer; this.perder = aoPerder;
    this.t = 0; this.vidas = 5;
    this.ampolas = clamp(ampolas, 6, 10);
    this.p = { x: 80, y: PISO, vx: 0, vy: 0, chao: true, vira: false, inv: 0, soco: 0, joga: 0, esquiva: 0, protegida: 0, recarga: 0, passo: 0 };
    this.r = { x: 360, y: 90, vida: VIDA_RAINHA, estado: 'voa', t: 0, dir: -1, flash: 0, ataques: 0 };
    this.tiros = []; this.frascos = []; this.ondas = []; this.itens = []; this.particulas = [];
    this.proxItem = 4; this.proxCura = 12; this.curas = []; this.morrendo = 0;
    Som.tocar('rainha'); Som.sfx('rugido');
  }
  get furia() { return this.r.vida <= VIDA_RAINHA / 2; }
  caixaRainha() { return { x: this.r.x - 48, y: this.r.y - 20, w: 96, h: 40 }; }
  mudar(estado) { const r = this.r; r.estado = estado; r.t = 0; r.feito = false; r.errou = false; }
  estourar(x, y, cor, n = 10) {
    for (let i = 0; i < n; i++) { const a = i * 6.28 / n; this.particulas.push({ x, y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 40, t: 0.45, cor }); }
  }
  ferirRainha(dano) {
    const r = this.r;
    if (this.morrendo) return;
    r.vida = Math.max(0, r.vida - dano); r.flash = 0.12; Som.sfx('acerto');
    if (r.vida <= 0) { this.morrendo = 0.01; this.tiros = []; this.ondas = []; Som.sfx('rugido'); }
  }
  ferir(deX) {
    const p = this.p;
    if (p.inv > 0 || p.protegida > 0 || this.morrendo) return;
    this.vidas--; p.inv = 1.4; p.vy = -180; p.chao = false; p.vx = p.x < deX ? -170 : 170; this.atordoada = 0.25; Som.sfx('dano');
    if (this.vidas <= 0) this.perder();
  }
  atualizarRainha(dt) {
    const r = this.r, p = this.p, veloz = this.furia ? 1.3 : 1;
    r.t += dt; r.flash = Math.max(0, r.flash - dt);
    const irPara = (x, y, v) => { r.x += clamp(x - r.x, -v * dt, v * dt); r.y += clamp(y - r.y, -v * dt, v * dt); return Math.hypot(x - r.x, y - r.y) < 2; };
    if (r.estado === 'voa') {
      irPara(240 + Math.sin(this.t * 0.9 * veloz) * 170, 82 + Math.sin(this.t * 2.3) * 16, 170 * veloz);
      r.dir = p.x > r.x ? 1 : -1;
      if (r.t > 2.2 / veloz) { this.mudar(['cuspe', 'rasante', 'queda'][r.ataques++ % 3]); }
    } else if (r.estado === 'cuspe') {
      r.dir = p.x > r.x ? 1 : -1;
      const total = this.furia ? 5 : 3;
      r.n = r.feito ? r.n : 0; r.feito = true;
      if (r.n < total && r.t > 0.5 + r.n * 0.45) {
        const bx = r.x + r.dir * 40, by = r.y + 6, a = Math.atan2(p.y - 18 - by, p.x - bx);
        this.tiros.push({ x: bx, y: by, vx: Math.cos(a) * 150 * veloz, vy: Math.sin(a) * 150 * veloz });
        r.n++; Som.sfx('esquiva');
      }
      if (r.t > 0.8 + total * 0.45) this.mudar('voa');
    } else if (r.estado === 'rasante') {
      // prepara num canto e atravessa a arena na altura da Manu
      if (!r.feito) { r.lado = p.x < W / 2 ? 1 : -1; r.feito = true; r.fase = 0; }
      const ini = r.lado > 0 ? W - 60 : 60, fim = r.lado > 0 ? 60 : W - 60;
      if (r.fase === 0) { r.dir = -r.lado; if (irPara(ini, PISO - 30, 260)) { r.fase = 1; r.t = 0; } }
      else if (r.fase === 1) { if (r.t > 0.7 / veloz) { r.fase = 2; Som.sfx('rugido'); } }
      else if (r.fase === 2) { if (irPara(fim, PISO - 30, 270 * veloz)) { r.fase = 3; r.t = 0; } }
      else if (r.t > 1.4 / veloz) this.mudar('voa'); // cansada: hora do soco
    } else if (r.estado === 'queda') {
      if (!r.feito) { r.feito = true; r.fase = 0; r.alvo = clamp(p.x, 60, W - 60); }
      if (r.fase === 0) { if (irPara(r.alvo, 60, 240)) { r.fase = 1; r.t = 0; } }
      else if (r.fase === 1) { if (r.t > 0.55 / veloz) r.fase = 2; }
      else if (r.fase === 2) {
        if (irPara(r.alvo, PISO - 30, 420 * veloz)) {
          r.fase = 3; r.t = 0; Som.sfx('pisao');
          this.ondas.push({ x: r.x - 40, v: -170 * veloz }, { x: r.x + 40, v: 170 * veloz });
        }
      } else if (r.t > 2 / veloz) this.mudar('voa');
    }
  }
  get cansada() { return this.r.fase === 3 && (this.r.estado === 'rasante' || this.r.estado === 'queda'); }
  update(dt) {
    const p = this.p, r = this.r;
    this.t += dt;
    for (const q of this.particulas) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; }
    this.particulas = this.particulas.filter(q => q.t > 0);
    if (this.morrendo) {
      this.morrendo += dt; r.y = Math.min(PISO - 30, r.y + 90 * dt); r.flash = Math.floor(this.t * 10) % 2 ? 0.1 : 0;
      if (Math.random() < 0.2) this.estourar(r.x + Math.random() * 90 - 45, r.y + Math.random() * 30 - 15, '#e9cdf2', 6);
      if (this.morrendo > 2.5) this.vencer();
      return;
    }
    for (const k of ['inv', 'soco', 'joga', 'esquiva', 'protegida', 'recarga']) p[k] = Math.max(0, p[k] - dt);
    this.atordoada = Math.max(0, (this.atordoada || 0) - dt);
    const livre = !this.atordoada;
    const dir = livre ? (Input.down('dir') ? 1 : 0) - (Input.down('esq') ? 1 : 0) : 0;
    if (livre && dir) p.vira = dir < 0;
    if (p.esquiva > 0) p.vx = (p.vira ? -1 : 1) * 320;
    else if (livre) p.vx = dir * 140;
    if (livre && p.chao && (Input.press('pulo') || Input.press('cima'))) { p.vy = -345; p.chao = false; Som.sfx('pulo'); }
    if (livre && Input.press('esquiva') && !p.recarga) { p.esquiva = 0.28; p.protegida = 0.4; p.recarga = 0.75; Som.sfx('esquiva'); }
    if (livre && Input.press('soco') && !p.soco) {
      p.soco = 0.25; Som.sfx('soco');
      const golpe = { x: p.vira ? p.x - 30 : p.x, y: p.y - 34, w: 30, h: 26 };
      if (colide(golpe, this.caixaRainha())) { this.ferirRainha(this.cansada ? 2 : 1); this.estourar(p.x + (p.vira ? -24 : 24), p.y - 22, '#fff', 7); }
    }
    if (livre && Input.press('ampola') && !p.joga) {
      if (this.ampolas > 0) {
        this.ampolas--; p.joga = 0.3; p.vira = r.x < p.x; Som.sfx('soco');
        const x = p.x + (p.vira ? -10 : 10), y = p.y - 30, a = Math.atan2(r.y - y, r.x - x);
        this.frascos.push({ x, y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, ang: 0 });
      } else Som.sfx('errado');
    }
    p.vy += 900 * dt; p.x = clamp(p.x + p.vx * dt, 14, W - 14); p.y += p.vy * dt;
    if (p.y >= PISO) { p.y = PISO; p.vy = 0; p.chao = true; }
    p.passo += Math.abs(p.vx) * dt / 11;

    this.atualizarRainha(dt);
    const corpo = { x: p.x - 6, y: p.y - 34, w: 12, h: 34 };
    const cr = this.caixaRainha();
    const atacando = r.fase === 2 && (r.estado === 'rasante' || r.estado === 'queda');
    if (atacando && colide(corpo, { x: cr.x + 8, y: cr.y + 8, w: cr.w - 16, h: cr.h - 16 })) {
      if (p.protegida > 0) r.errou = true; else if (!r.errou) this.ferir(r.x);
    }

    for (const f of this.frascos) {
      f.x += f.vx * dt; f.y += f.vy * dt; f.ang += 14 * dt;
      if (colide({ x: f.x - 3, y: f.y - 3, w: 6, h: 6 }, this.caixaRainha())) { f.fora = true; this.ferirRainha(2); Som.sfx('vidro'); this.estourar(f.x, f.y, '#ff5c74'); }
      else if (f.x < -10 || f.x > W + 10 || f.y < -10 || f.y > PISO) f.fora = true;
    }
    this.frascos = this.frascos.filter(f => !f.fora);
    for (const s of this.tiros) {
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (colide(corpo, { x: s.x - 4, y: s.y - 4, w: 8, h: 8 })) { if (p.protegida > 0) s.errou = true; else if (!s.errou) { s.fora = true; this.ferir(s.x); } }
      if (s.y > PISO) { s.fora = true; this.estourar(s.x, PISO, '#4fd8ff', 6); }
    }
    this.tiros = this.tiros.filter(s => !s.fora && s.x > -10 && s.x < W + 10 && s.y > -10);
    for (const o of this.ondas) { o.x += o.v * dt; if (colide(corpo, { x: o.x - 7, y: PISO - 13, w: 14, h: 13 })) { if (p.protegida > 0) o.errou = true; else if (!o.errou) this.ferir(o.x); } }
    this.ondas = this.ondas.filter(o => o.x > -20 && o.x < W + 20);

    this.proxItem -= dt;
    if (this.proxItem <= 0) {
      this.proxItem = this.ampolas < 3 ? 3 : 6;
      if (this.itens.length < 3) this.itens.push({ x: 30 + Math.random() * (W - 60), y: -10 });
    }
    for (const it of this.itens) {
      it.y = Math.min(PISO - 9, it.y + 90 * dt);
      if (colide(corpo, { x: it.x - 7, y: it.y - 9, w: 14, h: 18 })) { it.pego = true; this.ampolas = Math.min(10, this.ampolas + 2); Som.sfx('item'); }
    }
    this.itens = this.itens.filter(i => !i.pego);
    // Coração caindo, só quando falta vida.
    if (this.vidas < 5 && !this.curas.length) this.proxCura -= dt;
    if (this.proxCura <= 0) { this.proxCura = 12; this.curas.push({ x: 30 + Math.random() * (W - 60), y: -10 }); }
    for (const c of this.curas) {
      c.y = Math.min(PISO - 9, c.y + 70 * dt);
      if (colide(corpo, { x: c.x - 7, y: c.y - 7, w: 14, h: 14 })) { c.pego = true; this.vidas = Math.min(5, this.vidas + 1); Som.sfx('certo'); this.estourar(c.x, c.y, '#ff4d6d'); }
    }
    this.curas = this.curas.filter(c => !c.pego);
  }
  draw() {
    const p = this.p, r = this.r;
    fundoTorre(this.t);
    if (r.estado === 'queda' && r.fase < 3) elipse(r.alvo, PISO + 2, 30 + Math.sin(this.t * 20) * 4, 3, 'rgba(255,80,100,0.7)');
    if (r.estado === 'rasante' && r.fase === 1 && Math.floor(this.t * 10) % 2) texto('!', r.x, r.y - 62, '#ff5c74', 3, 'centro');
    arraia(r.x, r.y, 'rainha', this.morrendo || this.cansada ? this.t * 0.25 : this.t * 0.8, { esc: 3, vira: r.dir > 0, branco: r.flash > 0 });
    if (this.cansada) for (let i = 0; i < 3; i++) { const a = this.t * 6 + i * 2.1; texto('+', r.x + Math.cos(a) * 26 - 2, r.y - 40 + Math.sin(a) * 6, '#ffe27a'); }
    for (const it of this.itens) ampola(it.x, it.y);
    for (const c of this.curas) coracao(c.x - 7, c.y - 6, true);
    const pose = this.atordoada ? 'dano' : p.soco ? 'soco' : p.joga ? 'joga' : !p.chao ? (p.vy < 0 ? 'pulo' : 'queda') : Math.abs(p.vx) > 10 ? 'corre' : 'parada';
    if (p.esquiva > 0) for (let i = 1; i <= 3; i++) { ctx.globalAlpha = 0.45 - i * 0.12; manu(p.x - (p.vira ? -1 : 1) * i * 12, p.y, { pose: 'corre', vira: p.vira }); ctx.globalAlpha = 1; }
    if (!(p.inv > 0 && Math.floor(this.t * 14) % 2))
      manu(p.x, p.y, { pose, vira: p.vira, q: pose === 'corre' ? Math.floor(p.passo) % 4 : pose === 'parada' ? Math.floor(this.t * 2) % 2 : 0 });
    for (const f of this.frascos) ampola(f.x, f.y, f.ang);
    for (const s of this.tiros) { elipse(s.x, s.y, 6, 6, '#10101c'); elipse(s.x, s.y, 5, 5, '#4fd8ff'); elipse(s.x - 1, s.y - 1, 2, 2, '#fff'); }
    for (const o of this.ondas) for (let i = 0; i < 4; i++) ret(o.x - 8 + i * 4, PISO - [6, 13, 11, 5][i] - Math.sin(this.t * 30 + i) * 2, 4, [6, 13, 11, 5][i] + 2, i % 2 ? '#e9cdf2' : '#b77be0');
    for (const q of this.particulas) ret(q.x, q.y, 3, 3, q.cor);
    for (let i = 0; i < 5; i++) coracao(8 + i * 18, 8, i < this.vidas);
    ampola(108, 13); texto('X ' + this.ampolas, 116, 10);
    texto('ARRAIA RAINHA', W - 160, 6, this.furia ? '#ff7a9a' : '#e9cdf2');
    ret(W - 162, 16, 154, 10, '#10101c'); ret(W - 160, 18, 150 * r.vida / VIDA_RAINHA, 6, this.furia ? '#ff4d6d' : '#b05ce0');
    if (this.t < 6 && !Toque.ativo) texto('J: SOCO   K: AMPOLA   SHIFT: ESQUIVAR   ESPAÇO: PULAR', W / 2, 254, '#fff', 1, 'centro');
  }
}

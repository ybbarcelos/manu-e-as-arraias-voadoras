'use strict';
// Fase 2: quiz na floresta.

function fundoFloresta(t) {
  degrade(0, H, ['#0d2b33', '#123a3a', '#184a41', '#1e5a46', '#24664a']);
  const rnd = semente(7);
  for (let camada = 0; camada < 3; camada++) {
    const tronco = ['#163b38', '#122e2c', '#33211c'][camada], folha = ['#1f5446', '#17463a', '#1f6b45'][camada];
    for (let i = 0; i < 9 - camada * 2; i++) {
      const x = i * (W / (8 - camada * 2)) + rnd() * 40 - 20, larg = 8 + camada * 6;
      ret(x, 0, larg, 224, tronco); ret(x + 2, 0, 2, 224, folha);
      for (let j = 0; j < 4; j++) elipse(x + rnd() * 60 - 25, rnd() * (50 - camada * 10), 26 + camada * 5, 12 + camada * 3, folha);
    }
  }
  ret(0, 224, W, 46, '#2b2118'); ret(0, 224, W, 5, '#3f9a58');
  for (let i = 0; i < 40; i++) { const x = rnd() * W; ret(x, 220, 2, 5, '#57b86a'); }
  for (let i = 0; i < 18; i++) {
    const x = (rnd() * W + Math.sin(t + i) * 14), y = 40 + rnd() * 170 + Math.cos(t * 1.3 + i) * 8;
    if (Math.sin(t * 3 + i * 2) > -0.3) ret(x, y, 2, 2, '#eaff8a');
  }
}

class Floresta {
  constructor(aoVencer) {
    this.vencer = aoVencer; this.t = 0;
    Som.tocar('floresta');
    this.estado = 'intro';
  }
  comecar() {
    // embaralha a ordem das opções a cada tentativa
    this.lista = PERGUNTAS.map(p => {
      const op = p.opcoes.map((o, i) => ({ o, ok: i === p.certa }));
      for (let i = op.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [op[i], op[j]] = [op[j], op[i]]; }
      return { pergunta: p.pergunta, op };
    });
    this.i = 0; this.sel = 0; this.acertos = 0; this.resposta = -1; this.espera = 0; this.estado = 'quiz';
  }
  rect(n) { return { x: 70, y: 96 + n * 30, w: 340, h: 25 }; }
  responder(n) {
    this.resposta = n; this.espera = 1.3;
    if (this.lista[this.i].op[n].ok) { this.acertos++; Som.sfx('certo'); } else Som.sfx('errado');
  }
  update(dt) {
    this.t += dt;
    const ok = Input.press('ok') || Input.press('pulo');
    if (this.estado === 'intro') { if (this.t > 0.4 && (ok || Input.mouse.clique)) this.comecar(); return; }
    if (this.estado === 'fim') {
      this.espera += dt;
      if (this.espera > 0.8 && (ok || Input.mouse.clique)) { if (this.acertos >= ACERTOS_MINIMOS) this.vencer(); else this.comecar(); }
      return;
    }
    if (this.resposta >= 0) {
      this.espera -= dt;
      if (this.espera <= 0) {
        this.i++; this.resposta = -1; this.sel = 0;
        if (this.i >= this.lista.length) { this.estado = 'fim'; this.espera = 0; if (this.acertos >= ACERTOS_MINIMOS) Som.sfx('vitoria'); }
      }
      return;
    }
    const n = this.lista[this.i].op.length;
    if (Input.press('cima')) this.sel = (this.sel + n - 1) % n;
    if (Input.press('baixo')) this.sel = (this.sel + 1) % n;
    const m = Input.mouse;
    for (let k = 0; k < n; k++) {
      if (colide({ x: m.x, y: m.y, w: 1, h: 1 }, this.rect(k))) {
        if (m.moveu) this.sel = k;
        if (m.clique) return this.responder(k);
      }
      if (Input.press('n' + (k + 1))) return this.responder(k);
    }
    if (ok) this.responder(this.sel);
  }
  draw() {
    fundoFloresta(this.t);
    if (this.estado === 'intro') {
      manu(120, 224, { esc: 2, q: Math.floor(this.t * 2) % 2 });
      arraia(340, 150 + Math.sin(this.t * 2) * 6, 'roxa', this.t, { esc: 2 });
      balao('GUARDIÃ DA FLORESTA', `Só passa quem tiver sabedoria: acerte ${ACERTOS_MINIMOS} de ${PERGUNTAS.length} perguntas e eu mostro o caminho da torre.`, this.t);
      texto('FASE 2 - A FLORESTA', W / 2, 36, '#ffd86b', 2, 'centro');
      return;
    }
    if (this.estado === 'fim') {
      const passou = this.acertos >= ACERTOS_MINIMOS;
      caixa(90, 60, 300, 110);
      texto(passou ? 'CAMINHO LIBERADO!' : 'QUASE LÁ!', W / 2, 78, passou ? '#7dffa8' : '#ff9a9a', 2, 'centro');
      texto(`VOCÊ ACERTOU ${this.acertos} DE ${this.lista.length}`, W / 2, 110, '#fff', 1, 'centro');
      texto(passou ? dica('ENTER: IR PARA A TORRE', 'TOQUE PARA IR À TORRE') : dica('ENTER: TENTAR DE NOVO', 'TOQUE PARA TENTAR DE NOVO'), W / 2, 140, '#ffd86b', 1, 'centro');
      manu(240, 224, { pose: passou ? 'pulo' : 'dano', esc: 1.5 });
      return;
    }
    const q = this.lista[this.i];
    texto(`PERGUNTA ${this.i + 1}/${this.lista.length}`, 12, 10, '#ffd86b');
    texto(`ACERTOS: ${this.acertos}`, W - 12, 10, '#7dffa8', 1, 'dir');
    caixa(40, 24, 400, 62);
    const linhas = quebrar(q.pergunta, 372);
    linhas.forEach((l, i) => texto(l, W / 2, 52 - (linhas.length - 1) * 7 + i * 14, '#fff', 1, 'centro'));
    q.op.forEach((o, k) => {
      const r = this.rect(k);
      let borda = k === this.sel ? '#ffd86b' : '#5a7a8a', fundo = k === this.sel ? '#3a3468' : '#171a36';
      if (this.resposta >= 0) {
        if (o.ok) { borda = '#7dffa8'; fundo = '#1d6b45'; }
        else if (k === this.resposta) { borda = '#ff7a7a'; fundo = '#7a2638'; }
      }
      caixa(r.x, r.y, r.w, r.h, borda, fundo);
      texto(`${k + 1}. ${o.o}`, r.x + 12, r.y + 9);
    });
    texto(dica('SETAS + ENTER, TECLAS 1-4 OU MOUSE', 'TOQUE NA RESPOSTA'), W / 2, 250, '#cfe', 1, 'centro');
  }
}

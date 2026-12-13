'use strict';
// Música e efeitos originais, gerados com a Web Audio API.
const Som = {
  ac: null, mudo: false, faixa: null, passo: 0, proximo: 0,
  iniciar() {
    if (!this.ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      this.ac = new C();
      this.mestre = this.ac.createGain();
      this.mestre.gain.value = this.mudo ? 0 : 0.5;
      this.mestre.connect(this.ac.destination);
    }
    if (this.ac.state === 'suspended') this.ac.resume();
  },
  alternarMudo() { this.mudo = !this.mudo; if (this.mestre) this.mestre.gain.value = this.mudo ? 0 : 0.5; },
  nota(freq, dur, tipo = 'square', vol = 0.12, quando = 0, ate = null) {
    if (!this.ac) return;
    const t = quando || this.ac.currentTime;
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(freq, t);
    if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.mestre);
    o.start(t); o.stop(t + dur + 0.02);
  },
  sfx(nome) {
    if (!this.ac) return;
    const t = this.ac.currentTime, n = (f, d, tp, v, atraso = 0, ate) => this.nota(f, d, tp, v, t + atraso, ate);
    ({
      pulo: () => n(260, 0.16, 'square', 0.1, 0, 620),
      item: () => { n(988, 0.07, 'square', 0.09); n(1319, 0.14, 'square', 0.09, 0.07); },
      pisao: () => n(320, 0.14, 'triangle', 0.3, 0, 80),
      dano: () => n(240, 0.3, 'sawtooth', 0.16, 0, 60),
      soco: () => n(150, 0.09, 'square', 0.16, 0, 70),
      acerto: () => { n(500, 0.08, 'square', 0.14, 0, 200); n(120, 0.12, 'sawtooth', 0.14); },
      vidro: () => { n(1800, 0.05, 'triangle', 0.14); n(2400, 0.09, 'triangle', 0.1, 0.04); },
      esquiva: () => n(700, 0.12, 'sine', 0.14, 0, 200),
      portal: () => { for (let i = 0; i < 14; i++) n(180 + i * 55, 0.25, 'sawtooth', 0.05, i * 0.08, 320 + i * 70); },
      certo: () => [523, 659, 784].forEach((f, i) => n(f, 0.14, 'square', 0.1, i * 0.09)),
      errado: () => { n(196, 0.18, 'sawtooth', 0.12); n(147, 0.3, 'sawtooth', 0.12, 0.17); },
      vitoria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => n(f, 0.22, 'square', 0.11, i * 0.13)),
      rugido: () => n(90, 0.6, 'sawtooth', 0.2, 0, 50),
    }[nome] || (() => {}))();
  },
  tocar(nome) { if (this.faixa !== nome) { this.faixa = nome; this.passo = 0; this.proximo = 0; } },
  // Agenda as próximas notas da música atual (chamado a cada quadro).
  atualizar() {
    const m = MUSICAS[this.faixa];
    if (!this.ac || !m || this.ac.state !== 'running') return;
    const agora = this.ac.currentTime;
    if (this.proximo < agora) this.proximo = agora + 0.05;
    while (this.proximo < agora + 0.2) {
      const i = this.passo % m.melodia.length;
      const hz = x => 440 * Math.pow(2, (x - 69) / 12);
      if (m.melodia[i]) this.nota(hz(m.melodia[i]), m.tempo * 0.9, m.tipo, 0.045, this.proximo);
      const b = m.baixo[Math.floor(this.passo / 4) % m.baixo.length];
      if (this.passo % 2 === 0 && b) this.nota(hz(this.passo % 4 ? b + 7 : b), m.tempo * 1.6, 'triangle', 0.11, this.proximo);
      this.proximo += m.tempo;
      this.passo++;
    }
  },
};
const MUSICAS = {
  hospital: { tempo: 0.28, tipo: 'triangle', baixo: [48, 53, 45, 55], melodia: [72,0,76,0,79,0,76,0, 77,0,81,0,77,0,0,0, 69,0,72,0,76,0,72,0, 74,0,71,0,67,0,0,0] },
  fase: { tempo: 0.14, tipo: 'square', baixo: [48,48,55,55,45,45,53,55], melodia: [76,0,79,76,72,0,74,76, 74,0,71,0,67,71,74,0, 72,0,76,72,69,0,71,72, 77,76,74,0,79,0,0,0] },
  floresta: { tempo: 0.3, tipo: 'triangle', baixo: [45, 41, 43, 40], melodia: [69,0,72,76,0,74,72,0, 65,0,69,72,0,71,69,0, 67,0,71,74,0,72,71,0, 64,68,71,0,76,0,0,0] },
  rainha: { tempo: 0.12, tipo: 'sawtooth', baixo: [38,38,41,36,38,38,43,44], melodia: [62,0,62,65,0,62,68,67, 65,0,62,0,60,61,62,0, 74,0,74,72,0,69,68,69, 65,67,68,0,61,0,62,0] },
  final: { tempo: 0.2, tipo: 'square', baixo: [48, 53, 55, 48], melodia: [72,76,79,0,84,0,79,0, 77,81,84,0,81,0,77,0, 79,83,86,0,83,0,79,0, 84,0,79,76,72,0,0,0] },
};

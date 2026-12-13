'use strict';
// Cenas de história: abertura no hospital e final.

function cenarioHospital(t, noite = true) {
  degrade(0, 200, ['#bfe3dd', '#c6e8e2', '#cdece6', '#d3efe9']);
  ret(0, 128, W, 6, '#6fb7b0'); ret(0, 134, W, 66, '#a9d5cf');
  // janela
  ret(34, 34, 92, 66, '#5d7f8a'); ret(38, 38, 84, 58, noite ? '#1d2a5c' : '#8fd3ff');
  if (noite) { elipse(104, 54, 8, 8, '#fff3c4'); [[50,48],[66,70],[84,46],[112,82],[56,86],[94,66]].forEach(([x,y],i) => ret(x, y, 1 + (Math.floor(t*2+i)%2), 1, '#fff')); }
  else { elipse(60, 58, 12, 6, '#fff'); elipse(72, 54, 9, 7, '#fff'); }
  ret(79, 38, 2, 58, '#5d7f8a'); ret(38, 66, 84, 2, '#5d7f8a');
  // placa e relógio
  ret(200, 30, 80, 24, '#2f8f8a'); ret(202, 32, 76, 20, '#eafffb');
  ret(212, 38, 4, 10, '#2f8f8a'); ret(209, 41, 10, 4, '#2f8f8a'); texto('ALA B', 226, 39, '#1c5955', 1, 'esq', null);
  elipse(318, 40, 12, 12, '#34495e'); elipse(318, 40, 10, 10, '#fff'); ret(318, 33, 1, 8, '#222'); ret(318, 40, 6, 1, '#222');
  // armário
  ret(150, 122, 34, 78, '#7d9aa8'); ret(152, 124, 30, 74, '#e8f2f4'); ret(167, 124, 1, 74, '#9ab'); ret(162, 156, 3, 8, '#678'); ret(170, 156, 3, 8, '#678');
  // cama
  ret(340, 150, 8, 50, '#8798a8'); ret(440, 168, 8, 32, '#8798a8');
  ret(346, 172, 96, 12, '#f4f7fa'); ret(368, 165, 74, 12, '#7fb2e0'); ret(368, 165, 74, 3, '#a9cdef'); ret(348, 164, 22, 9, '#fff');
  ret(346, 184, 96, 5, '#8798a8');
  // monitor
  ret(300, 112, 36, 28, '#3a4658'); ret(303, 115, 30, 20, '#08221c'); ret(316, 140, 4, 60, '#8798a8');
  for (let i = 0; i < 29; i++) { const p = (i + Math.floor(t * 30)) % 24; const y = p === 8 ? -7 : p === 9 ? 5 : p === 10 ? -2 : 0; ret(304 + i, 126 + y, 1, 2, '#5dffa0'); }
  // suporte de soro
  ret(458, 92, 2, 108, '#99a'); ret(450, 92, 18, 2, '#99a'); ret(448, 96, 10, 16, '#dff4ff'); ret(448, 104, 10, 8, '#ffd0d8'); ret(452, 112, 1, 50, '#aab');
  // piso
  ret(0, 200, W, 70, '#d9d2c3');
  for (let x = 0; x < W; x += 32) { ret(x, 200, 1, 70, '#c2baa9'); ret(x + 16, 222, 16, 22, '#cfc7b6'); ret(x, 244, 16, 26, '#cfc7b6'); }
  ret(0, 200, W, 3, '#8b8577'); ret(0, 222, W, 1, '#c2baa9'); ret(0, 244, W, 1, '#c2baa9');
}

function balao(quem, fala, t) {
  caixa(30, 214, 420, 48);
  texto(quem, 42, 222, '#ffd86b');
  const visivel = fala.slice(0, Math.floor(t * 45));
  let resto = visivel.length;
  quebrar(fala, 395).forEach((l, i) => { texto(l.slice(0, Math.max(0, resto)), 42, 236 + i * 12); resto -= l.length + 1; });
  if (visivel.length >= fala.length && Math.floor(t * 3) % 2) texto(dica('ENTER', 'TOQUE'), 438, 222, '#9fd', 1, 'dir');
}

// Cada passo: fala (espera o jogador) ou ação com duração fixa.
class Cena {
  constructor(passos, aoTerminar) { this.passos = passos; this.fim = aoTerminar; this.i = 0; this.t = 0; this.total = 0; this.acabou = false; }
  update(dt) {
    this.t += dt; this.total += dt;
    if (this.acabou) return;
    const p = this.passos[this.i];
    if (this.t === dt && p.som) Som.sfx(p.som);
    const m = Input.mouse;
    if (Input.press('pausa') || (m.clique && m.x > W - 110 && m.y < 24)) return this.encerrar();
    let avanca = false;
    if (p.fala) {
      if (Input.confirma() || Input.mouse.clique) {
        if (this.t * 45 < p.fala.length) this.t = p.fala.length / 45; else avanca = true;
      }
    } else avanca = this.t >= p.dur;
    if (avanca) { this.i++; this.t = 0; if (this.i >= this.passos.length) this.encerrar(); }
  }
  encerrar() { this.acabou = true; this.i = this.passos.length - 1; this.fim(); }
  draw() {
    const p = this.passos[this.i];
    p.desenha(p.dur ? clamp(this.t / p.dur, 0, 1) : this.t, this.total);
    if (p.fala) balao(p.quem || 'MANU', p.fala, this.t);
    texto(dica('ESC: PULAR CENA', 'PULAR CENA'), W - 8, 8, '#fff', 1, 'dir');
  }
}

function cenaAbertura(aoTerminar) {
  Som.tocar('hospital');
  const enf = { roupa: 'enfermeira' };
  const quarto = (x, extra = {}) => (k, T) => { cenarioHospital(T); manu(x, 208, { ...enf, q: Math.floor(T * 2) % 2, esc: 2, ...extra }); };
  const comPortal = (k, T) => { cenarioHospital(T); portal(392, 132, 55, T); manu(230, 208, { ...enf, esc: 2, q: 0 }); };
  return new Cena([
    { dur: 2.2, desenha: (k, T) => { cenarioHospital(T); manu(-30 + k * 260, 208, { ...enf, esc: 2, pose: k < 1 ? 'corre' : 'parada', q: Math.floor(T * 7) % 4 }); caixa(150, 8, 180, 22); texto('PLANTÃO NOTURNO, 03:00', W / 2, 16, '#fff', 1, 'centro'); } },
    { fala: 'Ufa... último soro trocado. Que plantão longo!', desenha: quarto(230) },
    { fala: 'Vou conferir as ampolas da farmácia e já descanso.', desenha: quarto(230) },
    { dur: 2.2, som: 'portal', desenha: (k, T) => { cenarioHospital(T); ret(Math.sin(T * 40) * 2, 0, W, H, `rgba(90,36,168,${k * 0.25})`); portal(392, 132, 55 * k, T); manu(230, 208, { ...enf, esc: 2, pose: k > 0.5 ? 'dano' : 'parada' }); } },
    { fala: 'Ué?! Um portal no meio da enfermaria?!', desenha: comPortal },
    { dur: 2.4, som: 'portal', desenha: (k, T) => {
      cenarioHospital(T); portal(392, 132, 55 + k * 20, T);
      ctx.save(); ctx.translate(230 + k * 162, 165 - k * 33); ctx.rotate(k * k * 14);
      manu(0, 40 * (1 - k * 0.85), { ...enf, esc: 2 * (1 - k * 0.85), pose: 'dano' }); ctx.restore();
      ret(0, 0, W, H, `rgba(255,255,255,${clamp((k - 0.75) * 4, 0, 1)})`);
    } },
    { dur: 2, som: 'portal', desenha: (k, T) => { fundoMundo(T * 40); ret(0, 224, W, 46, '#3b2a52'); ret(0, 224, W, 5, '#57c7a0'); portal(120, 60, 45 * (1 - k), T); manu(120 + k * 90, 70 + Math.min(1, k * 1.5) ** 2 * 154, { esc: 2, pose: k < 0.66 ? 'queda' : 'parada' }); ret(0, 0, W, H, `rgba(255,255,255,${clamp(1 - k * 4, 0, 1)})`); } },
    { fala: 'Onde é que eu estou? E cadê meu uniforme? Essas coisas voando são... ARRAIAS?!', desenha: (k, T) => { fundoMundo(T * 4); ret(0, 224, W, 46, '#3b2a52'); ret(0, 224, W, 5, '#57c7a0'); manu(210, 224, { esc: 2 }); arraia(390 + Math.sin(T) * 20, 70 + Math.sin(T * 2) * 8, 'azul', T, { esc: 2 }); arraia(90 + Math.cos(T) * 14, 110 + Math.sin(T * 1.7) * 9, 'rosa', T + 0.3); } },
    { quem: 'ARRAIA MENSAGEIRA', fala: 'A Rainha abriu o portal! Se quiser voltar, atravesse o vale e a floresta até a torre dela.', desenha: (k, T) => { fundoMundo(T * 4); ret(0, 224, W, 46, '#3b2a52'); ret(0, 224, W, 5, '#57c7a0'); manu(150, 224, { esc: 2 }); arraia(320, 130 + Math.sin(T * 2) * 8, 'roxa', T, { esc: 2 }); } },
    { fala: 'Então vamos lá. Tenho um paciente me esperando!', desenha: (k, T) => { fundoMundo(T * 4); ret(0, 224, W, 46, '#3b2a52'); ret(0, 224, W, 5, '#57c7a0'); manu(210, 224, { esc: 2 }); } },
  ], aoTerminar);
}

function cenaFinal(aoTerminar) {
  Som.tocar('final');
  const torre = (k, T) => { degrade(0, H, ['#2a1650', '#3d1f66', '#54297c', '#6b3590']); ret(0, 224, W, 46, '#4a3d66'); ret(0, 224, W, 4, '#8c7ab0'); };
  const enf = { roupa: 'enfermeira', esc: 2 };
  return new Cena([
    { quem: 'ARRAIA RAINHA', fala: 'Está bem, enfermeira... você venceu. O portal é seu.', desenha: (k, T) => { torre(k, T); manu(120, 224, { esc: 2 }); arraia(330, 190, 'rainha', T * 0.3, { esc: 3 }); } },
    { fala: 'Sem ressentimentos, Majestade. Descanse e beba bastante água. Quer dizer... continue na água!', desenha: (k, T) => { torre(k, T); manu(120, 224, { esc: 2 }); arraia(330, 190, 'rainha', T * 0.3, { esc: 3 }); } },
    { dur: 2.8, som: 'portal', desenha: (k, T) => { torre(k, T); portal(330, 160, 60 * Math.min(1, k * 2), T); manu(120 + k * 210, 224 - k * 30, { esc: 2 * (1 - Math.max(0, k - 0.7) * 2.5), pose: 'corre', q: Math.floor(T * 8) % 4 }); ret(0, 0, W, H, `rgba(255,255,255,${clamp((k - 0.8) * 5, 0, 1)})`); } },
    { fala: 'De volta! O relógio nem andou. Será que eu cochilei em pé?', desenha: (k, T) => { cenarioHospital(T); manu(230, 208, enf); ret(0, 0, W, H, `rgba(255,255,255,${clamp(1 - k, 0, 1)})`); } },
    { fala: '...Então de onde saiu essa coroa no meu bolso?', desenha: (k, T) => { cenarioHospital(T); manu(230, 208, enf); const y = 120 + Math.sin(T * 3) * 4; ret(264, y, 26, 8, '#f2c14e'); [264, 273, 284].forEach(x => ret(x, y - 8, 6, 8, '#f2c14e')); ret(274, y + 2, 5, 4, '#e8455a'); } },
  ], aoTerminar);
}

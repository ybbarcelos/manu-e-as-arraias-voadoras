'use strict';
// Controle das telas: título -> abertura -> fase -> floresta -> torre -> final.

const Jogo = {
  cena: null, nome: '', pausado: false, t: 0, ampolas: 0, fade: 0, opcao: 0,
  botaoTitulo(n) { return { x: 86 + n * 160, y: 231, w: 148, h: 22 }; },
  continuar() {
    const d = Progresso.dados;
    this.ampolas = d.ampolas; this.ir(d.parte);
  },
  ir(nome) {
    this.nome = nome; this.pausado = false; this.t = 0; this.fade = 0.5; this.opcao = 0;
    document.body.dataset.cena = nome; Toque.soltarTudo();
    const mortes = () => this.ir('derrota');
    if (nome === 'titulo') { this.cena = null; Som.tocar('floresta'); }
    else if (nome === 'abertura') this.cena = cenaAbertura(() => this.ir('fase'));
    else if (nome === 'fase') { this.voltarPara = 'fase'; const salvo = Progresso.dados && Progresso.dados.parte === 'fase' ? Progresso.dados : null;
      if (!salvo) Progresso.salvar('fase');
      this.cena = new Fase(() => { this.ampolas = this.cena.ampolas; this.ir('floresta'); }, mortes, salvo); }
    else if (nome === 'floresta') { Progresso.salvar('floresta', this.ampolas); this.cena = new Floresta(() => this.ir('rainha')); }
    else if (nome === 'rainha') { this.voltarPara = 'rainha'; Progresso.salvar('rainha', this.ampolas); this.cena = new Rainha(this.ampolas, () => this.ir('final'), mortes); }
    else if (nome === 'final') { Progresso.salvar('final'); this.cena = cenaFinal(() => this.ir('vitoria')); }
    else { this.cena = null; if (nome === 'vitoria') Progresso.apagar(); Som.tocar(nome === 'vitoria' ? 'final' : null); if (nome === 'derrota') Som.sfx('errado'); }
  },
  update(dt) {
    this.t += dt; this.fade = Math.max(0, this.fade - dt);
    if (Input.press('mudo')) Som.alternarMudo();
    const ok = this.t > 0.6 && (Input.confirma() || Input.mouse.clique);
    if (this.nome === 'titulo') this.updateTitulo(ok);
    else if (this.nome === 'derrota') { if (ok) this.ir(this.voltarPara); }
    else if (this.nome === 'vitoria') { if (ok && this.t > 1.5) this.ir('titulo'); }
    else {
      const podePausar = this.nome === 'fase' || this.nome === 'rainha' || this.nome === 'floresta';
      if (podePausar && Input.press('pausa')) this.pausado = !this.pausado;
      else if (!this.pausado) this.cena.update(dt);
      else if (Input.mouse.clique) this.pausado = false;
    }
    Som.atualizar();
  },
  updateTitulo(ok) {
    const novo = () => { Progresso.apagar(); this.ampolas = 0; this.ir('abertura'); };
    if (!Progresso.dados) { if (ok) novo(); return; }
    if (Input.press('esq') || Input.press('cima')) this.opcao = 0;
    if (Input.press('dir') || Input.press('baixo')) this.opcao = 1;
    const m = Input.mouse;
    let clicou = false;
    for (let n = 0; n < 2; n++) {
      if (!colide({ x: m.x, y: m.y, w: 1, h: 1 }, this.botaoTitulo(n))) continue;
      if (m.moveu || m.clique) this.opcao = n;
      if (m.clique) clicou = true;
    }
    if (this.t > 0.6 && (clicou || Input.confirma())) this.opcao ? novo() : this.continuar();
  },
  draw() {
    const T2 = this.t;
    if (this.nome === 'titulo') {
      fundoMundo(T2 * 30);
      arraia(70 + Math.sin(T2) * 12, 150 + Math.sin(T2 * 2) * 8, 'azul', T2, { esc: 2, vira: true });
      arraia(400 + Math.cos(T2) * 14, 130 + Math.sin(T2 * 1.6) * 10, 'rosa', T2 + 0.4, { esc: 2 });
      arraia(330 + Math.sin(T2 * 0.7) * 30, 200, 'roxa', T2 + 0.2);
      texto('MANU E AS', W / 2, 28, '#fff', 3, 'centro');
      texto('ARRAIAS VOADORAS', W / 2, 58, '#ffd86b', 4, 'centro');
      manu(W / 2, 224, { esc: 3, q: Math.floor(T2 * 2) % 2 });
      if (Progresso.dados) {
        ['CONTINUAR', 'NOVO JOGO'].forEach((s, n) => {
          const r = this.botaoTitulo(n), sel = n === this.opcao;
          caixa(r.x, r.y, r.w, r.h, sel ? '#ffd86b' : '#5a7a8a', sel ? '#3a3468' : '#171a36');
          texto(s, r.x + r.w / 2, r.y + 8, sel ? '#ffd86b' : '#fff', 1, 'centro');
        });
        const onde = { fase: 'FASE 1', floresta: 'A FLORESTA', rainha: 'A TORRE', final: 'O FINAL' }[Progresso.dados.parte];
        texto('JOGO SALVO: ' + onde, W / 2, 259, '#e8d8f8', 1, 'centro');
      } else {
        if (Math.floor(T2 * 2) % 2) texto(dica('APERTE ENTER', 'TOQUE NA TELA'), W / 2, 236, '#fff', 2, 'centro');
        texto(dica('M: LIGAR/DESLIGAR SOM', ''), W / 2, 258, '#e8d8f8', 1, 'centro');
      }
    } else if (this.nome === 'derrota') {
      degrade(0, H, ['#14081e', '#220c2c', '#30103a']);
      texto('A MANU CAIU...', W / 2, 60, '#ff9a9a', 3, 'centro');
      manu(W / 2, 192, { esc: 2.5, pose: 'dano' });
      texto('MAS ENFERMEIRA NÃO DESISTE!', W / 2, 200, '#fff', 1, 'centro');
      texto(dica('ENTER: TENTAR DE NOVO', 'TOQUE PARA TENTAR DE NOVO'), W / 2, 224, '#ffd86b', 1, 'centro');
    } else if (this.nome === 'vitoria') {
      fundoMundo(T2 * 30);
      texto('FIM!', W / 2, 30, '#ffd86b', 5, 'centro');
      texto('VOCÊ VENCEU A ARRAIA RAINHA', W / 2, 82, '#fff', 2, 'centro');
      manu(190, 232, { esc: 2.5, pose: Math.floor(T2 * 2) % 2 ? 'pulo' : 'parada' });
      manu(290, 232, { esc: 2.5, roupa: 'enfermeira', q: Math.floor(T2 * 2) % 2 });
      texto(dica('ENTER: VOLTAR AO INÍCIO', 'TOQUE PARA VOLTAR AO INÍCIO'), W / 2, 248, '#fff', 1, 'centro');
    } else {
      this.cena.draw();
      if (this.pausado) {
        ret(0, 0, W, H, 'rgba(8,6,20,0.7)');
        texto('PAUSA', W / 2, 100, '#ffd86b', 4, 'centro');
        texto(dica('ESC: CONTINUAR   M: SOM', 'TOQUE PARA CONTINUAR'), W / 2, 150, '#fff', 1, 'centro');
      }
    }
    if (this.fade > 0) ret(0, 0, W, H, `rgba(5,7,15,${this.fade * 2})`);
  },
};

// Ao trocar de aplicativo (ligação, mensagem), pausa o jogo e o som.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  if (['fase', 'floresta', 'rainha'].includes(Jogo.nome)) Jogo.pausado = true;
  Toque.soltarTudo();
  if (Som.ac) Som.ac.suspend();
});

// Passo fixo de 60 quadros por segundo, igual em qualquer monitor.
const PASSO = 1 / 60;
let ultimo = null, acumulado = 0;
function laco(agora) {
  if (ultimo !== null) acumulado += Math.min(0.25, (agora - ultimo) / 1000);
  ultimo = agora;
  let andou = false;
  while (acumulado >= PASSO) { Jogo.update(PASSO); Input.limpar(); acumulado -= PASSO; andou = true; }
  if (andou) Jogo.draw();
  requestAnimationFrame(laco);
}
// Atalho para testes: ?fase=floresta (ou abertura, fase, rainha, final) abre direto naquela parte.
const atalho = new URLSearchParams(location.search).get('fase');
const direto = ['abertura', 'fase', 'floresta', 'rainha', 'final'].includes(atalho);
if (direto) Progresso.gravar = false; else Progresso.carregar();
Jogo.ir(direto ? atalho : 'titulo');
Jogo.draw();
if (!window.MODO_TESTE) requestAnimationFrame(laco);

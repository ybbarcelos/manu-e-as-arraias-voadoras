'use strict';
// Progresso salvo no próprio navegador do jogador.
const Progresso = {
  chave: 'manu-arraias-progresso',
  dados: null,   // { parte, ponto, ampolas }
  gravar: true,  // desligado nos atalhos de teste, para não apagar o jogo salvo
  carregar() {
    try {
      const d = JSON.parse(localStorage.getItem(this.chave));
      if (d && ['fase', 'floresta', 'rainha', 'final'].includes(d.parte)) this.dados = d;
    } catch (e) { /* armazenamento bloqueado: segue sem salvar */ }
  },
  salvar(parte, ampolas = 0, ponto = 0) {
    this.dados = { parte, ampolas, ponto };
    if (!this.gravar) return;
    try { localStorage.setItem(this.chave, JSON.stringify(this.dados)); } catch (e) { /* idem */ }
  },
  apagar() {
    this.dados = null;
    if (!this.gravar) return;
    try { localStorage.removeItem(this.chave); } catch (e) { /* idem */ }
  },
};

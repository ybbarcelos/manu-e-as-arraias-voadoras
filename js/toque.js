'use strict';
// Controles na tela para celular e tablet.
const Toque = {
  ativo: false,
  ligar() {
    if (this.ativo) return;
    this.ativo = true;
    document.body.classList.add('toque');
  },
  soltarTudo() {
    Input.segurando = {};
    document.querySelectorAll('.botao.apertado').forEach(b => b.classList.remove('apertado'));
  },
};
// Texto de ajuda conforme o aparelho.
const dica = (teclado, toque) => Toque.ativo ? toque : teclado;

(() => {
  const apertar = a => { if (!Input.segurando[a]) Input.novos[a] = true; Input.segurando[a] = true; };
  const soltar = a => { Input.segurando[a] = false; };

  // Botões de ação: um dedo em cada um.
  document.querySelectorAll('.botao[data-acao]').forEach(b => {
    const a = b.dataset.acao;
    b.addEventListener('pointerdown', e => {
      e.preventDefault(); b.setPointerCapture(e.pointerId);
      b.classList.add('apertado'); apertar(a); Som.iniciar();
    });
    const fim = () => { b.classList.remove('apertado'); soltar(a); };
    b.addEventListener('pointerup', () => { fim(); Som.iniciar(); });
    b.addEventListener('pointercancel', fim);
  });

  // Direcional: dá para deslizar o dedo de um lado para o outro sem levantar.
  const direcional = document.getElementById('direcional');
  const [esq, dir] = direcional.children;
  let dedo = null;
  const mover = e => {
    const r = direcional.getBoundingClientRect(), paraDireita = e.clientX > r.left + r.width / 2;
    soltar(paraDireita ? 'esq' : 'dir'); apertar(paraDireita ? 'dir' : 'esq');
    esq.classList.toggle('apertado', !paraDireita); dir.classList.toggle('apertado', paraDireita);
  };
  const parar = e => {
    if (e.pointerId !== dedo) return;
    dedo = null; soltar('esq'); soltar('dir');
    esq.classList.remove('apertado'); dir.classList.remove('apertado');
  };
  direcional.addEventListener('pointerdown', e => {
    e.preventDefault(); dedo = e.pointerId; direcional.setPointerCapture(dedo); mover(e); Som.iniciar();
  });
  direcional.addEventListener('pointermove', e => { if (e.pointerId === dedo) mover(e); });
  direcional.addEventListener('pointerup', e => { parar(e); Som.iniciar(); });
  direcional.addEventListener('pointercancel', parar);

  addEventListener('contextmenu', e => { if (Toque.ativo) e.preventDefault(); });
  addEventListener('touchstart', () => Toque.ligar(), { passive: true });
  if (matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('toque')) Toque.ligar();
})();

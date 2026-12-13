'use strict';
// ====================================================================
//  PERGUNTAS DO QUIZ (provisórias). Para trocar, edite apenas este arquivo.
//  "certa" é o número da opção correta, contando a partir de 0.
// ====================================================================
const PERGUNTAS = [
  { pergunta: 'A arraia é que tipo de animal?', opcoes: ['Mamífero', 'Peixe cartilaginoso', 'Anfíbio', 'Molusco'], certa: 1 },
  { pergunta: 'Qual destes animais é parente próximo das arraias?', opcoes: ['Golfinho', 'Polvo', 'Tubarão', 'Tartaruga'], certa: 2 },
  { pergunta: 'Em um adulto em repouso, qual é a faixa normal de batimentos por minuto?', opcoes: ['20 a 40', '60 a 100', '120 a 160', '180 a 200'], certa: 1 },
  { pergunta: 'Qual é o maior órgão do corpo humano?', opcoes: ['Fígado', 'Pulmão', 'Intestino', 'Pele'], certa: 3 },
  { pergunta: 'Qual é o telefone do SAMU?', opcoes: ['190', '192', '193', '199'], certa: 1 },
  { pergunta: 'Do que a arraia-manta se alimenta principalmente?', opcoes: ['Plâncton', 'Algas', 'Focas', 'Caranguejos grandes'], certa: 0 },
  { pergunta: 'Qual tipo sanguíneo é o doador universal de hemácias?', opcoes: ['A positivo', 'AB positivo', 'O negativo', 'B negativo'], certa: 2 },
  { pergunta: 'Onde fica o ferrão das arraias que o possuem?', opcoes: ['Na boca', 'Na cauda', 'Nas asas', 'Na barriga'], certa: 1 },
  { pergunta: 'Qual instrumento é usado para ouvir o coração e os pulmões?', opcoes: ['Termômetro', 'Otoscópio', 'Oxímetro', 'Estetoscópio'], certa: 3 },
  { pergunta: 'Antes e depois de atender um paciente, o que é indispensável?', opcoes: ['Higienizar as mãos', 'Tomar café', 'Abrir a janela', 'Trocar de sapato'], certa: 0 },
];
const ACERTOS_MINIMOS = 7;

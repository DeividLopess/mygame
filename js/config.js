// ================== Personalize aqui ==================
const CONFIG = {
  nome: 'Izadora',  // nome dela
  checkpointACada: 10, // salva um checkpoint a cada X novelos
  licaoAos: 10,     // quantos novelos para aparecer a lição de casa
  academiaAos: 20,  // quantos novelos para ir para a academia
  dirigirAos: 30,   // quantos novelos para o minigame do carrinho
  livrosAos: 40,    // quantos novelos para a biblioteca
  projetoAos: 50,   // quantos novelos para voltar pra casa e fazer o crochê (final)
  namorado: 'Deivid',
  // declaração do final (cada linha vira uma linha no cartão)
  declaracao:
    'Izadora, de todos os caminhos que eu poderia seguir,\n' +
    'o meu sempre termina em você.\n' +
    'Você é minha calma nos dias difíceis e minha alegria nos dias bons.\n' +
    'Eu te escolho hoje, amanhã e em todos os dias que vierem.\n' +
    'Feliz aniversário, meu amor.',
  // perguntas da lição (arena): a PRIMEIRA opção é a certa (a ordem é embaralhada no jogo)
  // respostas curtas cabem melhor em cima dos botões
  licao: [
    { q: 'Qual remédio é usado para baixar a febre?', a: ['Paracetamol', 'Amoxicilina', 'Omeprazol'] },
    { q: 'A amoxicilina é um...', a: ['Antibiótico', 'Antialérgico', 'Antiácido'] },
    { q: 'Qual órgão regula os medicamentos no Brasil?', a: ['ANVISA', 'IBAMA', 'INMETRO'] },
    { q: 'Na caixa do genérico aparece a letra...', a: ['G', 'R', 'M'] },
    { q: 'O omeprazol age principalmente no...', a: ['Estômago', 'Coração', 'Pulmão'] },
    { q: 'Quem é a farmacêutica mais linda do mundo?', a: ['Izadora', 'Izadora', 'Izadora'] },
  ],
};


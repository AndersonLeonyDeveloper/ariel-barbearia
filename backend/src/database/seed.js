const db = require('./inMemoryDatabase');
const usuarioRepository = require('../repositories/usuarioRepository');
const servicoRepository = require('../repositories/servicoRepository');
const fotoRepository = require('../repositories/fotoRepository');
const agendamentoService = require('../services/agendamentoService');
const senha = require('../utils/senha');
const { hoje, adicionarDias } = require('../utils/dataHora');
const { criarLogger } = require('../utils/logger');

const logger = criarLogger('Database:Seed');

// Valores fictícios, só para testes. Ajuste com a tabela real do Ariel.
const SERVICOS = [
  { nome: 'Corte social', categoria: 'corte', valor: 35, descricao: 'Corte clássico na tesoura e máquina.' },
  { nome: 'Corte degradê', categoria: 'corte', valor: 40, descricao: 'Degradê com acabamento na navalha.' },
  { nome: 'Corte infantil', categoria: 'corte', valor: 30, descricao: 'Corte para crianças até 12 anos.' },
  { nome: 'Barba tradicional', categoria: 'barba', valor: 25, descricao: 'Barba feita na navalha.' },
  { nome: 'Barba com toalha quente', categoria: 'barba', valor: 30, descricao: 'Barba com toalha quente e hidratação.' },
  { nome: 'Sobrancelha', categoria: 'extra', valor: 10, descricao: 'Design de sobrancelha na navalha.' },
  { nome: 'Pigmentação', categoria: 'extra', valor: 20, descricao: 'Pigmentação de barba ou cabelo.' },
  { nome: 'Hidratação capilar', categoria: 'extra', valor: 15, descricao: 'Hidratação para cabelo e couro cabeludo.' },
];

const FOTOS = [
  { categoria: 'espaco', url: 'https://example.com/fotos/espaco-recepcao.jpg', descricao: 'Recepção da barbearia' },
  { categoria: 'espaco', url: 'https://example.com/fotos/espaco-cadeiras.jpg', descricao: 'Cadeiras de atendimento' },
  { categoria: 'espaco', url: 'https://example.com/fotos/espaco-fachada.jpg', descricao: 'Fachada' },
  { categoria: 'cortes', url: 'https://example.com/fotos/corte-degrade.jpg', descricao: 'Degradê navalhado' },
  { categoria: 'cortes', url: 'https://example.com/fotos/corte-social.jpg', descricao: 'Corte social' },
  { categoria: 'cortes', url: 'https://example.com/fotos/barba-desenhada.jpg', descricao: 'Barba desenhada' },
];

let populado = false;

/** Carrega os dados de teste. Roda uma vez por processo. */
function popularBanco() {
  if (populado) return;
  populado = true;

  logger.info('Carregando dados de teste no banco em memória...');

  usuarioRepository.criar({
    nome: 'Ariel Barbeiro',
    usuario: 'ariel',
    senhaHash: senha.gerarHash('ariel123'),
    perfil: 'admin',
  });

  SERVICOS.forEach((servico) => servicoRepository.criar(servico));
  FOTOS.forEach((foto) => fotoRepository.criar(foto));

  // Pedidos com datas sempre no futuro, a partir do dia em que a API sobe.
  const amanha = adicionarDias(hoje(), 1);
  const depoisDeAmanha = adicionarDias(hoje(), 2);
  const emTresDias = adicionarDias(hoje(), 3);

  agendamentoService.criar({
    nome: 'João Silva', telefone: '(85) 98888-7777', servicoIds: [2, 4], data: amanha, horario: '10:00',
  });
  const segundo = agendamentoService.criar({
    nome: 'Pedro Santos', telefone: '(85) 97777-6666', servicoIds: [1], data: depoisDeAmanha, horario: '15:30',
  });
  const terceiro = agendamentoService.criar({
    nome: 'João Silva', telefone: '85988887777', servicoIds: [6], data: emTresDias, horario: '09:00',
  });
  agendamentoService.atualizarStatus(segundo.id, { status: 'confirmado' });
  agendamentoService.atualizarStatus(terceiro.id, { status: 'cancelado' });

  logger.info('Dados de teste carregados', db.estatisticas());
}

module.exports = { popularBanco };

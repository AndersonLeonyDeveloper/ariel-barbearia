const { criarLogger } = require('../utils/logger');
const { formatarMoeda } = require('../utils/formatadores');
const { ehDataValida, ehHorarioValido } = require('../utils/dataHora');
const Cliente = require('./Cliente');

const logger = criarLogger('Model:Agendamento');

const STATUS = ['pendente', 'confirmado', 'cancelado'];

// Mudanças de status permitidas. "cancelado" é final.
const TRANSICOES = {
  pendente: ['confirmado', 'cancelado'],
  confirmado: ['cancelado'],
  cancelado: [],
};

class Agendamento {
  static STATUS = STATUS;
  static TRANSICOES = TRANSICOES;

  static ehStatusValido(status) {
    return STATUS.includes(status);
  }

  static podeMudarStatus(atual, novo) {
    return TRANSICOES[atual]?.includes(novo) ?? false;
  }

  /**
   * Valida o formato do pedido (regras 5-8, 10, 11 e 13).
   * Regras que dependem do banco ou do relógio (serviço existe, data no passado)
   * ficam no Service.
   */
  static validar(dados) {
    const corpo = dados && typeof dados === 'object' && !Array.isArray(dados) ? dados : {};
    const validacaoCliente = Cliente.validar(corpo);
    const erros = [...validacaoCliente.erros];

    const { servicoIds } = corpo;
    if (!Array.isArray(servicoIds) || servicoIds.length === 0) {
      erros.push({ campo: 'servicoIds', mensagem: 'Escolha pelo menos um serviço.' });
    } else if (!servicoIds.every((id) => Number.isInteger(id) && id > 0)) {
      erros.push({ campo: 'servicoIds', mensagem: 'Os IDs dos serviços devem ser números inteiros positivos.' });
    } else if (new Set(servicoIds).size !== servicoIds.length) {
      erros.push({ campo: 'servicoIds', mensagem: 'O mesmo serviço não pode ser escolhido mais de uma vez.' });
    }

    if (corpo.data === undefined || corpo.data === null || corpo.data === '') {
      erros.push({ campo: 'data', mensagem: 'A data é obrigatória.' });
    } else if (!ehDataValida(corpo.data)) {
      erros.push({ campo: 'data', mensagem: 'Data inválida. Use o formato AAAA-MM-DD, ex.: 2026-12-20.' });
    }

    if (corpo.horario === undefined || corpo.horario === null || corpo.horario === '') {
      erros.push({ campo: 'horario', mensagem: 'O horário é obrigatório.' });
    } else if (!ehHorarioValido(corpo.horario)) {
      erros.push({ campo: 'horario', mensagem: 'Horário inválido. Use o formato HH:mm, ex.: 10:00.' });
    }

    if (erros.length) logger.debug('Validação de agendamento falhou', { erros });

    return {
      valido: erros.length === 0,
      erros,
      valores: erros.length
        ? null
        : {
            cliente: validacaoCliente.valores,
            servicoIds,
            data: corpo.data,
            horario: corpo.horario,
          },
    };
  }

  static paraResposta(agendamento, cliente) {
    return {
      id: agendamento.id,
      cliente: cliente ? Cliente.paraResposta(cliente) : { id: agendamento.clienteId },
      servicos: agendamento.servicos.map((servico) => ({
        ...servico,
        valorFormatado: formatarMoeda(servico.valor),
      })),
      valorTotal: agendamento.valorTotal,
      valorTotalFormatado: formatarMoeda(agendamento.valorTotal),
      data: agendamento.data,
      horario: agendamento.horario,
      status: agendamento.status,
      whatsapp: agendamento.whatsapp,
      criadoEm: agendamento.criadoEm,
      atualizadoEm: agendamento.atualizadoEm,
    };
  }
}

module.exports = Agendamento;

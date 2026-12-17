const config = require('../config');
const { formatarMoeda } = require('../utils/formatadores');
const { formatarDataBR, diaDaSemana } = require('../utils/dataHora');
const { criarLogger } = require('../utils/logger');

const logger = criarLogger('Service:WhatsApp');

/** Regra 19: mensagem pronta com o resumo do pedido. */
function montarMensagem({ nome, servicos, valorTotal, data, horario }) {
  return [
    `Olá, ${config.whatsapp.nomeBarbeiro}! Quero agendar um horário pelo site.`,
    `Nome: ${nome}`,
    `Serviços: ${servicos.map((servico) => servico.nome).join(' + ')}`,
    `Total: ${formatarMoeda(valorTotal)}`,
    `Dia: ${formatarDataBR(data)} (${diaDaSemana(data)})`,
    `Horário de preferência: ${horario}`,
  ].join('\n');
}

/** Regra 18: link que abre a conversa com o WhatsApp da barbearia. */
function gerarLink(mensagem) {
  return `https://wa.me/${config.whatsapp.numero}?text=${encodeURIComponent(mensagem)}`;
}

function gerarPedido(dadosDoPedido) {
  const mensagem = montarMensagem(dadosDoPedido);
  const url = gerarLink(mensagem);
  logger.info('Mensagem de WhatsApp gerada', { numero: config.whatsapp.numero, tamanho: mensagem.length });
  return { numero: config.whatsapp.numero, mensagem, url };
}

module.exports = { montarMensagem, gerarLink, gerarPedido };

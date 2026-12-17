const { criarLogger } = require('../utils/logger');
const { formatarTelefone } = require('../utils/formatadores');

const logger = criarLogger('Model:Cliente');

// DDDs válidos no Brasil.
const DDDS_VALIDOS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43, 44,
  45, 46, 47, 48, 49, 51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77, 79, 81,
  82, 83, 84, 85, 86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99,
]);

/**
 * Regra 7: celular brasileiro = DDD válido + 9 dígitos começando com 9.
 * Aceita máscara: "(85) 98888-7777", "85 98888-7777", "+55 85 98888-7777".
 * Retorna só os 11 dígitos ou null se for inválido.
 */
function normalizarTelefone(telefone) {
  if (typeof telefone !== 'string' || !/^[\d\s()+-]+$/.test(telefone.trim())) return null;
  let digitos = telefone.replace(/\D/g, '');
  if (digitos.length === 13 && digitos.startsWith('55')) digitos = digitos.slice(2);
  if (digitos.length !== 11) return null;
  if (!DDDS_VALIDOS.has(Number(digitos.slice(0, 2)))) return null;
  if (digitos[2] !== '9') return null;
  return digitos;
}

class Cliente {
  /** Regras 5, 6, 7 e 8: só nome e telefone, ambos obrigatórios. */
  static validar(dados) {
    const erros = [];
    const corpo = dados && typeof dados === 'object' && !Array.isArray(dados) ? dados : {};

    if (typeof corpo.nome !== 'string' || !corpo.nome.trim()) {
      erros.push({ campo: 'nome', mensagem: 'O nome é obrigatório e não pode conter só espaços.' });
    } else if (corpo.nome.trim().length > 100) {
      erros.push({ campo: 'nome', mensagem: 'O nome deve ter no máximo 100 caracteres.' });
    }

    let telefone = null;
    if (corpo.telefone === undefined || corpo.telefone === null || corpo.telefone === '') {
      erros.push({ campo: 'telefone', mensagem: 'O telefone é obrigatório.' });
    } else {
      telefone = normalizarTelefone(corpo.telefone);
      if (!telefone) {
        erros.push({
          campo: 'telefone',
          mensagem: 'Telefone inválido. Informe um celular com DDD, ex.: (85) 98888-7777.',
        });
      }
    }

    if (erros.length) logger.debug('Validação de cliente falhou', { erros });

    return {
      valido: erros.length === 0,
      erros,
      valores: erros.length ? null : { nome: corpo.nome.trim().replace(/\s+/g, ' '), telefone },
    };
  }

  static paraResposta(cliente) {
    return {
      id: cliente.id,
      nome: cliente.nome,
      telefone: cliente.telefone,
      telefoneFormatado: formatarTelefone(cliente.telefone),
      criadoEm: cliente.criadoEm,
      atualizadoEm: cliente.atualizadoEm,
    };
  }
}

module.exports = Cliente;
module.exports.normalizarTelefone = normalizarTelefone;

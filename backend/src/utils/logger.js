const fs = require('node:fs');
const path = require('node:path');
const config = require('../config');
const contexto = require('./requestContext');

const NIVEIS = { debug: 10, info: 20, warn: 30, error: 40 };
const nivelMinimo = NIVEIS[config.log.nivel] ?? NIVEIS.info;

// Campos que nunca devem aparecer em log.
const CAMPOS_SENSIVEIS = ['senha', 'senhahash', 'password', 'token', 'authorization'];

let arquivo = null;
if (config.log.salvarEmArquivo) {
  const diretorio = path.resolve(__dirname, '..', '..', config.log.diretorio);
  fs.mkdirSync(diretorio, { recursive: true });
  arquivo = fs.createWriteStream(path.join(diretorio, 'app.log'), { flags: 'a' });
}

function sanitizar(valor, profundidade = 0) {
  if (valor instanceof Error) {
    return { nome: valor.name, mensagem: valor.message, status: valor.status, stack: valor.stack };
  }
  if (Array.isArray(valor)) return valor.map((item) => sanitizar(item, profundidade + 1));
  if (valor && typeof valor === 'object') {
    if (profundidade > 5) return '[objeto]';
    const resultado = {};
    for (const [chave, conteudo] of Object.entries(valor)) {
      resultado[chave] = CAMPOS_SENSIVEIS.includes(chave.toLowerCase())
        ? '***'
        : sanitizar(conteudo, profundidade + 1);
    }
    return resultado;
  }
  return valor;
}

function registrar(nivel, camada, mensagem, dados) {
  if (NIVEIS[nivel] < nivelMinimo) return;

  const { requestId } = contexto.obter();
  const entrada = {
    timestamp: new Date().toISOString(),
    nivel: nivel.toUpperCase(),
    camada,
    requestId: requestId || null,
    mensagem,
  };
  if (dados !== undefined) entrada.dados = sanitizar(dados);

  // Console: linha legível. Arquivo: JSON por linha (fácil de filtrar com jq/grep).
  const linha = [
    entrada.timestamp,
    entrada.nivel.padEnd(5),
    `[${camada}]`,
    requestId ? `[${requestId}]` : null,
    mensagem,
    dados !== undefined ? JSON.stringify(entrada.dados) : null,
  ]
    .filter(Boolean)
    .join(' ');

  if (nivel === 'error') console.error(linha);
  else if (nivel === 'warn') console.warn(linha);
  else console.log(linha);

  if (arquivo) arquivo.write(`${JSON.stringify(entrada)}\n`);
}

/**
 * Cria um logger identificado pela camada da aplicação.
 * Ex.: criarLogger('Service:Agendamento')
 */
function criarLogger(camada) {
  return {
    debug: (mensagem, dados) => registrar('debug', camada, mensagem, dados),
    info: (mensagem, dados) => registrar('info', camada, mensagem, dados),
    warn: (mensagem, dados) => registrar('warn', camada, mensagem, dados),
    error: (mensagem, dados) => registrar('error', camada, mensagem, dados),
  };
}

module.exports = { criarLogger };

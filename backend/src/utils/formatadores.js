/** 1234.5 -> "R$ 1.234,50" (espaço comum, sem caracteres especiais). */
function formatarMoeda(valor) {
  const [inteiro, centavos] = Number(valor).toFixed(2).split('.');
  const milhar = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `R$ ${milhar},${centavos}`;
}

/** "85988887777" -> "(85) 98888-7777" */
function formatarTelefone(telefone) {
  return `(${telefone.slice(0, 2)}) ${telefone.slice(2, 7)}-${telefone.slice(7)}`;
}

/** Soma valores em centavos para evitar erros de ponto flutuante. */
function somarValores(valores) {
  const centavos = valores.reduce((total, valor) => total + Math.round(valor * 100), 0);
  return centavos / 100;
}

module.exports = { formatarMoeda, formatarTelefone, somarValores };

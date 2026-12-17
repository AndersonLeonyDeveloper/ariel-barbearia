/** 1234.5 -> "R$ 1.234,50" */
export function formatarMoeda(valor: number) {
  const [inteiro, centavos] = valor.toFixed(2).split('.');
  return `R$ ${inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${centavos}`;
}

/** Soma em centavos para não errar com ponto flutuante. */
export function somar(valores: number[]) {
  return valores.reduce((total, valor) => total + Math.round(valor * 100), 0) / 100;
}

/** Aplica a máscara (85) 98888-7777 enquanto a pessoa digita. */
export function mascararTelefone(texto: string) {
  const digitos = texto.replace(/\D/g, '').slice(0, 11);
  if (digitos.length === 0) return '';
  if (digitos.length <= 2) return `(${digitos}`;
  if (digitos.length <= 7) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

/** Link para o Ariel conversar com o cliente (admin). */
export function linkWhatsAppCliente(telefone: string) {
  return `https://wa.me/55${telefone.replace(/\D/g, '')}`;
}

import { z } from 'zod';
import { ehDataValida, estaNoPassado } from './datas';

// As mesmas regras da API, para o usuário ver o erro antes de enviar.

const DDDS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43, 44, 45, 46,
  47, 48, 49, 51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77, 79, 81, 82, 83, 84, 85,
  86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99,
]);

export function telefoneValido(texto: string) {
  const digitos = texto.replace(/\D/g, '');
  return digitos.length === 11 && DDDS.has(Number(digitos.slice(0, 2))) && digitos[2] === '9';
}

export const dadosClienteSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, 'Informe seu nome.')
    .max(100, 'Use no máximo 100 caracteres.'),
  telefone: z
    .string()
    .min(1, 'Informe seu celular com DDD.')
    .refine(telefoneValido, 'Confira o número: celular com DDD, por exemplo (85) 98888-7777.'),
});
export type DadosCliente = z.infer<typeof dadosClienteSchema>;

export const escolhaServicosSchema = z
  .array(z.number().int().positive())
  .min(1, 'Escolha pelo menos um serviço.');

export const diaHorarioSchema = z
  .object({
    data: z.string().min(1, 'Escolha o dia.').refine(ehDataValida, 'Escolha um dia válido.'),
    horario: z
      .string()
      .min(1, 'Escolha o horário.')
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use o formato HH:mm.'),
  })
  .refine((valor) => !ehDataValida(valor.data) || !/^\d{2}:\d{2}$/.test(valor.horario) || !estaNoPassado(valor.data, valor.horario), {
    message: 'Esse horário já passou. Escolha outro.',
    path: ['horario'],
  });

export const loginSchema = z.object({
  usuario: z.string().trim().min(1, 'Informe o usuário.'),
  senha: z.string().min(1, 'Informe a senha.'),
});
export type DadosLogin = z.infer<typeof loginSchema>;

export const servicoSchema = z.object({
  nome: z.string().trim().min(1, 'Informe o nome do serviço.').max(80, 'Use no máximo 80 caracteres.'),
  categoria: z.enum(['corte', 'barba', 'extra'], { message: 'Escolha a categoria.' }),
  valor: z
    .string()
    .trim()
    .min(1, 'Informe o valor.')
    .refine((texto) => /^\d+([.,]\d{1,2})?$/.test(texto), 'Use um valor como 35 ou 35,90.')
    .refine((texto) => Number(texto.replace(',', '.')) > 0, 'O valor precisa ser maior que zero.'),
  descricao: z.string().trim().max(255, 'Use no máximo 255 caracteres.'),
});
export type FormServico = z.infer<typeof servicoSchema>;

export const fotoSchema = z.object({
  categoria: z.enum(['espaco', 'cortes'], { message: 'Escolha a galeria.' }),
  url: z
    .string()
    .trim()
    .min(1, 'Informe o endereço da foto.')
    .max(500, 'Use no máximo 500 caracteres.')
    .refine((texto) => /^https?:\/\/\S+$/i.test(texto), 'O endereço precisa começar com http:// ou https://.'),
  descricao: z.string().trim().max(255, 'Use no máximo 255 caracteres.'),
});
export type FormFoto = z.infer<typeof fotoSchema>;

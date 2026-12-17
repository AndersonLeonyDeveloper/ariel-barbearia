# Ariel Barbeiro

Aplicação web da barbearia **Ariel Barbeiro**: o cliente vê os serviços e valores, olha as fotos do espaço e dos cortes, e manda o pedido de horário direto para o WhatsApp da barbearia. O barbeiro confirma o horário pelo WhatsApp e registra no painel.

Projeto feito para praticar **testes de API** e rodar esses testes em uma **pipeline**.

## Projetos

| Pasta | O que é | Tecnologias | Porta |
|---|---|---|---|
| [`barbearia-api/`](barbearia-api/) | API REST | Node.js, Express, JWT, banco em memória, Swagger | 3000 |
| [`barbearia-web/`](barbearia-web/) | Site e painel do barbeiro | React, TypeScript, Vite, Tailwind CSS v4, TanStack Query, React Hook Form + Zod | 5173 |

Cada pasta tem o próprio README com instalação, endpoints/páginas, dados de teste e notas.

## Como rodar tudo

Pré-requisito: Node.js 20.19 ou mais novo. Nada precisa ser instalado como administrador.

```bash
# Terminal 1: API
cd barbearia-api
npm install
npm start            # http://localhost:3000  (Swagger em /api-docs)

# Terminal 2: front-end
cd barbearia-web
npm install
npm run dev          # http://localhost:5173
```

Painel do barbeiro: http://localhost:5173/admin (usuário `ariel`, senha `ariel123`).

## Objetivo

Criar um site para a barbearia que:
- mostre os serviços e os preços;
- deixe o cliente escolher serviço, dia e horário de preferência e se identificar só com nome e telefone;
- envie para o WhatsApp da barbearia uma mensagem de agendamento com tudo o que o cliente escolheu;
- divulgue o trabalho com fotos do espaço e dos cortes.

## Conceito

Uma vitrine digital com um pedido de agendamento simples. O cliente escolhe os serviços, o dia e o horário de preferência, informa nome e telefone (sem conta nem senha) e clica no botão do WhatsApp. O site abre a conversa com a mensagem pronta. **O site não controla a agenda:** o Ariel confirma ou ajusta o horário direto com o cliente pelo WhatsApp.

## Regras

**Serviços e valores**
1. O site deve listar os serviços em três categorias: Corte de cabelo, Barba e Serviços extras.
2. Cada serviço deve ter nome e valor.
3. O valor deve ser positivo e aparecer em reais (R$).
4. Qualquer pessoa vê os serviços e valores, mesmo sem se identificar.

**Identificação do cliente**
5. O cliente informa só nome e telefone, e os dois são obrigatórios.
6. Não há e-mail, senha nem login.
7. O telefone deve ter formato válido de celular brasileiro (DDD + número).
8. O nome não pode estar vazio nem conter só espaços.
9. Se o mesmo telefone for informado de novo, o sistema reaproveita o cliente que já existe.

**Pedido de agendamento**
10. O cliente deve escolher pelo menos um serviço.
11. O cliente pode escolher mais de um serviço.
12. O sistema calcula o valor total somando os serviços escolhidos.
13. O cliente deve escolher dia e horário de preferência, e os dois são obrigatórios.
14. Não dá para escolher um dia ou horário que já passou.
15. O site não bloqueia horários: vários clientes podem pedir o mesmo dia e horário.
16. Cada pedido fica registrado com status "pendente". A confirmação é feita pelo Ariel no WhatsApp.

**Envio pelo WhatsApp**
17. O botão do WhatsApp só fica disponível quando todos os dados do pedido são válidos.
18. O clique abre uma conversa com o número do WhatsApp da barbearia.
19. A mensagem já vem pronta com o resumo do pedido.

**Galeria de fotos**
20. O site deve ter duas galerias: fotos do espaço e fotos dos cortes.
21. Qualquer visitante vê as fotos.
22. Só o barbeiro (administrador) pode adicionar ou remover fotos e serviços.

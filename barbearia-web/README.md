# Ariel Barbeiro: site e painel

## Descrição

Front-end da barbearia **Ariel Barbeiro**. Ele consome a API Express do projeto `barbearia-api` e tem duas partes:

- **Site** (para os clientes): tabela de preços, galeria de fotos (cortes e espaço) e o pedido de horário em 4 etapas. O pedido termina com o botão que abre o WhatsApp da barbearia com a mensagem pronta.
- **Painel** (para o Ariel, em `/admin`): login, pedidos de horário (confirmar ou cancelar), serviços e valores (criar, editar, remover), fotos (adicionar, remover) e clientes.

### Tecnologias

| Para quê | O quê |
|---|---|
| Framework | React 19 + TypeScript |
| Build e servidor de desenvolvimento | Vite |
| Estilo | Tailwind CSS v4 (configuração no próprio CSS, em `src/index.css`) |
| Componentes | Estilo shadcn/ui (código dos componentes dentro do projeto, em `src/components/ui`) com `class-variance-authority`, `clsx` e `tailwind-merge` |
| Rotas | React Router |
| Dados da API | TanStack Query |
| Formulários e validação | React Hook Form + Zod (as mesmas regras da API) |

### Estrutura

```
src/
├── main.tsx                 # Ponto de entrada (QueryClient, Router, Auth)
├── App.tsx                  # Rotas do site e do painel
├── index.css                # Tailwind + cores, fontes e modo escuro
├── lib/
│   ├── api.ts               # Cliente HTTP da API (token, erros padronizados)
│   ├── consultas.ts         # Hooks do TanStack Query
│   ├── auth.tsx             # Login do painel (token JWT salvo no navegador)
│   ├── validacoes.ts        # Schemas Zod
│   ├── datas.ts             # Datas no fuso de Fortaleza
│   ├── formatadores.ts      # Moeda, máscara de telefone, link do WhatsApp
│   └── types.ts             # Tipos das respostas da API
├── components/
│   ├── ui/                  # Button, Input, Select, Field, Badge, Alert...
│   ├── layout/              # Layout do site, do painel e rota protegida
│   ├── QuadroDePrecos.tsx   # Tabela de preços (destaque da página inicial)
│   ├── Galeria.tsx
│   └── ...
└── pages/
    ├── site/                # Início, Pedir horário, Página não encontrada
    └── admin/               # Login, Pedidos, Serviços, Fotos, Clientes
```

## Como instalar

Pré-requisitos:
- **Node.js 20.19 ou mais novo** (exigência do Vite 7). Se não tiver permissão de administrador, use a versão zip/binário do Node.
- A **API rodando** (projeto `barbearia-api`, em `http://localhost:3000`).

```bash
cd barbearia-web
npm install        # instala tudo dentro da pasta, sem -g
npm run dev        # abre em http://localhost:5173
```

Outros comandos:

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com recarga automática |
| `npm run build` | Checa os tipos (TypeScript) e gera a versão final em `dist/` |
| `npm run preview` | Serve a versão de `dist/` em http://localhost:4173 |
| `npm run typecheck` | Só checa os tipos |

### Como o front fala com a API

O navegador chama sempre `/api/...` e o Vite repassa para a API (`http://localhost:3000`), sem o `/api`. Assim não tem problema de CORS e o endereço da API fica num só lugar.

| Variável | Padrão | Para que serve |
|---|---|---|
| `API_URL` | `http://localhost:3000` | Para onde o Vite repassa o `/api` (em `dev` e `preview`) |
| `VITE_API_URL` | `/api` | Endereço base que o navegador usa. Troque se a API estiver em outro domínio. |

Exemplo com a API em outra porta: `API_URL=http://localhost:4000 npm run dev`

## Páginas

| Rota | Acesso | O que tem |
|---|---|---|
| `/` | público | Tabela de preços, fotos e como pedir horário |
| `/agendar` | público | Pedido em 4 etapas: serviços → dia e horário → nome e celular → revisão |
| `/agendar?servico=2` | público | Abre o pedido com o serviço 2 já marcado (os itens da tabela de preços usam isso) |
| `/admin/login` | público | Login do Ariel |
| `/admin` | login | Pedidos de horário com filtro por status; confirmar e cancelar |
| `/admin/servicos` | login | Criar, editar e remover serviços |
| `/admin/fotos` | login | Adicionar (por link) e remover fotos |
| `/admin/clientes` | login | Lista de clientes com link para o WhatsApp de cada um |

Login de teste: usuário `ariel`, senha `ariel123` (vem dos dados de teste da API).

## Regras que o front já valida (iguais às da API)

- Pelo menos um serviço no pedido.
- Dia e horário obrigatórios, e não podem ter passado (fuso de Fortaleza). Os horários que já passaram hoje aparecem desativados.
- Nome obrigatório, sem ser só espaços.
- Celular com DDD válido e começando com 9. A máscara `(85) 98888-7777` é aplicada enquanto a pessoa digita.
- Serviço: nome, categoria e valor maior que zero com até 2 casas (aceita `35` ou `35,90`).
- Foto: link começando com `http://` ou `https://`.

Se a API recusar algo mesmo assim, a mensagem dela aparece na tela. No pedido de horário, cada erro vem com um botão **Corrigir** que leva à etapa certa.

## Para quando você for escrever os testes

Não há testes no projeto. Os elementos principais já têm `data-testid`, para facilitar seletores estáveis. Alguns exemplos:

| Onde | `data-testid` |
|---|---|
| Tabela de preços | `quadro-precos`, `preco-servico-{id}` |
| Galeria | `galeria`, `aba-fotos-cortes`, `aba-fotos-espaco`, `foto-{id}` |
| Pedido: etapa 1 | `opcao-servico-{id}`, `checkbox-servico-{id}`, `total-parcial` |
| Pedido: etapa 2 | `dia-AAAA-MM-DD`, `horario-10h30`, `input-outro-dia`, `input-outro-horario` |
| Pedido: etapa 3 | `input-nome`, `input-telefone`, `erro-nome`, `erro-telefone` |
| Pedido: navegação | `botao-continuar`, `botao-voltar`, `botao-enviar-pedido`, `erro-etapa`, `erro-envio` |
| Pedido enviado | `pedido-registrado`, `link-abrir-whatsapp`, `mensagem-whatsapp`, `botao-novo-pedido` |
| Login | `input-usuario`, `input-senha`, `botao-entrar`, `erro-login` |
| Painel: pedidos | `filtro-pendente`, `filtro-todos`, `pedido-{id}`, `status-pedido-{id}`, `botao-confirmar-{id}`, `botao-cancelar-{id}`, `confirmar-cancelamento-{id}` |
| Painel: serviços | `botao-novo-servico`, `form-servico`, `input-servico-nome`, `input-servico-valor`, `botao-salvar-servico`, `editar-servico-{id}`, `remover-servico-{id}`, `aviso-servicos` |
| Painel: fotos | `form-foto`, `input-foto-url`, `botao-adicionar-foto`, `remover-foto-{id}` |
| Painel: menu | `menu-pedidos`, `menu-servicos`, `menu-fotos`, `menu-clientes`, `botao-sair` |

## Notas finais

- **Fontes:** Big Shoulders Display (títulos e preços) e Figtree (textos), carregadas do Google Fonts no `index.html`. Sem internet, o navegador usa fontes parecidas do sistema.
- **Modo escuro:** segue a configuração do sistema do usuário.
- **Acessibilidade:** foco visível no teclado, rótulos em todos os campos, erros ligados aos campos, link "Pular para o conteúdo" e animação desligada para quem pede menos movimento.
- **Fotos dos dados de teste:** os links de exemplo (`example.com`) não têm imagem, então aparece o quadro "Foto indisponível". Cadastre links reais pelo painel.
- **Sessão do painel:** o token fica no `localStorage` do navegador. Quando ele expira (1 hora, por padrão na API), o painel volta para o login.
- **WhatsApp:** o site não envia a mensagem sozinho. Ele registra o pedido na API e mostra o botão "Abrir o WhatsApp" com a mensagem pronta; o cliente toca em enviar.

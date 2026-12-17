# API Barbearia Ariel Barbeiro

## Descrição

API REST da barbearia **Ariel Barbeiro**, feita em JavaScript com **Express**, autenticação **JWT** e banco de dados **em memória**.

Ela atende o site da barbearia:

- mostra os **serviços e valores** (corte de cabelo, barba e serviços extras);
- mostra as **galerias de fotos** do espaço e dos cortes;
- **identifica o cliente** só com nome e telefone (sem e-mail, senha ou login);
- registra o **pedido de agendamento** (serviços + dia e horário de preferência) e devolve a **mensagem pronta e o link do WhatsApp** da barbearia.

O site **não controla a agenda**: o dia e o horário são só uma preferência do cliente, e o Ariel confirma pelo WhatsApp. Só o administrador (o Ariel) faz login, para cuidar de serviços e fotos e para ver os clientes e os pedidos.

### Arquitetura em camadas

```
src/
├── server.js              # Server: sobe o HTTP, encerramento limpo, erros globais
├── app.js                 # Server: monta o Express (middlewares + controllers)
├── config/                # Variáveis de ambiente e valores padrão
├── controllers/           # Controllers: rotas e verbos registrados aqui
├── middlewares/           # Middlewares: auth JWT, request-id, logs, CORS, erros
├── services/              # Services: regras de negócio
├── models/                # Models: validação e formato de resposta
├── repositories/          # Repositories: acesso ao banco em memória
├── database/              # Banco em memória + dados de teste (seed)
└── utils/                 # Logger, erros, datas, formatação, hash de senha
docs/
└── swagger.json           # Especificação OpenAPI 3.0
```

Caminho de uma requisição: `Middleware → Controller → Service → Model / Repository → Database`.

## Como instalar

Pré-requisito: **Node.js 18.11 ou mais novo** (recomendado: 20 ou 22). Não precisa de banco de dados nem de permissão de administrador: tudo é instalado dentro da pasta do projeto (`node_modules`).

```bash
# 1. Entre na pasta do projeto
cd barbearia-api

# 2. Instale as dependências (local, sem -g)
npm install

# 3. Suba a API
npm start          # modo normal
npm run dev        # reinicia sozinho quando um arquivo muda
```

A API sobe em `http://localhost:3000`.

> **Sem permissão para instalar o Node?** Baixe a versão **zip/binário** do Node.js em nodejs.org, extraia em uma pasta do seu usuário e use o `node`/`npm` dessa pasta. Não precisa de instalador nem de administrador.

### Variáveis de ambiente (opcionais)

Todas têm valor padrão. Veja `.env.example`.

| Variável | Padrão | Para que serve |
|---|---|---|
| `PORT` | `3000` | Porta HTTP |
| `NODE_ENV` | `development` | Nome do ambiente (aparece no `/health`) |
| `JWT_SECRET` | `barbearia-ariel-segredo-dev` | Segredo do token. **Troque em produção.** |
| `JWT_EXPIRES_IN` | `1h` | Validade do token (`30s`, `15m`, `1h`...) |
| `WHATSAPP_NUMERO` | `5585999999999` | WhatsApp da barbearia (55 + DDD + número) |
| `TZ_OFFSET` | `-03:00` | Fuso usado para "data no passado" (America/Fortaleza) |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn` ou `error` |
| `LOG_DIR` | `logs` | Pasta do arquivo de log |
| `LOG_TO_FILE` | `true` | `false` para logar só no console |

Exemplo (Linux/macOS/Git Bash): `PORT=4000 LOG_LEVEL=debug npm start`
Exemplo (PowerShell): `$env:PORT=4000; $env:LOG_LEVEL="debug"; npm start`

## Endpoints

🔒 = exige `Authorization: Bearer <token>` (gerado em `POST /auth/login`).

| Verbo | Rota | Acesso | O que faz | Status possíveis |
|---|---|---|---|---|
| GET | `/health` | público | Saúde da API e do banco | 200, 503 |
| GET | `/` | público | Nome, versão e links | 200 |
| GET | `/api-docs` | público | Swagger UI | 200 |
| GET | `/api-docs.json` | público | Arquivo OpenAPI | 200 |
| POST | `/auth/login` | público | Login do administrador | 200, 400, 401 |
| GET | `/auth/me` | 🔒 | Dados do dono do token | 200, 401 |
| GET | `/servicos?categoria=` | público | Lista serviços (`corte`, `barba`, `extra`) | 200, 400 |
| GET | `/servicos/categorias` | público | Serviços agrupados nas 3 categorias | 200 |
| GET | `/servicos/{id}` | público | Busca um serviço | 200, 400, 404 |
| POST | `/servicos` | 🔒 | Cria serviço | 201, 400, 401, 409 |
| PUT | `/servicos/{id}` | 🔒 | Substitui o serviço (envie todos os campos) | 200, 400, 401, 404, 409 |
| DELETE | `/servicos/{id}` | 🔒 | Remove serviço | 204, 400, 401, 404 |
| GET | `/fotos?categoria=` | público | Lista fotos (`espaco`, `cortes`) | 200, 400 |
| GET | `/fotos/{id}` | público | Busca uma foto | 200, 400, 404 |
| POST | `/fotos` | 🔒 | Adiciona foto (por URL) | 201, 400, 401 |
| DELETE | `/fotos/{id}` | 🔒 | Remove foto | 204, 400, 401, 404 |
| POST | `/clientes` | público | Identifica cliente (201 novo, 200 se o telefone já existia) | 200, 201, 400 |
| GET | `/clientes` | 🔒 | Lista clientes | 200, 401 |
| GET | `/clientes/{id}` | 🔒 | Busca cliente | 200, 400, 401, 404 |
| POST | `/agendamentos` | público | Cria o pedido e devolve mensagem + link do WhatsApp | 201, 400 |
| GET | `/agendamentos?status=&data=&clienteId=` | 🔒 | Lista pedidos com filtros | 200, 400, 401 |
| GET | `/agendamentos/{id}` | 🔒 | Busca um pedido | 200, 400, 401, 404 |
| PATCH | `/agendamentos/{id}/status` | 🔒 | Muda o status do pedido | 200, 400, 401, 404, 409 |

### Exemplos rápidos

**Login**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"usuario":"ariel","senha":"ariel123"}'
```

**Pedido de agendamento**
```bash
curl -X POST http://localhost:3000/agendamentos \
  -H "Content-Type: application/json" \
  -d '{"nome":"Ana Souza","telefone":"(85) 95555-4444","servicoIds":[2,5],"data":"2027-01-16","horario":"14:30"}'
```

Resposta (resumida):
```json
{
  "id": 4,
  "cliente": { "id": 3, "nome": "Ana Souza", "telefone": "85955554444", "telefoneFormatado": "(85) 95555-4444" },
  "servicos": [
    { "id": 2, "nome": "Corte degradê", "categoria": "corte", "valor": 40, "valorFormatado": "R$ 40,00" },
    { "id": 5, "nome": "Barba com toalha quente", "categoria": "barba", "valor": 30, "valorFormatado": "R$ 30,00" }
  ],
  "valorTotal": 70,
  "valorTotalFormatado": "R$ 70,00",
  "data": "2027-01-16",
  "horario": "14:30",
  "status": "pendente",
  "whatsapp": {
    "numero": "5585999999999",
    "mensagem": "Olá, Ariel! Quero agendar um horário pelo site.\nNome: Ana Souza\nServiços: Corte degradê + Barba com toalha quente\nTotal: R$ 70,00\nDia: 16/01/2027 (sábado)\nHorário de preferência: 14:30",
    "url": "https://wa.me/5585999999999?text=Ol%C3%A1%2C%20Ariel!..."
  }
}
```

**Confirmar um pedido (admin)**
```bash
curl -X PATCH http://localhost:3000/agendamentos/1/status \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"confirmado"}'
```

### Regras de validação (o que dá para testar)

| Campo / regra | Comportamento |
|---|---|
| Serviço: `nome` | Obrigatório, até 80 caracteres. Não pode repetir na mesma categoria (409, sem diferenciar maiúsculas). |
| Serviço: `categoria` | `corte`, `barba` ou `extra`. |
| Serviço: `valor` | Número (texto `"35"` é recusado), maior que zero, até 2 casas decimais. |
| Foto: `categoria` / `url` | `espaco` ou `cortes`; URL `http://` ou `https://`, até 500 caracteres. |
| Cliente: `nome` | Obrigatório; não pode ser vazio nem só espaços; até 100 caracteres. Espaços repetidos viram um só. |
| Cliente: `telefone` | Celular brasileiro: DDD válido + 9 dígitos começando com 9. Aceita `(85) 98888-7777`, `85988887777` e `+55 85 98888-7777`. É salvo só com os 11 dígitos. |
| Cliente repetido | Mesmo telefone reaproveita o cliente (200) e atualiza o nome, se mudou. |
| Pedido: `servicoIds` | Lista com pelo menos 1 ID inteiro positivo, sem repetição, e todos precisam existir. |
| Pedido: `data` / `horario` | `AAAA-MM-DD` (data real do calendário) e `HH:mm` (00:00 a 23:59). Não pode estar no passado (fuso `-03:00`). |
| Pedido: horário ocupado | **Não é bloqueado.** Vários pedidos podem ter o mesmo dia e horário. |
| Pedido: valor total | Soma dos serviços. O preço fica "congelado" no pedido, mesmo que o serviço mude depois. |
| Pedido: status | Nasce `pendente`. Pode ir de `pendente → confirmado`, `pendente → cancelado` e `confirmado → cancelado`. `cancelado` é final. Outras mudanças dão 409. |
| `{id}` na URL | Inteiro positivo; senão, 400. |
| Token | Sem token, formato errado, inválido ou expirado: 401. |
| JSON quebrado no corpo | 400. |
| Rota inexistente | 404. |

### Formato de erro (todas as respostas de erro)

```json
{
  "erro": "Dados do agendamento inválidos.",
  "detalhes": [{ "campo": "telefone", "mensagem": "Telefone inválido. Informe um celular com DDD, ex.: (85) 98888-7777." }],
  "requestId": "b6f1c2d0-1a2b-4c3d-9e8f-123456789abc"
}
```
`detalhes` só aparece em erros de validação.

## Dados de teste

São carregados toda vez que a API sobe (o banco é em memória: **reiniciar a API volta tudo ao estado inicial**).

**Administrador**

| Usuário | Senha | Perfil |
|---|---|---|
| `ariel` | `ariel123` | admin |

**Serviços** (valores fictícios)

| ID | Nome | Categoria | Valor |
|---|---|---|---|
| 1 | Corte social | corte | R$ 35,00 |
| 2 | Corte degradê | corte | R$ 40,00 |
| 3 | Corte infantil | corte | R$ 30,00 |
| 4 | Barba tradicional | barba | R$ 25,00 |
| 5 | Barba com toalha quente | barba | R$ 30,00 |
| 6 | Sobrancelha | extra | R$ 10,00 |
| 7 | Pigmentação | extra | R$ 20,00 |
| 8 | Hidratação capilar | extra | R$ 15,00 |

**Fotos:** IDs 1 a 3 na categoria `espaco` e 4 a 6 na categoria `cortes` (URLs de exemplo em `example.com`).

**Clientes**

| ID | Nome | Telefone |
|---|---|---|
| 1 | João Silva | 85988887777 |
| 2 | Pedro Santos | 85977776666 |

**Pedidos de agendamento** (datas calculadas a partir do dia em que a API sobe)

| ID | Cliente | Serviços | Total | Dia | Horário | Status |
|---|---|---|---|---|---|---|
| 1 | João Silva | Corte degradê + Barba tradicional | R$ 65,00 | amanhã | 10:00 | pendente |
| 2 | Pedro Santos | Corte social | R$ 35,00 | daqui a 2 dias | 15:30 | confirmado |
| 3 | João Silva | Sobrancelha | R$ 10,00 | daqui a 3 dias | 09:00 | cancelado |

Assim já existe um pedido em cada status para testar as mudanças de status.

## URLs importantes

| O quê | URL |
|---|---|
| API | http://localhost:3000 |
| Health check | http://localhost:3000/health |
| Swagger UI | http://localhost:3000/api-docs |
| OpenAPI (JSON) | http://localhost:3000/api-docs.json |
| Arquivo Swagger | `docs/swagger.json` |
| Logs | `logs/app.log` |

## Notas finais

### Logs

- Cada linha diz a **camada** que a gerou: `Server`, `Middleware:*`, `Controller:*`, `Service:*`, `Model:*`, `Repository:*`, `Database`.
- Cada requisição ganha um **requestId**, que aparece em todos os logs dela e volta no header `X-Request-Id` da resposta e no corpo dos erros. Se você mandar `X-Request-Id` na requisição (ex.: da pipeline), a API usa o seu.
- No console sai uma linha legível; em `logs/app.log` sai **um JSON por linha**, fácil de filtrar:
  ```bash
  grep '"requestId":"SEU_ID"' logs/app.log
  grep '"nivel":"ERROR"' logs/app.log
  ```
- Senhas, tokens e o header `Authorization` aparecem como `***`.
- Use `LOG_LEVEL=debug` para ver também as operações do banco em memória.

### Para os testes que você vai criar

- `src/app.js` exporta o app **sem** chamar `listen`, então dá para usar com **supertest**: `const app = require('./src/app')`.
- O `/health` serve para a pipeline esperar a API subir antes de rodar os testes (ex.: `npx wait-on http://localhost:3000/health`).
- O `docs/swagger.json` (ou `/api-docs.json`) tem os schemas de resposta com `required` e `additionalProperties: false`, prontos para **testes de contrato / JSON Schema**.
- Como o banco é em memória, cada `npm start` começa com os mesmos dados de teste.
- Os pedidos de exemplo usam datas relativas (amanhã, +2, +3 dias). Nos seus testes, use datas futuras fixas e distantes (ex.: `2030-01-15`).

### Limitações conhecidas

- Os dados se perdem ao reiniciar (banco em memória, de propósito).
- As fotos são cadastradas por **URL**; não há upload de arquivo.
- Não há testes automatizados no projeto (ficam para depois).
- O segredo JWT padrão é só para desenvolvimento.

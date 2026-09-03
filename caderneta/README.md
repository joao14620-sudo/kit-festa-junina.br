# Caderneta do Mês

Controle de gastos mobile. O usuário fotografa o cupom fiscal, a IA lê item por
item e o app monta o mês sozinho: para onde foi o dinheiro, radar de preços,
lista do próximo mês e contas fixas.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | O app inteiro — HTML, CSS e JS num arquivo só. Sem build. |
| `api/ler-cupom.js` | Função serverless que lê a foto do cupom via API da Anthropic. |
| `manifest.webmanifest`, `sw.js`, `icon-*.png` | Instalação na tela do celular e uso offline. |
| `package.json` | Só a dependência do SDK, usada pela função serverless. |

## As três fontes de leitura

O app descobre sozinho, na ordem, quem vai ler a foto:

1. **`api/ler-cupom`** — backend próprio. É esta a versão que se vende.
2. **`claude.use("sample")`** — quando publicado como Artifact, a leitura roda na
   conta Claude de quem abriu. Serve para demonstração, não para venda.
3. **Modo demonstração** — devolve um cupom de exemplo. O selo no topo mostra
   "modo demonstração" quando é este o caso.

## Publicar

```
vercel deploy --prod
```

Variáveis de ambiente no projeto:

| Variável | Obrigatória | Para quê |
|---|---|---|
| `ANTHROPIC_API_KEY` | sim | Chave da API. |
| `CLAUDE_MODEL` | não | Padrão `claude-opus-5`. `claude-haiku-4-5` custa bem menos por leitura. |
| `LEITURAS_MES` | não | Teto de leituras por aparelho no mês. `0` ou ausente = sem teto. |

O teto de leituras é guardado em memória do processo, então zera a cada cold
start. Para cobrança de verdade, troque o `Map` em `api/ler-cupom.js` por Vercel
KV, Upstash ou um banco.

## Dados

Tudo fica em `localStorage`, no aparelho do usuário — nada sobe para servidor
além da foto enviada para leitura. "Apagar tudo e recomeçar", nos ajustes,
limpa o aparelho. A exportação gera um `.csv` com separador `;` e decimal com
vírgula, que o Excel em português abre direto.

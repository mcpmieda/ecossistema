# Centro de Administração

Repositório do Centro de Administração da Escola Iêda Alves de Oliveira MCPM.

- Produção: `https://admin.escolaieda.com`
- Frontend: React + HeroUI React v3
- Runtime: Cloudflare Pages + Pages Functions
- Identidade: Microsoft Entra ID
- Dados administrativos: SharePoint/Microsoft Graph
- Persistência acadêmica: PostgreSQL/Supabase via Hyperdrive `PROD_DB`

## Desenvolvimento

Node.js 22 ou compatível:

```powershell
npm ci
npm run verify
```

O `verify` confere lint, tipos, testes e build. Roda na etapa final da entrega, não a cada mudança. PRs passam pelo workflow de qualidade; publicação oficial ocorre pela `main`, após autorização de integração.

Todo dia 17 a bateria roda sozinha com o relógio 45 dias à frente (`.github/workflows/clock-ahead.yml`), para achar antes o teste que só falha em certos dias; a rodada de novembro cai em 1º de janeiro. Falhou, a secretaria recebe um e-mail: diga se é armadilha do teste ou defeito do sistema e conserte a causa. Para outra data, `scripts/ci/clock-ahead.sh <dias> unit tests/...`, no Linux.

## Forma de entrega e validação

Diretriz do responsável em 23/09/2026 (#1128): **estratégia e escopo final → implementação completa → produto integrado e pronto → teste de uso no ambiente real**. Quando o escopo for toda a escola, não criar uma versão limitada a uma turma ou um modo piloto que depois precise ser ampliado/refeito. O responsável controla externamente os participantes e o momento do teste real, após receber o produto completo; não se exige validação manual de cada etapa intermediária.

Evitar ambientes paralelos e baterias sintéticas extensas que dupliquem trabalho. Reutilizar verificações técnicas essenciais e gates existentes, sem remover controles de segurança ou testar destrutivamente em dados reais. **Implementação concluída e validação real concluída são registros separados.** A orientação completa está em [`AGENTS.md`](AGENTS.md#entrega-completa-e-validação-real).

## Regras para quem programa aqui, pessoa ou IA

Leia [`AGENTS.md`](AGENTS.md) inteiro antes da primeira alteração. Em resumo:

- **[Código mínimo](AGENTS.md#código-mínimo-escada-de-simplicidade):** o menor código que resolve a tarefa inteira. A mudança reescreve o código antigo no lugar dele, sem camada por cima.
- **[Testes no final](AGENTS.md#testes-no-final):** construir primeiro; adaptar os testes, rodar tudo e conferir a fundo antes de integrar. Cálculo de notas e banco de dados são testados ao fim de cada parte.
- **[Telas](docs/INTERFACES.md):** textos, alinhamento, carregamento, estilos e imagens.
- **[Iniciativa e franqueza](AGENTS.md#iniciativa-e-franqueza):** sugerir algo melhor é obrigatório, e nenhuma regra se segue às cegas.

## Banco de Notas — programa final

Mesmo repositório, shell, identidade e autorização do Centro. A #613 concluiu a reconstrução e o cutover da persistência simplificada; isso não equivale a homologar todos os painéis.

Comece por [`AGENTS.md`](AGENTS.md) e [`docs/gradebook/README.md`](docs/gradebook/README.md).

Programa #182: FINAL-1 #633 (runtime e documentação), FINAL-2 #634 (Desempenho), FINAL-3 #635 (Conselho), FINAL-4 #406 (piloto integral). Aceite acadêmico #347; entrega institucional #596. Não reiniciar as primeiras issues históricas #193–#195.

O [mapa dos consumidores](docs/gradebook/CONSUMER_MAP.md) separa caminhos relacionais, dependências antigas ainda usadas e lacunas.

## Estrutura

- `src/`: interfaces do Centro e Banco de Notas, mais domínio acadêmico.
- `functions/`: entradas de autenticação e APIs.
- `server/`: backend, Microsoft Graph, serviços e persistência acadêmica.
- `shared/`: contratos compartilhados.
- `tests/`: testes sintéticos de domínio, integração e interfaces.
- `docs/gradebook/`: documentação técnica e operacional vigente do Banco; o histórico fica no Git.

Dados acadêmicos reais, credenciais e arquivos privados não entram no Git, na CI nem em evidências públicas.

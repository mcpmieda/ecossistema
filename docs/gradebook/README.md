# Banco de Notas — ponto de entrada

O Banco de Notas usa o mesmo shell, identidade, autorização e publicação do Centro de Administração. A persistência oficial é PostgreSQL/Supabase via Hyperdrive `PROD_DB`; o importador é o transporte externo V9 com o serviço interno único `server/gradebook/application/import/import-service.ts`. O programa funcional (#182, FINAL-1 a FINAL-4, aceite #347 e operação #596) está encerrado; manutenção nova parte de uma issue própria e da `main` atual.

## Leitura obrigatória

1. [`AGENTS.md`](../../AGENTS.md).
2. [DECISIONS.md](DECISIONS.md): decisões BN-DEC-001 em diante e substituições expressas.
3. A issue atribuída.
4. [CONSUMER_MAP.md](CONSUMER_MAP.md), [CONTRACTS.md](CONTRACTS.md), [CONTRACT_VERSION_MAP.md](CONTRACT_VERSION_MAP.md), [SOURCE_CONTRACT.md](SOURCE_CONTRACT.md) e [TEST_MATRIX.md](TEST_MATRIX.md).

Referência técnica: [ARCHITECTURE.md](ARCHITECTURE.md), [ACADEMIC_CONTEXT.md](ACADEMIC_CONTEXT.md), [STORAGE_RUNTIME_MAP.md](STORAGE_RUNTIME_MAP.md), [AGENT_PROTOCOL.md](AGENT_PROTOCOL.md), [Conselho V3](RELATIONAL_COUNCIL_V3.md), [Ficha individual](FICHA_INDIVIDUAL.md) e [resiliência live](LIVE_RESILIENCE_CURRENT_970.md).

Runbooks em uso: [leitura automática das planilhas](NOTAS_ONEDRIVE_SYNC.md), [ano letivo: criar, começar e excluir](SCHOOL_YEARS.md), [validação com planilhas reais](REAL_DATA_VALIDATION.md) e [ACL das funções](FUNCTION_EXECUTE_1128.md) ([postflight da `0014`](POSTFLIGHT_0014.md)). As migrations e seu estado aplicado estão em [`migrations/gradebook-simplified/README.md`](../../migrations/gradebook-simplified/README.md).

Relatórios de entrega, provas antigas e versões anteriores destes documentos ficam no histórico do Git, nas issues e nas PRs (BN-DEC-050); não são autorização operacional.

## Invariantes

Uma regra, um núcleo; fatos/referências separados dos derivados; nenhum resultado fictício; Conselho humano; diagnósticos de importação só com o estado atual; auth/capabilities no backend; no-store; sem dados acadêmicos persistentes no browser ou dados privados em Git/CI. Nome `d1-*` não demonstra provider físico: conferir composição e SQL.

`imported-source` é a autoridade dos consumidores e `native-engine` é descritivo. O ano letivo é materializado pela Relação e, de 2027 em diante, criado em Configurações, antes do relatório de alunos do Smecel (BN-DEC-131 e BN-DEC-132); é escolhido num seletor global e abre no ano em curso; comparação só entre trimestres do mesmo ano. A reprovação pelo regimento é calculada (BN-DEC-068) e vai ao Conselho só para conhecimento; o texto R/R aparece só onde a planilha o tem (BN-DEC-081). `PAINEL DESEMPENHO` governa a experiência de Desempenho; do documento antigo `APENAS CONSELHO`, só Conselho permanece vigente.

Fluxo: issue/contrato → branch → implementação → [etapa final](../../AGENTS.md#testes-no-final), com revisão, testes e `npm run verify`/CI do head final → integração/deploy oficial → evidência sanitizada. **BN-DEC-023 dispensa nova confirmação por PR concluída**, não os gates nem autorizações próprias para dados/schema, infraestrutura ou autoridade acadêmica.

## Operação e incidente

Em ano novo, criar o ano em Configurações e importar primeiro o relatório de alunos do Smecel (até 2026, a Relação, que cria o ano). Diante de escrita parcial, divergência material, schema inesperado, exposição de dado ou autoridade ambígua: interromper a operação do recorte afetado, registrar de forma sanitizada (horário, ano, área, SHA publicado), preservar as planilhas sem alterá-las e conferir CI/deploy, autenticação e estado atual antes de repetir uma escrita. Não corrigir nota, situação, voto ou resultado direto por SQL; repetir só operações idempotentes, e conflito de revisão exige recarregar. Reverter código não restaura dados.

Tudo o que é essencial tem cópia fora do Supabase, com a volta provada ([Cópia de segurança](../infra/BACKUP.md), BN-DEC-137, 138 e 141): perde-se no máximo um dia, uma semana de frequência, que o Coletor relê, e uma hora de fotos. Não há RTO; os cartões e as senhas dos alunos continuam valendo.

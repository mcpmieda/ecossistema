# Frontend Diagnostic V1 — contrato sanitizado

Estado: o Portal do Aluno envia (`src/student-portal/diagnostics-v1.ts`) e o próprio Worker do Portal recebe (`serveStudentDiagnosticV1`, em `server/student-portal/composition/observed-self-v1.ts`). Só a categoria entra nos sinais operacionais já existentes; nada mais é guardado.

## O que é coletado

- `POST /api/observability/frontend-diagnostic`;
- versão `1`;
- categoria: `module-load | render | read`.

Nada além disso. Em 30/11/2026 (auditoria ENX-102, decisão D19) saíram `area`, `release` e `correlationId`: o único emissor mandava valores fixos ou aleatórios, e o receptor os descartava depois de validá-los. As áreas `gradebook` e `platform` nunca tiveram emissor.

O cliente **não envia horário**.

## Dados proibidos

O contrato é fechado: qualquer campo extra invalida o payload. Portanto não há espaço para:
- aluno/ID/turma/nota/nascimento;
- senha, token ou credencial;
- URL/rota completa;
- stack;
- mensagem de erro bruta;
- SQL, parâmetros ou corpo de request;
- conteúdo de formulário ou rascunho.

O corpo bruto é limitado a 1.024 bytes. JSON inválido, campos extras e enums desconhecidos falham fechado sem eco do conteúdo.

## Origem e limites do receptor

- mesma origem do Portal (`Origin` oficial, sem `Sec-Fetch-Site` cruzado nem host reescrito);
- uma página que falhou ao carregar não tem sessão: o limite é por par anônimo e, depois, por uma chave global própria no limitador existente (nunca a do login);
- respostas `no-store`; o cliente envia uma tentativa, sem retry, e a falha da telemetria nunca recarrega a página nem altera o resultado principal.

Qualquer mudança desses limites exige versão/decisão explícita, não relaxamento silencioso.

## O que não deve ser reutilizado como receptor

- `server/student-portal/observability/metrics-v1.ts`: métricas numéricas/log-only e fail-open; serve como princípio de minimização, não como armazenamento de falha frontend.
- `shared/gradebook-contracts/imports/import-diagnostics-v1.ts`: diagnóstico enumerado de importação em header; é domínio específico e não recebe eventos genéricos.
- logs estruturados com `correlationId`: ajudam rastreabilidade, mas não constituem receptor persistente.

## Hard stop externo

Não persistir eventos individuais até estarem definidos e aprovados:
1. destino operacional;
2. retenção;
3. responsáveis e acesso;
4. política de consulta/alerta.

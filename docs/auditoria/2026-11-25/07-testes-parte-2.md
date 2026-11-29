# Testes

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 96 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 16 · BAIXA: 79 · INFO: 1

Parte 2 de 2.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [TST-094](07-testes-parte-2.md#tst-094--baixa--sete-arquivos-do-lote-copiam-os-stubs-de-matchmediaresizeobserver-em-vez-de-usar-o-setupoperationsdomv1-existente) | BAIXA | Sete arquivos do lote copiam os stubs de matchMedia/ResizeObserver em vez de usar o setupOperationsDomV1 existente | [`tests/student-portal/ui/settings/student-settings-v1.test.ts:21-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/student-settings-v1.test.ts#L21-L37) |
| [TST-095](07-testes-parte-2.md#tst-095--baixa--ui-hardeningtestts-compara-texto-do-código-fonte-jsx-css-hex-nomes-de-componentes-removidos-em-vez-de-comportamento) | BAIXA | ui-hardening.test.ts compara texto do código-fonte (JSX, CSS, hex, nomes de componentes removidos) em vez de comportamento | [`tests/ui-hardening.test.ts:1-103`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/ui-hardening.test.ts#L1-L103) |
| [TST-096](07-testes-parte-2.md#tst-096--info--testes-concorrentes-sobre-pglite-executam-em-série-nome-promete-corrida-mas-o-consumo-único-do-nonce-não-tem-prova-com-conexões-reais) | INFO | Testes 'concorrentes' sobre PGlite executam em série: nome promete corrida, mas o consumo único do nonce não tem prova com conexões reais | [`tests/collector/authorization-store-v1.test.ts:107-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/collector/authorization-store-v1.test.ts#L107-L114) |

## Achados

### TST-094 · BAIXA · Sete arquivos do lote copiam os stubs de matchMedia/ResizeObserver em vez de usar o setupOperationsDomV1 existente

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/settings/student-settings-v1.test.ts:21-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/student-settings-v1.test.ts#L21-L37) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T8 |
| Outros locais | [`tests/student-portal/ui/credentials/student-credentials-v1.test.ts:10-25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/student-credentials-v1.test.ts#L10-L25)<br>[`tests/student-portal/ui/publication/partial-publication-a7.test.ts:21-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/publication/partial-publication-a7.test.ts#L21-L37)<br>[`tests/student-portal/ui/publication/student-publication-v1.test.ts:19-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/publication/student-publication-v1.test.ts#L19-L35)<br>[`tests/student-portal/ui/settings/link-closure-v1.test.ts:19-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/link-closure-v1.test.ts#L19-L35)<br>[`tests/student-portal/ui/settings/grades-tab-v1.test.tsx:13-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/grades-tab-v1.test.tsx#L13-L23)<br>[`tests/student-portal/ui/settings/policy-categories-v1.test.tsx:11-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/policy-categories-v1.test.tsx#L11-L31)<br>[`tests/student-portal/ui/overview/dom-v1.ts:1-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/overview/dom-v1.ts#L1-L22)<br>[`tests/testing-library-v1.ts:1-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/testing-library-v1.ts#L1-L19) |

**Evidência**

`````ts
student-settings-v1.test.ts:21-37:
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: vi.fn(), ... }));
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  });
O mesmo bloco já existe como helper em tests/student-portal/ui/overview/dom-v1.ts:1-22 (setupOperationsDomV1, que também define getAnimations). O helper é usado por 58 arquivos, enquanto 29 arquivos do repositório mantêm a cópia inline. No lote: credentials/student-credentials-v1.test.ts:10-25, publication/partial-publication-a7.test.ts:21-37, publication/student-publication-v1.test.ts:19-35, settings/link-closure-v1.test.ts:19-35, settings/grades-tab-v1.test.tsx:13-23 e settings/policy-categories-v1.test.tsx:11-31.
`````

**Problema**

São cerca de 15 linhas idênticas por arquivo. Quando o HeroUI passar a precisar de outro global no jsdom (como já aconteceu com getAnimations, que está no helper mas falta em várias cópias), cada cópia precisa ser corrigida à parte, e as cópias já divergem entre si.

**Correção necessária (passo a passo, linha a linha)**

Em cada arquivo listado, apagar o bloco inline e usar o helper:
ANTES (student-settings-v1.test.ts:21-37): beforeEach(() => { vi.stubGlobal('matchMedia', …); vi.stubGlobal('ResizeObserver', …); });
DEPOIS:
  import { setupOperationsDomV1 } from '../overview/dom-v1';
  beforeEach(setupOperationsDomV1);
- student-credentials-v1.test.ts:10-32: manter só as linhas 26-31 (URL.createObjectURL/revokeObjectURL e o spy de click) dentro de `beforeEach(() => { setupOperationsDomV1(); … })`.
- grades-tab-v1.test.tsx:10-24: manter `vi.useFakeTimers(...)` e `vi.setSystemTime(...)` e trocar as linhas 13-23 por `setupOperationsDomV1();`.
- policy-categories-v1.test.tsx:11-31, partial-publication-a7.test.ts:21-37, student-publication-v1.test.ts:19-35 e link-closure-v1.test.ts:19-35: trocar o bloco por `beforeEach(setupOperationsDomV1);`.
Opcional, com mais ganho: mover setupOperationsDomV1 para tests/testing-library-v1.ts (setupFiles global) dentro de `beforeEach(() => { if (typeof window !== 'undefined') setupOperationsDomV1(); })` e remover as 58 chamadas e as 29 cópias.
Validação: `npx vitest run tests/student-portal/ui`.

**Ganho**

Remove cerca de 100 linhas duplicadas só no lote e deixa um único ponto de manutenção para os globais do jsdom.

**Risco / cuidados da correção**

Baixo: o helper faz o mesmo e mais (getAnimations), e os afterEach já chamam vi.unstubAllGlobals().

---

### TST-095 · BAIXA · ui-hardening.test.ts compara texto do código-fonte (JSX, CSS, hex, nomes de componentes removidos) em vez de comportamento

| Campo | Valor |
|---|---|
| Local | [`tests/ui-hardening.test.ts:1-103`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/ui-hardening.test.ts#L1-L103) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T8 |
| Outros locais | [`src/platform/search.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search.tsx)<br>[`src/App.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx)<br>[`src/styles.css`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css)<br>[`tests/platform-shell-isolation-v2.test.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-shell-isolation-v2.test.tsx) |

**Evidência**

`````ts
tests/ui-hardening.test.ts:13-16:
  const search = source('src/platform/search.tsx');
  expect(search).toContain('<SearchField');
  expect(search).toContain('<Label className="sr-only">Buscar no Centro</Label>');
:56-57 `expect(existsSync(join(root, 'src/components/ambient-constellation.tsx'))).toBe(false);`
:61 `expect(presentation).not.toMatch(/#cce5f1|#e8f3ff|#5dd0e7|#4a8dff/iu);`
:68-72 `expect(styles).toContain('--platform-page-background: #f4f4f5;'); ... expect(styles).toContain('--shell-top: 3.25rem;');`
:43-44 `expect(app).not.toContain('TopNavigationV2'); expect(app).not.toContain('ServiceSidebarV2');`
:98 `expect(presentation).not.toMatch(/components\/ui|@radix-ui|shadcn|reui/iu);`
Nenhum teste comportamental cobre 'Buscar no Centro' ou 'Abrir menu do perfil': o grep em tests/ só encontra este arquivo.
`````

**Problema**

O teste lê arquivos .tsx/.css como string e exige trechos literais. Qualquer refatoração equivalente quebra o teste: reformatar o JSX, mover o Label para um componente, trocar a cor por um token ou renomear uma variável CSS. Ao mesmo tempo, uma regressão real passa, por exemplo um rótulo acessível ausente em tempo de execução. As verificações de arquivos e componentes removidos (ambient-constellation, TopNavigationV2, ServiceSidebarV2) protegem contra código apagado, não comportamento. É o tipo de teste que trava a evolução sem proteger o produto.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar os testes que só verificam remoção ou texto de CSS: linhas 47-62 (Ambient Constellation), 64-74 (cor de fundo e --shell-top) e 89-101 (padrões legados). A remoção dos arquivos já é garantida pelo build, porque nenhum import resolveria.
2) Trocar os testes 12-27 e 29-45 por asserções de renderização em um teste de shell que já monta o App, como tests/platform-shell-isolation-v2.test.tsx ou tests/platform-session-entry.test.tsx: `screen.getByRole('searchbox', { name: 'Buscar no Centro' })`, `screen.getByRole('button', { name: 'Abrir menu do perfil' })` e, após clicar, `screen.getByRole('menuitem', { name: /Sair/ })`.
3) O teste 76-87 (Table.ScrollContainer) só encontra hoje uma tabela, em system-health-page-v1.tsx:385-386. Pode ser apagado ou trocado por `expect(container.querySelector('.table__scroll-container'))` no teste de UI da página de saúde.
4) Depois disso, apagar tests/ui-hardening.test.ts.
Validação: `npm test` e confirmar que as novas asserções falham ao remover o aria-label do botão de perfil.

**Ganho**

Remove 103 linhas de testes frágeis e troca a parte útil por asserções de acessibilidade que protegem o comportamento real.

**Risco / cuidados da correção**

Baixo. A cobertura de comportamento que existia de fato (rótulos acessíveis) é mantida com testes de renderização.

---

### TST-096 · INFO · Testes 'concorrentes' sobre PGlite executam em série: nome promete corrida, mas o consumo único do nonce não tem prova com conexões reais

| Campo | Valor |
|---|---|
| Local | [`tests/collector/authorization-store-v1.test.ts:107-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/collector/authorization-store-v1.test.ts#L107-L114) |
| Categoria | testes |
| Severidade | INFO |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |
| Outros locais | [`tests/collector/pairing-store-v1.test.ts:223-228`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/collector/pairing-store-v1.test.ts#L223-L228) |

**Evidência**

`````ts
107  it('consumes a nonce once; concurrent callers have only one winner', async () => {
108    const { store } = await fixture();
109    const attempts = await Promise.all(
110      Array.from({ length: 8 }, () => store.consumeAndAuthorize(proof)),
111    );
112    expect(attempts.filter((value) => value !== null)).toHaveLength(1);
`````

**Problema**

O PGlite tem uma única conexão e serializa as consultas, então o `Promise.all` das linhas 109-111 vira oito chamadas em sequência. O teste prova só que um replay sequencial é recusado. O mesmo acontece em pairing-store-v1.test.ts:223-228. Para o pareamento existe a prova nativa com 25 conexões (pairing-admission-v2.integration.test.ts:77-124). Para `consumeAndAuthorize` (server/collector/authorization-store-v1.ts:66-104), que autoriza o Coletor a cada requisição, não existe teste com concorrência real. A instrução única com `FOR UPDATE` e `consumed_at IS NULL` deve ser segura, mas o título do teste dá uma garantia que ele não verifica.

**Correção necessária (passo a passo, linha a linha)**

1) Renomeie o teste em tests/collector/authorization-store-v1.test.ts:107 para 'consome o nonce uma única vez (replay sequencial)'.
2) Se quiser a prova real, acrescente em tests/collector/pairing-admission-v2.integration.test.ts (que já tem `pool` com max 25 e roda as migrations 0001/0002/0015/0018) um caso que cria grant, device e challenge por SQL, como em authorization-store-v1.test.ts:68-98, e chama `new CollectorAuthorizationStoreV1(adapter).consumeAndAuthorize(proof)` 24 vezes em paralelo, esperando exatamente um resultado não nulo.
Para validar, rode o workflow frequency-postgres-v2 (ou scripts/attendance/run-local-postgres-v2.ps1).

**Ganho**

O título passa a dizer o que o teste verifica e, opcionalmente, ganha-se prova real de consumo único sob concorrência.

**Risco / cuidados da correção**

Nenhum na renomeação. O caso nativo é aditivo.

---

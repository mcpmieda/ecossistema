# Entra Maintenance via GitHub OIDC

## Objetivo

A identidade **Ecossistema Maintenance - GitHub OIDC** é separada de Operations e existe somente para manutenção delimitada dos App Registrations técnicos do Ecossistema: Web, Graph Backend e, quando existir, Contas ([`CONTAS.md`](CONTAS.md)).

A fase A é um **dry-run sem mutação**. Ela não cria, altera ou remove certificados, owners, permissões ou applications.

## Menor privilégio

Permissão Microsoft Graph **Application** permitida:

- `Application.ReadWrite.OwnedBy`
- ID: `18a4783c-866b-4cc7-a460-3d5e5662c884`

Não conceder:

- `Application.ReadWrite.All`;
- `Directory.ReadWrite.All`;
- `Directory.Read.All`;
- permissões de administração de app-role assignments.

O dry-run lê os app-role assignments da própria identidade e falha fechado se houver qualquer application permission além de `Application.ReadWrite.OwnedBy`.

## Ownership permitido

O service principal Maintenance deve ser owner **somente** destes application objects:

- Web: `0fcc9402-26bb-4c9d-9ccd-eb4f625cf278`;
- Graph: `2d04bd2b-3ef5-4ac6-bd2e-11885a5b3401`.

- Contas (#1744), só depois de criado: o ID da variável `CONTAS_APPLICATION_OBJECT_ID` ([`CONTAS.md`](CONTAS.md)).

O dry-run consulta `ownedObjects` e exige exatamente esses IDs: dois sem a variável, três com ela. Ownership ausente ou adicional é erro.

## GitHub OIDC

Não criar client secret.

Issuer:

`https://token.actions.githubusercontent.com`

Audience:

`api://AzureADTokenExchange`

O job usa o GitHub Environment `maintenance`. Para este repositório, o subject imutável esperado é:

`repo:mcpmieda@268288370/ecossistema@1345061518:environment:maintenance`

O subject inclui o **nome** do repositório. Depois que o repositório foi renomeado de `ecossistema-escola` para `ecossistema`, a troca OIDC passou a falhar (401) até a credencial federada ser atualizada com o nome novo (os IDs não mudam).

O workflow também falha se não estiver executando sobre `refs/heads/main`.

## GitHub Environment

Criar o environment `maintenance` antes da primeira execução real.

Configuração esperada:

- permitir deploy somente da branch `main`;
- não exigir revisão manual: a troca automática pararia esperando por ela;
- não armazenar private key de certificado como secret permanente do job.

Repository Variable adicional:

- `ENTRA_MAINTENANCE_CLIENT_ID` = Client ID do App Registration Maintenance.

As variáveis `ENTRA_TENANT_ID`, `WEB_APPLICATION_OBJECT_ID` e `GRAPH_APPLICATION_OBJECT_ID` já são reutilizadas.

## Fase A — dry-run

O workflow `.github/workflows/entra-maintenance.yml`, à mão ou aos domingos:

1. obtém assertion OIDC do GitHub;
2. troca por token Graph de curta duração;
3. confirma que a identidade tem somente `Application.ReadWrite.OwnedBy`;
4. confirma ownership exatamente de Web e Graph;
5. inventaria certificados atuais sem publicar bytes do certificado ou private keys;
6. publica apenas contagens e status sanitizados.

Nenhum método Graph de escrita é usado pelo planner.

## Fase B — rotação A/B

Somente depois de um dry-run real verde.

O runtime existente será reutilizado:

- `WEB_CREDENTIAL_A` / `WEB_CREDENTIAL_B`;
- `GRAPH_CREDENTIAL_A` / `GRAPH_CREDENTIAL_B`;
- seleção do slot mais novo por `createdAt`;
- validação de Web por slot exato;
- validação de Graph por slot exato.

Antes do apply, o dry-run também informa apenas um booleano sanitizado por alvo indicando se o material público dos certificados atuais está disponível para preservação integral. Nenhum byte de certificado é publicado no GitHub.

A implementação de apply deve gerar a nova chave somente no job protegido, adicionar o certificado público preservando certificados válidos existentes, gravar a credencial privada no slot inativo do runtime, provar o slot exato sem fallback e manter o certificado anterior durante a janela de rollback.

## Fase B — apply protegido

O workflow manual passou a oferecer três operações no environment `maintenance`:

- `dry-run`: somente leitura;
- `rotate`: adiciona um novo certificado no slot atualmente inativo, prova autenticação real usando exatamente esse slot, grava a mesma credencial no secret Pages correspondente e dispara o workflow oficial `Deploy Cloudflare Pages` sobre a mesma `main`;
- `finalize`: somente depois de existir deploy `workflow_dispatch` verde posterior ao novo certificado; remove apenas o certificado antigo do mesmo slot e mantém o certificado novo mais o certificado do slot oposto para rollback.

Invariantes do apply:

1. somente os Application Objects oficiais (Web, Graph e, quando existir, Contas) podem ser alvo;
2. `rotate` exige exatamente dois certificados atuais, um A e um B, sem client secret;
3. o slot solicitado precisa ser o inativo segundo `startDateTime`; tentar girar o slot ativo falha fechado;
4. todo certificado atual precisa ter material público legível antes do PATCH;
5. o PATCH envia os certificados atuais junto com o novo para não substituir a coleção por engano;
6. a private key nova existe apenas no runner e no secret Pages do slot selecionado;
7. antes de gravar o secret, o workflow confere a credencial com a mesma regra do parser de produção (um teste compara os dois) e prova o novo slot contra o Entra sem fallback; a prova é o token emitido para o certificado novo. O `keyId` gravado na credencial vale só no momento da criação: cada PATCH que preserva certificados faz o Graph atribuir `keyId` novos, e o runtime só confere o formato;
8. se a prova exata ou a gravação do secret falhar, o certificado recém-adicionado é removido automaticamente;
9. depois que o secret foi gravado, falhas posteriores não removem o novo certificado automaticamente, preservando recovery;
10. publicação usa somente o workflow oficial de produção, preservando os gates/proveniência da `main`;
11. `finalize` exige prova de deploy oficial verde posterior ao certificado novo.

Executar uma rotação por alvo por vez: `rotate` → conferir run/deploy → `finalize` → próximo alvo. O slot a girar é o mais antigo dos dois; nenhum merge na `main` até o `finalize` terminar.

### Prazo e aviso

Cada certificado vale 180 dias, e o servidor usa o mais novo do alvo. Vencidos os dois do Web, ninguém entra no Centro nem no Portal do Professor. A auditoria diária só anota "vence em breve" no resumo de uma execução verde do GitHub, que ninguém da escola vê; por isso a **Saúde do Centro** mostra até quando vale o primeiro alvo a vencer (cartão "Chaves da Microsoft") e fica amarela 45 dias antes e vermelha 10 dias antes, na página e no ponto da coluna lateral (responsável, 31/12/2026).

### Troca automática (BN-DEC-181)

Aos domingos, às 4h20, o mesmo workflow lê os prazos. Se o certificado mais antigo de algum alvo vence em até 60 dias, ele faz sozinho o `rotate` e o `finalize` do que vence primeiro, pelos mesmos passos e provas da troca à mão, um por semana (`scripts/entra/maintenance-due.ts`). Se falhar, tenta de novo no domingo seguinte. Com uma troca anterior pela metade, não faz nada e falha, até alguém olhar.

Ela não acontece em dois casos, e aí quem avisa é o cartão da Saúde: o GitHub desliga os agendamentos de um repositório público parado há 60 dias, e a publicação usa os arquivos testados da última PR, guardados por 90 dias. Para parar a troca automática: GitHub › Actions › Entra Maintenance › Disable workflow.

## Reparo de certificado órfão

Se uma rotação falhar depois de adicionar o novo certificado ao Entra, mas antes de gravar o secret Pages, use `repair-orphan` antes de qualquer nova tentativa de `rotate`.

O reparo falha fechado e só remove o certificado mais novo do slot selecionado quando todas as condições abaixo são verdadeiras:

- o alvo possui exatamente 3 certificados;
- existem exatamente 2 certificados no slot selecionado e 1 no slot oposto;
- o candidato mais novo tem menos de 24 horas;
- não existe marcador `entra-pages-secret-written-<alvo>-<slot>` (artefato que a rotação publica logo depois de gravar o secret Pages) criado após esse candidato;
- não existe deploy manual de produção concluído com sucesso após a criação desse candidato;
- a identidade Maintenance continua restrita aos Application Objects oficiais e a `Application.ReadWrite.OwnedBy`.

Depois da remoção, o workflow relê o Entra e exige retorno a exatamente 2 certificados sem password credentials. O reparo não altera secret Pages e não executa deploy.

Se o secret Pages já foi gravado (a rotação falhou no Worker notas, no deploy ou foi interrompida depois da gravação), não use `repair-orphan`: rode o deploy oficial e depois `finalize`.

O rollback automático da operação `rotate` tenta a remoção do certificado novo até 3 vezes. Se ainda assim falhar, o job emite somente um aviso sanitizado e exige `repair-orphan` antes da próxima rotação.

# Ficha individual do aluno — plano

Estado: planejamento aprovado pelo responsável em 04/12/2026. Nenhum código alterado ainda.

A ficha individual da planilha antiga do Banco de Notas serve só de inspiração de uso. Nenhuma fórmula, macro ou lógica da planilha é copiada para o Ecossistema.

## Objetivo

Nova área **Ficha** no Banco de Notas, posicionada imediatamente antes de **Conselho**. Nela a secretaria filtra alunos por turma e situação, confere a ficha na tela e imprime uma ficha ou um lote inteiro (uma ficha por página), de forma rápida, barata e simples.

## Tela

1. **Filtros**
   - Turma: `Select`/`ComboBox` HeroUI, com a opção "Todas as turmas".
   - Situações: pílulas selecionáveis (`TagGroup`/`Chip`), cada uma com a contagem de alunos.
     - Sempre visíveis, nesta ordem: Em curso, Aprovado direto, Aprovado pela recuperação, Aprovado pelo conselho, Reprovado, Reprovado por falta/não comparecimento, Transferido.
     - Em "Mais": situações menos usadas (ex.: Assistido).
     - Remanejamentos ("Foi para…") não entram.
   - Sem botão de pesquisar: a lista responde na hora.
2. **Lista de alunos**: busca por nome (`SearchField`), caixas para incluir ou tirar alunos do lote, foto e situação em cada linha.
3. **Prévia**: a ficha do aluno selecionado em formato de folha A4, com setas ◀ ▶ (e teclado) para navegar pela lista filtrada.
4. **Impressão**: seletor `ToggleButtonGroup` "Uma ficha / Lote", botão de imprimir, `ProgressBar` durante a geração do lote e `Toast` "PDF pronto".

Visual: componentes HeroUI v3 do shell existente, com acabamento caprichado (cartões, pílulas com contagem, transições suaves). Sem textos explicativos além do necessário à operação (AGENTS.md, "Textos nas interfaces").

## Conteúdo da ficha

- Cabeçalho: escola, segmento e ano letivo.
- Aluno: foto, nome, turma, número, nascimento, naturalidade, filiação e endereço.
- Quadro anual por disciplina: notas por trimestre, total, recuperação, nota final e faltas.
- Situação final.
- Rodapé: local, data e assinatura.

## Dados

- **Notas, totais, recuperação, nota final, faltas e situação**: lidos dos read models que já alimentam Desempenho e Conselho. A ficha não cria cálculo próprio: uma regra acadêmica existe em um único núcleo.
- **Filiação, naturalidade e endereço**: hoje não existem no sistema. O Coletor, que já lê o Smecel, passa a enviar esses três campos por aluno. O dado fica com a mesma proteção dos demais dados pessoais (autorização no servidor, acesso só pela área da Ficha) e nunca entra em código, fixtures, logs ou capturas. Enquanto o Coletor não envia, os campos saem em branco, sem impedir a impressão.
- **Foto**: a mesma foto aprovada já usada no Portal e no Banco, com o carregamento rápido descrito no estudo das fotos (comentário desta PR). Aluno sem foto mostra as iniciais.

## Impressão

- PDF gerado no navegador com `pdf-lib`, já usado pelo Desempenho. Sem dependência nova e sem custo de servidor.
- Lote: uma ficha por página A4, na ordem da lista, com a foto embutida.
- Ficha única: o mesmo gerador, com uma página.

## Etapas

1. Coletor: ler e enviar filiação, naturalidade e endereço; contrato e persistência mínimos no servidor.
2. Área Ficha: registro no shell antes de Conselho, filtros, contagens e lista.
3. Prévia e navegação ◀ ▶.
4. PDF individual e em lote.
5. Integração, publicação e teste real com uma turma pelo responsável.

## Fora do escopo

- Copiar fórmulas, macros ou estrutura da planilha.
- Novo cálculo de nota, média ou situação.

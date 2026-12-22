# Contexto acadêmico — modelo simplificado

## Fonte atual

Ano é explícito em toda leitura e escrita do Banco. O relógio, com o calendário do ADM (`server/gradebook/application/school-year-v1.ts`, BN-DEC-131), diz três coisas: em que ano o Centro abre, de que ano são as turmas da Biblioteca e, de 2027 em diante, o dia em que os números da chamada param de mudar. `gradebook.ano_letivo` usa o próprio ano como chave, com `minimo_aprovacao`, `max_componentes_conselho` (0 desliga o limite), `max_recuperacoes_regimento` e `bloquear_conselho_anterior` (BN-DEC-070), editados em Banco de notas → Configurações. Cadastro mestre, turmas, professores, disciplinas, pessoas e vínculos pertencem ao ano e são relacionados por chaves/FKs.

`aluno_id` não é matrícula interanual universal: a pessoa é `student_uid`, a mesma em todos os anos. Uma pessoa pode ter vários vínculos no mesmo ano; `FOI_PARA` não é vínculo corrente. Não unificar anos por nome (quem reconhece a pessoa é a Conciliação) nem reutilizar número para outra pessoa no mesmo vínculo.

## Leitura e resultado

O resultado anual sai de `src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts`, chamado por `server/gradebook/application/read-models/performance/relational-performance-v2.ts` (Desempenho e Conselho) e por `server/student-portal/academic/academic-reader-v1.ts` (Portal), a partir do vínculo corrente, das ofertas da turma, dos fatos do componente e da decisão formal. Cálculo e deliberação continuam separados; `conselho_anterior` desconhecido não vira falso automaticamente. A precedência de situação atual não depende de preencher todas as ofertas.

O núcleo simplificado resolve composição, arredondamento, REC e resultado anual conforme as regras aprovadas na #613. Referências AM/U são comparadas, não somadas à nota. Nenhuma interface escolhe perfil/autoridade localmente.

## Compatibilidade ainda pendente

As interfaces de entidade V1 (`AcademicYearV1` e demais) foram retiradas em 30/11/2026 por não terem consumidor; perfis/versionamentos e catálogo em `academic_years`/`academic_year_versions`/`academic_year_configuration_versions` não são a representação persistida do schema simplificado.

Não fabricar escola, matrícula, versão de configuração, situação ou data ausentes para caber no contrato V1. O histórico de alterações/configurações aprovado deve ser preservado por contrato mínimo, e emissões antigas não podem ser reinterpretadas silenciosamente.

A autoridade dos consumidores é `imported-source`. A #347 controla o aceite acadêmico por consumidor/escopo; este documento não ativa autoridade.

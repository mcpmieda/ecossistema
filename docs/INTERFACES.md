# Telas: regras de todo o Ecossistema

Vale para o Centro, o Banco de Notas, o Portal do Aluno, o Portal do Professor, a Biblioteca e o celular do professor no Conselho, em correções e em telas novas. Complementa o [`AGENTS.md`](../AGENTS.md).

## Textos

Orientação do responsável em 18/09/2026, registrada na #846.

- Não acrescente às telas comentários explicativos, justificativas técnicas, notas sobre correções ou detalhes internos de cálculo, salvo quando absolutamente necessários para compreender ou executar a tarefa com segurança. Não troque um comentário removido por outro texto, tooltip ou aviso não solicitado.
- Mantenha só textos úteis à operação: rótulos, resultados, estados e mensagens indispensáveis. Preserve acessibilidade, avisos de erro, conflito, indisponibilidade, segurança e perda de dados, e confirmações de ações críticas; não os remova em bloco.
- Razões técnicas, fórmulas, evidências e histórico vão para issues, PRs e documentação. Na revisão do diff, confira se cada texto visível novo é mesmo necessário.

## Desenho

- **HeroUI React v3** é o sistema visual de todas as telas.
- **Mudou o visual do Portal do Professor? Mude também a página viva** (responsável, 31/12/2026, BN-DEC-194): as respostas do robô sem tela própria são desenhadas na hora em `src/teachers/home/living/`, e por isso não aparecem no menu. Ela usa o palco da página Hoje (`stage.css`), as cores de `shell.css` e o `Face`; não copie nada disso para dentro dela. Terminado o redesenho, faça as perguntas de exemplo de [`docs/teachers/README.md`](teachers/README.md), "Página viva", e confira no celular e no computador. O mesmo vale para a página que a IA desenha (BN-DEC-228), em `src/teachers/home/composed/`.
- **Alinhamento** (06/12/2026, BN-DEC-060): controles empilhados dividem as mesmas colunas e bordas; prefira grades com número par de colunas, para o meio coincidir. Meça as bordas no navegador em larguras diferentes, inclusive celular, antes de entregar.
- **Carregamento parado:** barra, aviso ou esqueleto de leitura nunca empurra nem mexe no que já está na tela (sobreposição ou espaço reservado). Recarga silenciosa não mostra indicador.
- **Pé da tela no celular** (responsável, 29/12/2026): menu, botões e gavetas que terminam no pé sobem o espaço que o telefone reserva para a barra dele (`env(safe-area-inset-bottom)`). Uma página que abre em 90% divide esse valor por 0,9, como o `--under` do Portal do Professor. Confira com a barra simulada (`Emulation.setSafeAreaInsetsOverride`, 34 px no iPhone e 24 no Android). No alto é o mesmo, com `env(safe-area-inset-top)`: o `--over` do Portal do Professor.
- **O toque vale na hora** (01/01/2027): página com escala inicial abaixo de 1 faz o Chrome do Android esperar 0,3 s depois de cada toque, para ver se vem outro (zoom). Por isso a raiz do Portal do Professor tem `touch-action: manipulation`; o zoom de dois dedos continua.
- **Campo e botão no toque, no Centro** (01/01/2027): todo campo tem letra de 16 px quando o aparelho é de toque, por uma regra só em `src/styles.css`; menor que isso, o iPhone dá zoom sozinho. O Portal do Professor tem a dele em `src/teachers/teachers.css` (`--typed`): como a página abre em 90%, ali são 17,8 px. Não dê tamanho de toque a um campo na folha de cada tela. Botão e guia ficam com 44 px de altura (`@media (pointer: coarse)`), e cor de mouse em cima só dentro de `@media (hover: hover)`, senão fica presa depois do toque.

## Foto de aluno no Centro

A foto aparece junto com a linha (BN-DEC-054). Use sempre `LinkedStudentPhotoAvatarV1`, que guarda os avatares no navegador da pessoa conectada e só pergunta ao servidor se mudaram. Não crie outro carregamento de foto nem tire a limpeza ao sair. O Portal do Professor usa a mesma guarda (`openPhotoStoreV1`).

## Estilos e a política de segurança (CSP)

- A CSP está em cinco lugares, que mudam juntos: `workers/student-portal/edge/[[path]].ts`, `workers/student-portal/build-edge.mjs` (`ASSET_CSP_V1`, assets do Portal), `public/_headers`, `server/http/security.ts` e `shared/public-demo-control-v1.ts` (`PUBLIC_DEMO_SECURITY_HEADERS_V1`, demo pública).
- Ela usa `style-src 'self'` mais a hash sha256 de cada um dos dois `<style>` que o React Aria injeta: o dos elementos pressionáveis e, no iPhone com uma janela aberta, o que impede a página de trás de rolar. Nunca `unsafe-inline`.
- Estilos e scripts embutidos são bloqueados em produção, e **a prévia local não aplica a CSP**. Quando uma biblioteca injeta `<style>` (ex.: `input-otp`), copie as regras para o CSS do próprio módulo.
- Modelo 3D (glTF) com imagens dentro do arquivo: carregue-as com `TextureLoader`, como em `src/teachers/home/school-scene.ts`. O padrão do `three` busca `blob:`, que o `connect-src` recusa, e em produção o modelo sai branco.
- Ao atualizar o `react-aria` ou mexer em `style-src`, o teste `tests/frontend-security/react-aria-style-csp.test.ts` indica as hashes novas.

## Imagens geradas no navegador

`canvas.toBlob` e `OffscreenCanvas.convertToBlob` em **PNG ou JPEG** entregam o resultado com cerca de 1 s de atraso, mesmo com a página ociosa (medido em 26/09/2026; WebP não é afetado). Em laços, como lotes de cartões e páginas de PDF, isso vira dezenas de segundos: codifique com `canvas.toDataURL` síncrono, como em `src/features/student-portal-admin/credentials/canvas-encode-v1.ts`.

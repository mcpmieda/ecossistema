/** What a refused request of the frequency says. */
export const frequencyErrorsV2: Record<string, string> = {
  unauthenticated: 'Sessão expirada. Entre novamente.',
  forbidden: 'Você não tem acesso à frequência.',
  'not-authorized': 'Sessão expirada ou sem autorização. Entre novamente para conferir o acesso.',
  'revision-conflict':
    'Outra pessoa alterou estes dados. Atualize e confira antes de salvar novamente.',
  unavailable: 'Frequência indisponível. Tente atualizar novamente.',
  'invalid-request': 'Confira os campos antes de continuar.',
  'lease-busy': 'Há uma coleta em andamento. Tente novamente depois.',
  'lease-fenced': 'A coleta foi substituída. Atualize os dados.',
  paused: 'A coleta escolar está pausada.',
  'year-closed': 'Este ano não está em leitura agora.',
  'source-invalid': 'A fonte precisa de conferência.',
  'identity-review': 'Há alunos aguardando conciliação.',
};
/** What each failure of a collection is called, the server's codes and the Coletor's. */
export const frequencyFailureCodesV2: Record<string, string> = {
  ...frequencyErrorsV2,
  unavailable: 'Serviço indisponível',
  'source-invalid': 'Dados recusados',
  'identity-review': 'Turma ou aluno sem conciliação',
  'revision-conflict': 'Dados alterados por outra operação',
  'lease-fenced': 'Coleta substituída',
  'not-authorized': 'Acesso negado',
  'invalid-request': 'Pedido inválido',
  SOURCE_LOGIN_REQUIRED: 'Smecel desconectado',
  SOURCE_CLASS_UNAVAILABLE: 'Turma ausente na lista do Smecel',
  SOURCE_CLASS_AMBIGUOUS: 'Turma sem ligação no Centro',
  CLASS_RECONCILIATION_REQUIRED: 'Turma sem ligação no Centro',
  // Health checks of the nightly evidence pruning (migrations/attendance/0009).
  EVIDENCE_WITHOUT_ORIGIN: 'Falta sem registro de origem',
  EVIDENCE_UNPROVEN: 'Falta só em ficha sem aula',
  CENTER_CLASSES_REQUIRED: 'Lista de alunos não importada',
  NO_SELECTED_CLASSES: 'Nenhuma turma selecionada no computador',
  PROTECTED_STORAGE_UNAVAILABLE: 'Proteção de dados do Windows indisponível',
  PROTECTED_STORAGE_LIMIT: 'Fila de envio cheia',
  LEASE_FENCED: 'Coleta substituída',
  REVISION_CONFLICT: 'Lote pendente desatualizado',
  SOURCE_INVALID: 'Diário recusado',
  IDENTITY_REVIEW: 'Turma ou aluno sem conciliação',
  UNAVAILABLE: 'Sem conexão com o Centro',
};

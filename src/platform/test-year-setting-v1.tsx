import { useEffect, useRef, useState } from 'react';
import { Alert, AlertDialog, Button, Card, Chip, Spinner } from '@heroui/react';
import { FlaskConical, RotateCcw, Trash2 } from 'lucide-react';
import {
  TEST_YEAR_PARAMETER_V1,
  type TestYearOperationV1,
  type TestYearV1,
} from '../../shared/test-year-v1';
import {
  isInTestYearV1,
  openTestYearV1,
  requestTestYearV1,
} from '../shared/test-year/test-year-v1';
import { useGradebookYear } from './gradebook-year-context';

const isReadyV1 = (testYear: TestYearV1) => testYear.done === testYear.steps;
const QUESTIONS_V1 = {
  create: {
    title: 'Criar o ano de teste de novo?',
    text: 'O que foi feito no teste sai, e ele volta a ser uma cópia de como a escola está agora.',
    action: 'Criar de novo',
    variant: 'primary',
  },
  remove: {
    title: 'Excluir o ano de teste?',
    text: 'Tudo o que foi feito no teste sai, e não há como desfazer. O ano de verdade não muda.',
    action: 'Excluir',
    variant: 'danger',
  },
} as const;
type QuestionV1 = keyof typeof QUESTIONS_V1;

/** The copy there is, for as long as this screen is open, and what can be asked of it. */
function useTestYearV1() {
  const refreshYears = useGradebookYear()?.refreshYears;
  const [testYear, setTestYear] = useState<TestYearV1 | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const isHere = useRef(true);
  const show = (found: TestYearV1 | null | undefined) => {
    if (!isHere.current) return;
    if (found !== undefined) setTestYear(found);
    setFailed(found === undefined);
  };
  useEffect(() => {
    isHere.current = true;
    void requestTestYearV1().then(show);
    return () => {
      isHere.current = false;
    };
  }, []);
  /** Asks for one thing and, for a copy, goes on until it is ready or the school does not answer. */
  const run = async (first: TestYearOperationV1) => {
    setBusy(true);
    setFailed(false);
    let found = await requestTestYearV1(first);
    while (found && !isReadyV1(found) && isHere.current) {
      setTestYear(found);
      found = await requestTestYearV1('continue');
    }
    show(found);
    setBusy(false);
    // The one that was open is no more.
    if (isInTestYearV1 && first !== 'continue') openTestYearV1(found?.weeks ?? null);
    else await refreshYears?.();
  };
  return { testYear, busy, failed, run };
}

/** Configurações › Ano de teste (BN-DEC-187): makes the copy of the year, opens it and deletes it. */
export function TestYearSettingV1() {
  const { testYear, busy, failed, run } = useTestYearV1();
  const [asked, setAsked] = useState<QuestionV1 | null>(null);
  const ready = testYear && isReadyV1(testYear) ? testYear : null;
  return (
    <Card variant="default" className="mb-5 overflow-hidden">
      <Card.Header className="border-b border-border/60">
        <div className="flex w-full flex-wrap items-center gap-3">
          <Card.Title>Ano de teste</Card.Title>
          {ready ? (
            <Chip size="sm" color="warning" variant="soft">
              <Chip.Label>{ready.year} teste</Chip.Label>
            </Chip>
          ) : null}
        </div>
      </Card.Header>
      <Card.Content className="grid gap-4 p-5 sm:p-6">
        {testYear === undefined && !failed ? (
          <div className="grid min-h-14 place-items-center">
            <Spinner size="sm" aria-label="Procurando o ano de teste" />
          </div>
        ) : null}
        {testYear === null ? (
          <p className="text-sm text-muted">
            Uma cópia do ano, com os alunos reais e o 3º trimestre em aberto, para treinar e
            conferir tudo. Nada do que for feito nela muda o ano de verdade.
          </p>
        ) : null}
        {testYear && !ready ? <ProgressV1 testYear={testYear} busy={busy} /> : null}
        {ready ? <WhereV1 weeks={ready.weeks} /> : null}
        {failed ? (
          <Alert status="danger" role="alert">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>Não deu certo agora. Tente de novo.</Alert.Title>
            </Alert.Content>
          </Alert>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {testYear ? (
            <ActionsV1 testYear={testYear} busy={busy} onAsk={setAsked} onContinue={run} />
          ) : null}
          {testYear === null || (testYear === undefined && failed) ? (
            <Button isPending={busy} onPress={() => void run('create')}>
              <FlaskConical className="size-4" aria-hidden="true" />
              Criar ano de teste
            </Button>
          ) : null}
        </div>
      </Card.Content>
      {asked ? (
        <AskedV1
          question={QUESTIONS_V1[asked]}
          onClose={() => setAsked(null)}
          onYes={() => {
            setAsked(null);
            void run(asked);
          }}
        />
      ) : null}
    </Card>
  );
}

function ProgressV1({ testYear, busy }: Readonly<{ testYear: TestYearV1; busy: boolean }>) {
  return (
    <output className="flex items-center gap-3 text-sm text-muted">
      {busy ? <Spinner size="sm" aria-hidden /> : null}
      {busy ? 'Preparando' : 'Parou em'} {testYear.done} de {testYear.steps} passos
    </output>
  );
}

/** What can be done with the copy there is. */
function ActionsV1({
  testYear,
  busy,
  onAsk,
  onContinue,
}: Readonly<{
  testYear: TestYearV1;
  busy: boolean;
  onAsk: (question: QuestionV1) => void;
  onContinue: (operation: 'continue') => Promise<void>;
}>) {
  if (busy) return null;
  return (
    <>
      {isReadyV1(testYear) ? null : (
        <Button onPress={() => void onContinue('continue')}>Continuar</Button>
      )}
      {isReadyV1(testYear) && !isInTestYearV1 ? (
        <Button onPress={() => openTestYearV1(testYear.weeks)}>
          <FlaskConical className="size-4" aria-hidden="true" />
          Abrir {testYear.year} teste
        </Button>
      ) : null}
      <Button variant="secondary" onPress={() => onAsk('create')}>
        <RotateCcw className="size-4" aria-hidden="true" />
        Criar de novo
      </Button>
      <Button variant="ghost" onPress={() => onAsk('remove')}>
        <Trash2 className="size-4" aria-hidden="true" />
        Excluir
      </Button>
    </>
  );
}

function AskedV1({
  question,
  onClose,
  onYes,
}: Readonly<{
  question: (typeof QUESTIONS_V1)[QuestionV1];
  onClose: () => void;
  onYes: () => void;
}>) {
  return (
    <AlertDialog.Backdrop isOpen onOpenChange={(open) => (open ? undefined : onClose())}>
      <AlertDialog.Container size="md" placement="center">
        <AlertDialog.Dialog>
          <AlertDialog.Header>
            <AlertDialog.Heading>{question.title}</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body>{question.text}</AlertDialog.Body>
          <AlertDialog.Footer>
            <Button autoFocus variant="secondary" onPress={onClose}>
              Cancelar
            </Button>
            <Button variant={question.variant} onPress={onYes}>
              {question.action}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}

/** How each one gets to it. */
function WhereV1({ weeks }: Readonly<{ weeks: number }>) {
  const student = `aluno.escolaieda.com/?${TEST_YEAR_PARAMETER_V1}=${weeks}`;
  return (
    <ul className="grid list-disc gap-1 pl-5 text-sm text-muted">
      <li>No Centro: escolha o teste no ano, no alto da tela. Cada aba tem o seu.</li>
      <li>
        Professores: dentro do teste, abra o portal e libere cada um no Painel. Quem não tem acesso
        ao de verdade entra direto nele.
      </li>
      <li>
        Portal do Aluno:{' '}
        <a
          className="text-foreground underline"
          href={`https://${student}`}
          target="_blank"
          rel="noreferrer"
        >
          {student}
        </a>
      </li>
      <li>Fotos podem entrar; as da escola nunca saem. OneDrive, contas e grupos ficam de fora.</li>
    </ul>
  );
}

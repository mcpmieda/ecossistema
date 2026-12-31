import { useEffect, useRef, useState } from 'react';
import { Alert, AlertDialog, Button, Card, Chip, Spinner } from '@heroui/react';
import { FlaskConical, RotateCcw, Trash2 } from 'lucide-react';
import type { TestYearOperationV1, TestYearV1 } from '../../shared/test-year-v1';
import { TEST_YEAR_PARAMETER_V1 } from '../../shared/test-year-v1';
import {
  isInTestYearV1,
  openTestYearV1,
  requestTestYearV1,
} from '../shared/test-year/test-year-v1';
import { useGradebookYear } from './gradebook-year-context';

const isReadyV1 = (testYear: TestYearV1) => testYear.done === testYear.steps;
const ASKED_V1 = {
  create: {
    title: 'Criar o ano de teste de novo?',
    text: 'O que foi feito no teste sai, e ele volta a ser uma cópia de como a escola está agora.',
    action: 'Criar de novo',
  },
  remove: {
    title: 'Excluir o ano de teste?',
    text: 'Tudo o que foi feito no teste sai, e não há como desfazer. O ano de verdade não muda.',
    action: 'Excluir',
  },
} as const;

/** Configurações › Ano de teste (BN-DEC-187): makes the copy of the year, opens it and deletes it. */
export function TestYearSettingV1() {
  const refreshYears = useGradebookYear()?.refreshYears;
  const [testYear, setTestYear] = useState<TestYearV1 | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [asked, setAsked] = useState<keyof typeof ASKED_V1 | null>(null);
  const isHere = useRef(true);
  useEffect(() => {
    isHere.current = true;
    void requestTestYearV1().then((found) => {
      if (!isHere.current) return;
      setTestYear(found);
      setFailed(found === undefined);
    });
    return () => {
      isHere.current = false;
    };
  }, []);

  /** Asks for one thing and, for a copy, goes on until it is ready or the school does not answer. */
  async function run(first: TestYearOperationV1) {
    setAsked(null);
    setBusy(true);
    setFailed(false);
    let found = await requestTestYearV1(first);
    while (found && !isReadyV1(found) && isHere.current) {
      setTestYear(found);
      found = await requestTestYearV1('continue');
    }
    if (!isHere.current) return;
    if (found !== undefined) setTestYear(found);
    setFailed(found === undefined);
    setBusy(false);
    // The one that was open is no more.
    if (isInTestYearV1 && first !== 'continue') return openTestYearV1(found?.weeks ?? null);
    await refreshYears?.();
  }

  const question = asked && ASKED_V1[asked];
  return (
    <Card variant="default" className="mb-5 overflow-hidden">
      <Card.Header className="border-b border-border/60">
        <div className="flex w-full flex-wrap items-center gap-3">
          <Card.Title>Ano de teste</Card.Title>
          {testYear && isReadyV1(testYear) ? (
            <Chip size="sm" color="warning" variant="soft">
              <Chip.Label>{testYear.year} teste</Chip.Label>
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
        {testYear && !isReadyV1(testYear) ? (
          <p className="flex items-center gap-3 text-sm text-muted" role="status">
            {busy ? <Spinner size="sm" aria-hidden /> : null}
            {busy ? 'Preparando' : 'Parou em'} {testYear.done} de {testYear.steps} passos
          </p>
        ) : null}
        {testYear && isReadyV1(testYear) ? <WhereV1 weeks={testYear.weeks} /> : null}
        {failed ? (
          <Alert status="danger" role="alert">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>Não deu certo agora. Tente de novo.</Alert.Title>
            </Alert.Content>
          </Alert>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {testYear && isReadyV1(testYear) && !isInTestYearV1 ? (
            <Button isDisabled={busy} onPress={() => openTestYearV1(testYear.weeks)}>
              <FlaskConical className="size-4" aria-hidden="true" />
              Abrir {testYear.year} teste
            </Button>
          ) : null}
          {testYear && !isReadyV1(testYear) && !busy ? (
            <Button onPress={() => void run('continue')}>Continuar</Button>
          ) : null}
          {testYear === null || (testYear === undefined && failed) ? (
            <Button isPending={busy} onPress={() => void run('create')}>
              <FlaskConical className="size-4" aria-hidden="true" />
              Criar ano de teste
            </Button>
          ) : null}
          {testYear && !busy ? (
            <>
              <Button variant="secondary" onPress={() => setAsked('create')}>
                <RotateCcw className="size-4" aria-hidden="true" />
                Criar de novo
              </Button>
              <Button variant="ghost" onPress={() => setAsked('remove')}>
                <Trash2 className="size-4" aria-hidden="true" />
                Excluir
              </Button>
            </>
          ) : null}
        </div>
      </Card.Content>
      {question ? (
        <AlertDialog.Backdrop isOpen onOpenChange={(open) => (open ? undefined : setAsked(null))}>
          <AlertDialog.Container size="md" placement="center">
            <AlertDialog.Dialog>
              <AlertDialog.Header>
                <AlertDialog.Heading>{question.title}</AlertDialog.Heading>
              </AlertDialog.Header>
              <AlertDialog.Body>{question.text}</AlertDialog.Body>
              <AlertDialog.Footer>
                <Button autoFocus variant="secondary" onPress={() => setAsked(null)}>
                  Cancelar
                </Button>
                <Button
                  variant={asked === 'remove' ? 'danger' : 'primary'}
                  onPress={() => void run(asked!)}
                >
                  {question.action}
                </Button>
              </AlertDialog.Footer>
            </AlertDialog.Dialog>
          </AlertDialog.Container>
        </AlertDialog.Backdrop>
      ) : null}
    </Card>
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

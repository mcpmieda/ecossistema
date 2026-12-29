import { Button, Input, Label, Modal, TextField } from '@heroui/react';
import { Trash2 } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import type { TeachersPortalAnswerV1 } from '../../../shared/teachers/portal-v1';
import {
  dateOf,
  longDay,
  SCHOOL,
  type ClassTerm,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { REFUSALS, saveChange } from '../server';
import { subjectName } from '../subjects';
import { DayBoxes } from './day-boxes';
import { hasStarted, short } from './standing';
import './activity.css';

const POINTS = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
/** The points a text stands for; null while it is not a number over zero. */
const pointsIn = (text: string) => {
  const value = /^\d+(,\d{0,2})?$/u.test(text) ? Number(text.replace(',', '.')) : 0;
  return value > 0 ? value : null;
};

/** What is wrong with the period, or what it says; nothing while there is no day. */
function periodOf(from: string | null | undefined, to: string | null | undefined) {
  if (from === undefined || to === undefined) return { problem: 'Esse dia não existe.' };
  if (from && to && to < from) return { problem: 'O fim vem antes do início.' };
  const [start, end] = [from ?? to, to ?? from];
  if (!start || !end) return {};
  return {
    text:
      start === end
        ? `Só no dia ${longDay(dateOf(start))}.`
        : `De ${longDay(dateOf(start))} a ${longDay(dateOf(end))}.`,
  };
}

/**
 * An activity of the teacher: what it is called, what it is worth and when it happens. One day alone
 * is the whole period. Here, and only here, is what the activities of the trimester still have to
 * give.
 */
export function ActivityDialog({
  group,
  students,
  term,
  part,
  onSaved,
  onClose,
}: Readonly<{
  group: SchoolClass;
  students: readonly Student[];
  term: ClassTerm;
  /** The one to change; without it, a new one. */
  part?: Part;
  onSaved: (parts: readonly Part[]) => void;
  onClose: () => void;
}>) {
  const [name, setName] = useState(part?.name ?? '');
  const [worth, setWorth] = useState(part?.max ? POINTS.format(part.max) : '');
  const [from, setFrom] = useState<string | null | undefined>(part?.from ?? null);
  const [to, setTo] = useState<string | null | undefined>(
    part && part.to !== part.from ? part.to : null,
  );
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  const others = term.parts.filter(({ kind, id }) => kind === 'atividade' && id !== part?.id);
  const given = others.reduce((sum, { max }) => sum + (max ?? 0), 0);
  const free = Math.round((term.activities - given) * 100) / 100;
  const max = pointsIn(worth);
  const over = max !== null && max > free;
  const left = Math.max(0, Math.round((free - (max ?? 0)) * 100) / 100);
  const period = periodOf(from, to);
  const ready = name.trim() !== '' && max !== null && !over && period.text !== undefined;
  const share = (points: number) => `${(points / term.activities) * 100}%`;

  const send = async (asked: Promise<TeachersPortalAnswerV1>) => {
    setBusy(true);
    setProblem('');
    const answer = await asked.catch(() => null);
    setBusy(false);
    if (answer?.state === 'saved') {
      onSaved(answer.parts!);
      onClose();
    } else setProblem(answer ? REFUSALS[answer.reason] : 'Sem internet. Tente de novo.');
  };
  const save = () => {
    if (!ready || busy) return;
    void send(
      saveChange({
        operation: 'activity',
        id: group.id,
        part: part?.id ?? null,
        term: term.id,
        name: name.trim(),
        max,
        from: from ?? null,
        to: to ?? null,
      }),
    );
  };
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => open || onClose()}>
      <Modal.Container size="sm" placement="center">
        <Modal.Dialog className="ac">
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>
            <Modal.Heading>{part ? 'Mudar atividade' : 'Nova atividade'}</Modal.Heading>
            <p>
              {group.label}, {subjectName(group.subject)}, {term.name}
            </p>
          </Modal.Header>
          <Modal.Body>
            <form
              id="atividade"
              onSubmit={(event) => {
                event.preventDefault();
                save();
              }}
            >
              <TextField autoFocus={!part} value={name} onChange={setName} maxLength={80}>
                <Label>Nome</Label>
                <Input placeholder="Mapa do relevo" />
              </TextField>
              <div className="ac-worth">
                <TextField
                  value={worth}
                  onChange={(text) => setWorth(text.replace('.', ',').replace(/[^\d,]/gu, ''))}
                  isInvalid={over}
                >
                  <Label>Vale</Label>
                  <Input inputMode="decimal" placeholder="0" maxLength={6} />
                </TextField>
                <div className="ac-balance" data-over={over} role="status">
                  <p>
                    {over ? 'Passou. ' : null}
                    <strong>{POINTS.format(over ? free : left)}</strong>
                    {over ? ' é o máximo agora' : ' para distribuir'}
                  </p>
                  <div aria-hidden="true">
                    {others.map(({ id, name: other, max: points }) => (
                      <i
                        key={id}
                        title={other}
                        style={{ '--share': share(points ?? 0) } as CSSProperties}
                      />
                    ))}
                    <i
                      data-this="true"
                      style={{ '--share': share(Math.min(free, max ?? 0)) } as CSSProperties}
                    />
                  </div>
                  <small>
                    {short(given)} de {short(term.activities)} pontos já têm atividade
                  </small>
                </div>
              </div>
              <div className="ac-period">
                <DayBoxes
                  label="Início"
                  year={SCHOOL.year}
                  value={from ?? null}
                  onChange={setFrom}
                />
                <DayBoxes
                  label="Fim"
                  hint="se durar mais"
                  year={SCHOOL.year}
                  value={to ?? null}
                  onChange={setTo}
                />
                <p data-problem={period.problem !== undefined} role="status">
                  {period.problem ?? period.text ?? 'Um dia só já basta.'}
                </p>
              </div>
            </form>
            {problem ? (
              <p className="ac-problem" role="alert">
                {problem}
              </p>
            ) : null}
          </Modal.Body>
          <Modal.Footer>
            {part && !hasStarted(students, part.id) ? (
              <Button
                variant="ghost"
                className="ac-drop"
                isDisabled={busy}
                onPress={() =>
                  void send(saveChange({ operation: 'drop-activity', id: group.id, part: part.id }))
                }
              >
                <Trash2 size={15} aria-hidden="true" />
                Excluir
              </Button>
            ) : null}
            <Button variant="secondary" onPress={onClose}>
              Cancelar
            </Button>
            <Button type="submit" form="atividade" isDisabled={!ready} isPending={busy}>
              {part ? 'Salvar' : 'Criar'}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

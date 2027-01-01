import './teachers-panel.css';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { Alert, Button } from '@heroui/react';
import type { TeachersPanelChangeV1, TeachersPanelV1 } from '../../../shared/teachers/panel-v1';
import { useGradebookYear } from '../../platform/gradebook-year-context';
import { GradebookYearFailureV1 } from '../../platform/gradebook-year-provider';
import { notifyLiveChangeV1 } from '../../shared/live-data/live-refresh-v1';
import { DeskLinesSkeletonV1 } from '../../shared/ui/desk-v1';
import { AgendaSection } from './agenda';
import { AssistantSection } from './assistant';
import { ClassesSection } from './classes';
import { CloudSection } from './cloud';
import { GradingSection } from './grading';
import { askPanel, PanelContext, type PanelValue, type RecordTab } from './panel-data';
import { PeopleSection } from './people';
import { TeacherRecord } from './record';
import { teachersSectionFromHash, type TeachersSection } from './sections';

const VIEWS: Record<TeachersSection, ComponentType> = {
  professores: PeopleSection,
  turmas: ClassesSection,
  lancamento: GradingSection,
  agenda: AgendaSection,
  assistente: AssistantSection,
  onedrive: CloudSection,
};

/** The Painel dos Professores: everything their portal needs from the school, in one place. */
export function TeachersPage({ section }: Readonly<{ section: string }>) {
  const scope = useGradebookYear();
  const year = scope?.year ?? null;
  const [panel, setPanel] = useState<TeachersPanelV1 | null>(null);
  const [failed, setFailed] = useState<'read' | 'save' | null>(null);
  const [busy, setBusy] = useState(false);
  const [record, setRecord] = useState<{ oid: string; tab: RecordTab } | null>(null);
  /** An answer of a year no longer on screen is left out. */
  const asked = useRef(0);
  /** What the school has, as it last said, and what it was asked: one thing after the other. */
  const kept = useRef<TeachersPanelV1 | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const ask = useCallback(
    async (change?: TeachersPanelChangeV1) => {
      if (year === null) return false;
      asked.current += 1;
      const mine = asked.current;
      setFailed(null);
      // How the robot is stands on the page at once, and nothing waits for the school to keep it.
      if (change?.operation === 'assistant') {
        const { operation: _, ...now } = change;
        setPanel((was) => was && { ...was, assistant: { ...was.assistant, ...now } });
      } else setBusy(true);
      const coming = queue.current.then(() => askPanel(year, change));
      queue.current = coming.catch(() => undefined);
      try {
        const answer = await coming;
        kept.current = answer;
        if (mine === asked.current) setPanel(answer);
        if (change) {
          notifyLiveChangeV1('gradebook');
          notifyLiveChangeV1('portal');
        }
        return true;
      } catch {
        if (change || mine === asked.current) setFailed(change ? 'save' : 'read');
        if (change && mine === asked.current) setPanel(kept.current);
        return false;
      } finally {
        if (mine === asked.current) setBusy(false);
      }
    },
    [year],
  );
  useEffect(() => {
    void ask();
  }, [ask]);
  const shown = panel?.year === year ? panel : null;
  const openRecord = useCallback<PanelValue['openRecord']>(
    (oid, tab = 'qr') => setRecord({ oid, tab }),
    [],
  );
  const value = useMemo(
    () => shown && { panel: shown, busy, change: ask, openRecord },
    [shown, busy, ask, openRecord],
  );
  const View = VIEWS[teachersSectionFromHash(`?area=${section}`)];
  return (
    <div className="tpanel">
      <GradebookYearFailureV1 />
      {failed ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>
              {failed === 'save'
                ? 'A mudança não foi salva.'
                : 'Não foi possível ler os professores.'}
            </Alert.Title>
          </Alert.Content>
          <Button size="sm" variant="secondary" onPress={() => void ask()}>
            {failed === 'save' ? 'Atualizar' : 'Tentar de novo'}
          </Button>
        </Alert>
      ) : null}
      {value ? (
        <PanelContext value={value}>
          <View />
          {record ? <TeacherRecord {...record} onClose={() => setRecord(null)} /> : null}
        </PanelContext>
      ) : null}
      {value || failed || scope?.failure ? null : <DeskLinesSkeletonV1 lines={10} />}
    </div>
  );
}

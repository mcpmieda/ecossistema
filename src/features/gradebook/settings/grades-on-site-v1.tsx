import { useEffect, useState } from 'react';
import { ClipboardPen } from 'lucide-react';
import { isReportYearV1 } from '../../../../shared/student-identity/report-year-v1';
import { DeskCardV1, DeskEmptyV1 } from '../../../shared/ui/desk-v1';
import { requestAssessmentNamesV1 } from './assessment-names-client-v1';

/** Whether the grades of a year are typed in the teachers' portal: its workbooks are not read. */
export function useGradesOnSiteV1(year: number | null, isActive = true): boolean {
  const [onSite, setOnSite] = useState<{ year: number; value: boolean } | null>(null);
  useEffect(() => {
    // The years before the list of the Smecel always had workbooks.
    if (year === null || !isReportYearV1(year) || !isActive) return;
    let gone = false;
    void requestAssessmentNamesV1({ contractVersion: 1, operation: 'read', year })
      .then((read) => {
        if (!gone && read.state === 'ready') setOnSite({ year, value: read.gradesOnSite });
      })
      .catch(() => undefined);
    return () => {
      gone = true;
    };
  }, [year, isActive]);
  return onSite !== null && onSite.year === year && onSite.value;
}

/** In the place where workbooks come in, why those of the year on screen do not. */
export function GradesOnSiteCardV1({ year }: Readonly<{ year: number }>) {
  return (
    <DeskCardV1 icon={ClipboardPen} title={`Notas de ${year}`}>
      <DeskEmptyV1 icon={ClipboardPen}>
        Os professores lançam no Portal do Professor. Planilha só entra nos anos anteriores.
      </DeskEmptyV1>
    </DeskCardV1>
  );
}

import { useRef, useState } from 'react';
import { Button } from '@heroui/react';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import type { TermIdV1 } from '../../../shared/teachers/panel-v1';
import { loadSheetJsWithRows } from '../gradebook/import/sheetjs-loader';
import { ImportNoticeV1 } from '../gradebook/import/import-notice-v1';
import { DeskCardV1, DeskChoiceV1, DeskTableV1, DeskValueV1 } from '../../shared/ui/desk-v1';
import { askSecondAssessment, usePanel } from './panel-data';
import { written } from './parts';
import { checkListV1, listRowsV1, markText, type CheckedListV1 } from './second-assessment-list';

const many = (count: number, one: string, more: string) =>
  `${written(count)} ${count === 1 ? one : more}`;

/**
 * The second assessment of the whole school at once: its list goes out of here, comes back filled in,
 * and is saved after the school saw what is new, what changes and what does not go in.
 */
export function SecondAssessment({ onSaved }: Readonly<{ onSaved: () => void }>) {
  const { panel, busy, change } = usePanel();
  const begun = panel.terms.filter(({ begun: isBegun }) => isBegun);
  const [chosen, setChosen] = useState<`${TermIdV1}`>(`${begun.at(-1)?.id ?? 1}`);
  const [working, setWorking] = useState(false);
  /** The file that was read, and what it brings. */
  const [sent, setSent] = useState<{ rows: unknown[][]; checked: CheckedListV1 } | null>(null);
  const [told, setTold] = useState<{ tone: 'success' | 'warning' | 'danger'; text: string }>();
  const picker = useRef<HTMLInputElement>(null);
  const term = begun.find(({ id }) => `${id}` === chosen);
  if (panel.source !== 'portal' || !term) return null;

  const work = async (doing: () => Promise<void>) => {
    setWorking(true);
    setTold(undefined);
    await doing().catch(() =>
      setTold({ tone: 'danger', text: 'Não deu certo. Tente de novo daqui a pouco.' }),
    );
    setWorking(false);
  };
  const download = () =>
    work(async () => {
      const [xlsx, classes] = await Promise.all([
        loadSheetJsWithRows(),
        askSecondAssessment(panel.year, term.id),
      ]);
      const rows = listRowsV1(classes);
      const sheet = xlsx.utils.aoa_to_sheet(rows);
      const widths = rows[0]!.map((_, column) => ({ wch: [7, 5, 42][column] ?? 14 }));
      const book = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(book, Object.assign(sheet, { '!cols': widths }), 'Notas');
      xlsx.writeFile(book, `${term.secondName} - ${term.id}º trimestre de ${panel.year}.xlsx`);
    });
  const check = async (rows: unknown[][]) => {
    const checked = checkListV1(await askSecondAssessment(panel.year, term.id), rows);
    setSent(checked && { rows, checked });
    if (!checked)
      setTold({ tone: 'warning', text: 'O arquivo não tem as colunas Turma, Nº e Aluno.' });
  };
  const read = (file: File) =>
    work(async () => {
      const xlsx = await loadSheetJsWithRows();
      // `raw`: what a file of plain text has stays as it is written, or "0,5" would be read as 5.
      const book = xlsx.read(await file.arrayBuffer(), { type: 'array', raw: true });
      const sheet = book.Sheets[book.SheetNames[0]!]!;
      await check(xlsx.utils.sheet_to_json(sheet, { header: 1, blankrows: true, defval: null }));
    });
  const save = ({ rows, checked: { marks } }: NonNullable<typeof sent>) =>
    work(async () => {
      if (await change({ operation: 'second-assessment', term: term.id, marks })) {
        setSent(null);
        setTold({
          tone: 'success',
          text: `${many(marks.length, 'nota gravada', 'notas gravadas')}.`,
        });
        return onSaved();
      }
      await check(rows);
      setTold({ tone: 'warning', text: 'Nada foi gravado: confira de novo o que mudou.' });
    });

  const isBusy = busy || working;
  const { marks = [], changed = [], problems = [], same = 0 } = sent?.checked ?? {};
  const counts = [
    ['success', marks.length - changed.length, 'nota nova', 'notas novas'],
    ['warning', changed.length, 'muda', 'mudam'],
    ['neutral', same, 'igual', 'iguais'],
    ['danger', problems.length, 'não entra', 'não entram'],
  ] as const;
  return (
    <DeskCardV1
      icon={FileSpreadsheet}
      title={`${term.secondName} do ${term.id}º trimestre`}
      note="Todas as turmas"
      reading={working}
      actions={
        <>
          {begun.length > 1 ? (
            <DeskChoiceV1<`${TermIdV1}`>
              label="Trimestre"
              value={chosen}
              disabled={isBusy}
              onChange={(next) => {
                setChosen(next);
                setSent(null);
                setTold(undefined);
              }}
              items={begun.map(({ id }) => ({ id: `${id}` as const, label: `${id}º tri` }))}
            />
          ) : null}
          <Button size="sm" variant="secondary" isDisabled={isBusy} onPress={() => void download()}>
            <Download size={15} aria-hidden="true" />
            Baixar lista
          </Button>
          <Button size="sm" isDisabled={isBusy} onPress={() => picker.current?.click()}>
            <Upload size={15} aria-hidden="true" />
            Enviar lista
          </Button>
          <input
            ref={picker}
            hidden
            type="file"
            accept=".xlsx,.xls"
            onChange={({ target }) => {
              const [file] = target.files ?? [];
              target.value = '';
              if (file) void read(file);
            }}
          />
        </>
      }
    >
      {told ? <ImportNoticeV1 tone={told.tone} title={told.text} /> : null}
      {sent ? (
        <>
          <div className="tpanel-sent">
            {counts.map(([tone, count, one, more]) =>
              count ? (
                <DeskValueV1 key={tone} tone={tone}>
                  {many(count, one, more)}
                </DeskValueV1>
              ) : null,
            )}
            <div className="desk-card__actions">
              <Button size="sm" variant="secondary" onPress={() => setSent(null)}>
                Cancelar
              </Button>
              {marks.length ? (
                <Button size="sm" isDisabled={isBusy} onPress={() => void save(sent)}>
                  Gravar {many(marks.length, 'nota', 'notas')}
                </Button>
              ) : null}
            </div>
          </div>
          {problems.length ? (
            <div className="tpanel-long">
              <DeskTableV1
                label="Não entram"
                region="O que não entra"
                columns={['Linha', 'Aluno', 'Não entra']}
              >
                {problems.map(({ line, who, why }) => (
                  <tr key={`${line} ${why}`} className="table__row desk-line" data-tone="danger">
                    <td className="table__cell">{line}</td>
                    <th scope="row" className="table__cell">
                      {who}
                    </th>
                    <td className="table__cell">{why}</td>
                  </tr>
                ))}
              </DeskTableV1>
            </div>
          ) : null}
          {changed.length ? (
            <div className="tpanel-long">
              <DeskTableV1
                label="Mudam"
                region="As notas que mudam"
                columns={['Aluno', 'Matéria', 'Era', 'Fica']}
              >
                {changed.map(({ who, subject, from, to }) => (
                  <tr
                    key={`${who} ${subject}`}
                    className="table__row desk-line"
                    data-tone="warning"
                  >
                    <th scope="row" className="table__cell">
                      {who}
                    </th>
                    <td className="table__cell">{subject}</td>
                    <td className="table__cell">{markText(from)}</td>
                    <td className="table__cell">{markText(to)}</td>
                  </tr>
                ))}
              </DeskTableV1>
            </div>
          ) : null}
        </>
      ) : null}
    </DeskCardV1>
  );
}

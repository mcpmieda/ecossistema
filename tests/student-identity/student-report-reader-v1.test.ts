// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  isStudentReportWorkbookV1,
  readStudentReportV1,
  readStudentReportWorkbookV1,
  STUDENT_REPORT_HEADERS_V1,
} from '../../src/features/gradebook/import/student-report-reader-v1';
import { reportClassReferenceV1 } from '../../shared/student-identity/reconciliation-normalization-v1';
import { REPORT_MAX_ROWS_V1 } from '../../shared/student-identity/reconciliation-v1';
import type {
  SheetJs,
  Workbook,
  Worksheet,
} from '../../src/features/gradebook/import/spreadsheet-recognizer';
import { loadRealSheetJsV1 } from '../gradebook/fixtures/sheetjs-real-v1';

const reader: SheetJs = {
  version: 'synthetic',
  read: vi.fn(),
  utils: {
    decode_range: (range) => ({
      s: { r: 0, c: 0 },
      e: { r: Number(range.match(/\d+$/u)?.[0]) - 1, c: 11 },
    }),
  },
};
function workbook(overrides: Record<string, unknown> = {}, excluded = false): Workbook {
  const cells: Record<string, unknown> = {
    name: 'Pessoa Sintética',
    classLabel: excluded ? 'MULTIFUNCIONAL MATUTINO' : '7A 2026 - MATUTINO',
    shift: 'MATUTINO',
    stageLabel: 'Ensino Fundamental de 9 anos - 7º Ano',
    status: 'Ativo',
    enrolledAt: 46055,
    transferredAt: null,
    enrollmentHash: 'Synthetic-Hash-01',
    inep: '001.234',
    birthDate: 41337,
    filiation1: 'Filiação Sintética',
    ...overrides,
  };
  const sheet: Worksheet = {
    '!ref': 'A1:L2',
    L1: { v: 'Coluna não permitida' },
    L2: { v: 'não enviar nem persistir' },
  };
  Object.entries(STUDENT_REPORT_HEADERS_V1).forEach(([field, header], index) => {
    const column = String.fromCharCode(65 + index);
    sheet[`${column}1`] = { v: header };
    sheet[`${column}2`] = { v: cells[field] };
  });
  return { SheetNames: ['Relatório'], Sheets: { Relatório: sheet } };
}

describe('leitor do Relatório Smecel V1', () => {
  it('agrupa espaços equivalentes com a chave do servidor e preserva os rótulos da fonte', () => {
    const source = workbook({ classLabel: '7A  2026 - MATUTINO' });
    const sheet = source.Sheets.Relatório!;
    sheet['!ref'] = 'A1:L3';
    for (let index = 0; index < 11; index++) {
      const column = String.fromCharCode(65 + index);
      sheet[`${column}3`] = { ...(sheet[`${column}2`] as { v: unknown }) };
    }
    sheet.B3 = { v: '7A 2026 - MATUTINO' };
    sheet.C3 = { v: ' matutino ' };
    const parsed = readStudentReportWorkbookV1(source, reader);
    expect(parsed.classes).toHaveLength(1);
    expect(parsed.classes[0]?.classLabel).toBe('7A  2026 - MATUTINO');
    expect(parsed.rows.map((row) => row.classLabel)).toEqual([
      '7A  2026 - MATUTINO',
      '7A 2026 - MATUTINO',
    ]);
    const item = parsed.classes[0]!;
    expect(item.key).toBe(reportClassReferenceV1(item.classLabel, item.shift, item.stageLabel));
    expect(reportClassReferenceV1('7A 2026 - MATUTINO', 'MATUTINO', item.stageLabel)).toBe(
      item.key,
    );
  });
  it('extrai somente a allowlist, mantém tipos brutos e não deduz data pelo arquivo', () => {
    const parsed = readStudentReportWorkbookV1(workbook(), reader);
    expect(parsed).toMatchObject({
      date1904: false,
      sourceYear: 2026,
      rows: [{ name: 'Pessoa Sintética', inep: '001.234', birthDate: 41337, sourceRow: 2 }],
    });
    expect(Object.keys(parsed.rows[0]!)).toHaveLength(12);
    expect(JSON.stringify(parsed)).not.toContain('não enviar nem persistir');
  });
  it('preserva a época 1904 do workbook', () => {
    const source = { ...workbook(), Workbook: { WBProps: { date1904: true } } };
    expect(readStudentReportWorkbookV1(source, reader).date1904).toBe(true);
  });
  it('coluna obrigatória ausente não é tratada como campo vazio', () => {
    const source = workbook();
    delete source.Sheets.Relatório!.J1;
    expect(() => readStudentReportWorkbookV1(source, reader)).toThrow(
      'Colunas ausentes: Nascimento',
    );
  });
  it('não lê dados pessoais de uma linha excluída antes de descartá-la', () => {
    const source = workbook({}, true);
    Object.defineProperty(source.Sheets.Relatório!, 'A2', {
      get: () => {
        throw new Error('Dado pessoal excluído foi lido');
      },
    });
    expect(() => readStudentReportWorkbookV1(source, reader)).toThrow('Nenhuma turma elegível');
  });
  it('mantém turma desconhecida em memória sem classificá-la como regular', () => {
    const parsed = readStudentReportWorkbookV1(
      workbook({ classLabel: 'Formato ainda desconhecido' }),
      reader,
    );
    expect(parsed.sourceYear).toBeNull();
    expect(parsed.classes[0]?.classification.kind).toBe('unknown');
  });
  it('lê o ano das turmas e recusa mais de um, ou um antes do primeiro da Conciliação', () => {
    const year = (classLabel: string) =>
      readStudentReportWorkbookV1(workbook({ classLabel }), reader).sourceYear;
    expect(year('7A 2027 - MATUTINO')).toBe(2027);
    expect(() => year('7A 2025 - MATUTINO')).toThrow('O relatório é de 2025, antes de 2026.');
    const source = workbook();
    const sheet = source.Sheets.Relatório!;
    sheet['!ref'] = 'A1:L3';
    for (const column of 'ABCDEFGHIJK')
      sheet[`${column}3`] = { ...(sheet[`${column}2`] as object) };
    sheet.B3 = { v: '7A 2027 - MATUTINO' };
    expect(() => readStudentReportWorkbookV1(source, reader)).toThrow(
      'O relatório tem turmas de mais de um ano.',
    );
  });
  it('rejeita fórmulas nas colunas permitidas', () => {
    const source = workbook();
    source.Sheets.Relatório!.A2 = { v: 'Pessoa Sintética', f: 'SYNTHETIC()' };
    expect(() => readStudentReportWorkbookV1(source, reader)).toThrow(
      'Conteúdo inválido na linha 2',
    );
  });
  it('lê só uma linha além do limite: um relatório maior é recusado sem criar o resto', async () => {
    const xlsx = await loadRealSheetJsV1();
    const reportFile = (dataRows: number) => {
      const sheet: Worksheet = { '!ref': `A1:A${dataRows + 1}`, A1: { t: 's', v: 'Coluna' } };
      for (let row = 2; row <= dataRows + 1; row++) sheet[`A${row}`] = { t: 'n', v: row };
      const book = { SheetNames: ['Relatório'], Sheets: { Relatório: sheet } };
      return new File([xlsx.write(book, { type: 'array', bookType: 'xlsx' })], 'relatorio.xlsx');
    };
    const read = vi.fn(xlsx.read);
    await expect(
      readStudentReportV1(reportFile(REPORT_MAX_ROWS_V1 + 5), { ...xlsx, read }),
    ).rejects.toThrow('Dimensões do relatório fora do limite permitido.');
    const sheet = (read.mock.results[0]!.value as Workbook).Sheets.Relatório!;
    expect(sheet[`A${REPORT_MAX_ROWS_V1 + 2}`]).toBeDefined();
    expect(sheet[`A${REPORT_MAX_ROWS_V1 + 3}`]).toBeUndefined();
    // No limite, a leitura passa das dimensões e segue para os cabeçalhos.
    await expect(readStudentReportV1(reportFile(REPORT_MAX_ROWS_V1), xlsx)).rejects.toThrow(
      'Colunas ausentes',
    );
  });
  it('identifica o relatório para impedir despacho como notas', () => {
    expect(isStudentReportWorkbookV1(workbook(), reader)).toBe(true);
    expect(
      isStudentReportWorkbookV1(
        { SheetNames: ['Notas'], Sheets: { Notas: { '!ref': 'A1:L2' } } },
        reader,
      ),
    ).toBe(false);
  });
  it('identifica sem lançar quando um cabeçalho aparece duas vezes', () => {
    const twoClasses: Workbook = {
      SheetNames: ['Notas'],
      Sheets: { Notas: { '!ref': 'A1:L2', A1: { v: 'Turma' }, B1: { v: 'Turma' } } },
    };
    expect(isStudentReportWorkbookV1(twoClasses, reader)).toBe(false);
    const report = workbook();
    report.Sheets.Relatório!.L1 = { v: 'Turma' };
    expect(isStudentReportWorkbookV1(report, reader)).toBe(true);
    expect(() => readStudentReportWorkbookV1(report, reader)).toThrow('Coluna repetida: Turma.');
  });
});

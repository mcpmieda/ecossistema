// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { GradebookImportResultCellObservationV4 } from '../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';
import { SOURCE_CONTRACT_V1 } from '../../../shared/gradebook-contracts/source/source-contract-v1';
import { type SourceAssessmentSlotV2 } from '../../../shared/gradebook-contracts/source/source-contract-v2';
import { createGradebookCanonicalImportRequestV9 } from '../../../src/features/gradebook/import/canonical-import-v9';
import {
  recognizeWorkbook,
  type GradeSheetRecognition,
  type StudentRecognition,
} from '../../../src/features/gradebook/import/spreadsheet-recognizer';
import {
  SYNTHETIC_EXPECTATIONS,
  SYNTHETIC_FILES,
  SYNTHETIC_SHEET_CONTROLS,
  SYNTHETIC_TEACHER_WORKBOOK,
  createSyntheticFile,
  createSyntheticSheetJs,
} from '../fixtures/synthetic-teacher-workbooks';
import { decimalGradeBatch837 } from '../import/decimal-grades-837-fixture';

const SYNTHETIC_SHA256 = 'a'.repeat(64);

function recognizeSyntheticWorkbook() {
  return recognizeWorkbook(
    createSyntheticFile(SYNTHETIC_FILES.xlsx),
    SYNTHETIC_TEACHER_WORKBOOK,
    createSyntheticSheetJs(),
    { fileSha256: SYNTHETIC_SHA256 },
  );
}

function requiredDefinition(sheetName: string, sourceSlot: SourceAssessmentSlotV2) {
  const definition = requiredSheet(sheetName).assessmentDefinitions.find(
    (candidate) => candidate.sourceSlot === sourceSlot,
  );
  if (!definition) throw new Error(`Fixture sintética perdeu a definição ${sourceSlot}.`);
  return definition;
}

function requiredSheet(name: string): GradeSheetRecognition {
  const sheet = recognizeSyntheticWorkbook().gradeSheets.find(
    (candidate) => candidate.name === name,
  );
  if (!sheet) throw new Error(`Fixture sintética perdeu a guia obrigatória ${name}.`);
  return sheet;
}

/** The observed scalar of a student cell, as the canonical builder reads it. */
function snapshotCell(sheetName: string, address: string) {
  return requiredSheet(sheetName).snapshotCellsV8?.[address];
}

function rawValue(observation: GradebookImportResultCellObservationV4 | undefined) {
  return observation && 'rawValue' in observation ? observation.rawValue : undefined;
}

function requiredStudent(sheetName: string, row: number): StudentRecognition {
  const student = requiredSheet(sheetName).students.find((candidate) => candidate.row === row);
  if (!student) {
    throw new Error(`Fixture sintética perdeu o estudante da linha ${row} na guia ${sheetName}.`);
  }
  return student;
}

describe('massa sintética — contrato e guias da fonte', () => {
  it('SRC-001/SRC-002: reconhece D1 implícito, D2 e D3 explícitos', () => {
    expect(requiredSheet('6A1º').disciplineIndex).toBe('D1');
    expect(requiredSheet('6A2ºD2').disciplineIndex).toBe('D2');
    expect(requiredSheet('6A3ºD3').disciplineIndex).toBe('D3');
  });

  it('SRC-003: lê VG, 1º, 2º, 3º, REC e os metadados J1/K2/K3/K4', () => {
    const summary = recognizeSyntheticWorkbook();
    expect(summary.gradeSheets.map((sheet) => sheet.name)).toEqual(
      SYNTHETIC_EXPECTATIONS.source.gradeSheetNames,
    );
    expect(new Set(summary.gradeSheets.map((sheet) => sheet.stage))).toEqual(
      new Set(['overview', 'trimester-1', 'trimester-2', 'trimester-3', 'recovery']),
    );

    expect(requiredSheet('6A1º')).toMatchObject({
      declaredStudents: SYNTHETIC_EXPECTATIONS.source.d1DeclaredStudents,
      discipline: 'Matemática Sintética',
      className: '6A',
      declaredStage: '1º trimestre',
    });
  });

  it('SRC-005/SRC-008: lê a guia marcada como protegida sem modificar a fonte sintética', () => {
    const before = structuredClone(SYNTHETIC_TEACHER_WORKBOOK);
    const summary = recognizeSyntheticWorkbook();

    expect(SYNTHETIC_SHEET_CONTROLS.protectedSheetNames).toContain('6A1º');
    expect(summary.gradeSheets.map((sheet) => sheet.name)).toContain('6A1º');
    expect(SYNTHETIC_TEACHER_WORKBOOK).toEqual(before);
  });

  it('SRC-006/SRC-007: separa auxiliares ocultas e guia inesperada sem descarte silencioso', () => {
    const summary = recognizeSyntheticWorkbook();

    expect(SYNTHETIC_SHEET_CONTROLS.hiddenSheetNames).toEqual(['CONFIGURAÇÃO', 'AUXILIAR OCULTA']);
    expect(summary.auxiliarySheets).toEqual(SYNTHETIC_EXPECTATIONS.source.auxiliarySheetNames);
    expect(summary.unrecognizedSheets).toEqual(
      SYNTHETIC_EXPECTATIONS.source.unrecognizedSheetNames,
    );
  });

  it('lê ano e professor da guia CONFIGURAÇÃO', () => {
    expect(recognizeSyntheticWorkbook()).toMatchObject({
      academicYear: 2026,
      teacherName: 'Docente Sintético da Configuração',
    });
  });
});

describe('massa sintética — semântica observável das células', () => {
  it('CELL-001/CELL-010: vazio e campo ausente não viram zero no leitor atual', () => {
    expect(snapshotCell('6A1º', 'AD5')).toBeNull();
    expect(snapshotCell('6A1º', 'AF5')).toBeNull();
    expect(SOURCE_CONTRACT_V1.semantics.empty).toBe('absence');
    expect(SOURCE_CONTRACT_V1.semantics.notApplicable).toBe('not-applicable');
    expect(SOURCE_CONTRACT_V1.semantics.missingField).toBe('missing-field');
  });

  it('CELL-002/#837: preserva 0,1 como nota decimal comum no leitor atual', () => {
    expect(snapshotCell('6A1º', 'R5')).toBe(0.1);
  });

  it('CELL-003: mantém zero manual legado distinto', () => {
    expect(snapshotCell('6A1º', 'S5')).toBe(0);
  });

  it('CELL-004/CELL-005: preserva números manuais positivos e negativos', () => {
    expect(requiredStudent('6A1º', 5).termResultObservations?.qualitativeTotal).toEqual(
      SYNTHETIC_EXPECTATIONS.cells.manualPositive,
    );
    expect(snapshotCell('6A1º', 'AA5')).toBe(-1);
  });

  it('CELL-006: conserva fórmula e cache não zero', () => {
    expect(requiredStudent('6A1º', 5).termResultObservations?.quantitativeTotal).toEqual(
      SYNTHETIC_EXPECTATIONS.cells.formulaNonzero,
    );
  });

  it('CELL-007: fórmula com cache zero é ausência em AM e zero real nos instrumentos (BN-DEC-031)', () => {
    const request = createGradebookCanonicalImportRequestV9(
      decimalGradeBatch837({ Z5: { v: 0, f: 'SUM(R5:S5)' }, AM5: { v: 0, f: 'SUM(R5:S5)' } }),
    );
    if (request.operation !== 'persist-notas') throw new Error('Pedido de notas esperado.');
    const [, valores, am] = request.ofertas[0]!.trimestres[0].alunos[0]!;
    expect(valores[2]).toBe(0);
    expect(am).toBeNull();
  });

  it('CELL-008/CELL-009: fórmula sem cache e texto inválido não inventam nota', () => {
    expect(snapshotCell('6A1º', 'AC5')).toEqual(['u']);
    expect(snapshotCell('6A1º', 'AB5')).toBe('texto-sintetico-invalido');
  });
});

describe('massa sintética — posições, movimentações e recuperação', () => {
  it('ID-001: preserva posições históricas além da quantidade declarada em J1', () => {
    const sheet = requiredSheet('6A1º');
    expect(sheet.declaredStudents).toBe(SYNTHETIC_EXPECTATIONS.source.d1DeclaredStudents);
    expect(sheet.students).toHaveLength(SYNTHETIC_EXPECTATIONS.source.d1HistoricalPositions);
  });

  it('ID-002/ID-003: preserva FOI PARA/ESTAVA NO e notas replicadas nas duas posições', () => {
    const origin = requiredStudent('6A1º', 7);
    const destination = requiredStudent('6B1º', 5);

    expect(origin.status).toBe(SYNTHETIC_EXPECTATIONS.transfer.originStatus);
    expect(destination.status).toBe(SYNTHETIC_EXPECTATIONS.transfer.destinationStatus);
    expect(rawValue(origin.termResultObservations?.officialTermGrade)).toBe(
      SYNTHETIC_EXPECTATIONS.transfer.replicatedOfficialValue,
    );
    expect(rawValue(destination.termResultObservations?.officialTermGrade)).toBe(
      SYNTHETIC_EXPECTATIONS.transfer.replicatedOfficialValue,
    );
  });

  it('ID-004/ID-005: mantém notas de novato e de posição histórica', () => {
    expect(requiredStudent('6A1º', 6)).toMatchObject({
      status: 'NOVATO',
      termResultObservations: {
        officialTermGrade: { rawValue: 7 },
        annualAccumulatedTotal: { rawValue: 18 },
      },
    });
    expect(requiredStudent('6A1º', 8)).toMatchObject({
      status: 'TRANSFERIDO',
      termResultObservations: {
        officialTermGrade: { rawValue: 5.5 },
        annualAccumulatedTotal: { rawValue: 14 },
      },
    });
  });

  it('ID-006: preserva o ponto inicial usado para distinguir homônimos', () => {
    expect(requiredStudent('6A1º', 9).name).toBe('.Estudante Fictício Homônimo');
    expect(requiredStudent('6A1º', 10).name).toBe('Estudante Fictício Homônimo');
  });

  it('ID-007: mantém leituras de arquivos anuais independentes sem associação aproximada', () => {
    const first = recognizeWorkbook(
      { ...createSyntheticFile(SYNTHETIC_FILES.xlsx), name: 'massa-sintetica-ano-a.xlsx' },
      SYNTHETIC_TEACHER_WORKBOOK,
      createSyntheticSheetJs(),
      { fileSha256: SYNTHETIC_SHA256 },
    );
    const second = recognizeWorkbook(
      { ...createSyntheticFile(SYNTHETIC_FILES.xlsx), name: 'massa-sintetica-ano-b.xlsx' },
      SYNTHETIC_TEACHER_WORKBOOK,
      createSyntheticSheetJs(),
      { fileSha256: SYNTHETIC_SHA256 },
    );

    const reading = (summary: typeof first) =>
      summary.gradeSheets.map(({ className, discipline, disciplineIndex, stage, students }) => ({
        className,
        discipline,
        disciplineIndex,
        stage,
        students,
      }));
    expect(first.fileName).not.toBe(second.fileName);
    expect(reading(first)).toEqual(reading(second));
  });

  it('REC-001/REC-002/REC-003/REC-004: lê originais, aplicabilidade, REC e total pós-REC', () => {
    const recovery = requiredStudent('6AREC', 5).recovery;
    if (!recovery) throw new Error('Fixture sintética perdeu a leitura de recuperação da linha 5.');

    const observed = recovery.resultObservations;
    expect(
      [
        observed.originalTrimester1,
        observed.originalTrimester2,
        observed.originalTrimester3,
        observed.originalAnnual,
      ].map(rawValue),
    ).toEqual(SYNTHETIC_EXPECTATIONS.recovery.original);
    expect(
      [
        observed.trimester1,
        observed.trimester2,
        observed.trimester3,
        observed.totalAfterRecovery,
      ].map(rawValue),
    ).toEqual(SYNTHETIC_EXPECTATIONS.recovery.replacement);
    expect([
      recovery.applicabilityTrimester1,
      recovery.applicabilityTrimester2,
      recovery.applicabilityTrimester3,
    ]).toEqual([
      { classification: 'numeric', rawValue: 1 },
      { classification: 'numeric', rawValue: 0 },
      { classification: 'numeric', rawValue: 1 },
    ]);
  });

  it('REC-005: ausência de nota REC permanece ausência, não zero', () => {
    const recovery = requiredStudent('6AREC', 6).recovery;
    if (!recovery) throw new Error('Fixture sintética perdeu a leitura de recuperação da linha 6.');
    expect(recovery.resultObservations.trimester2).toEqual({
      classification: 'empty',
      rawValue: null,
    });
    expect(recovery.applicabilityTrimester2).toEqual({
      classification: 'empty',
      rawValue: null,
    });
  });

  it('preserva fórmula AC/AD/AE sem cache como observação V3, sem inferir aplicabilidade', () => {
    const workbook = structuredClone(SYNTHETIC_TEACHER_WORKBOOK);
    workbook.Sheets['6AREC']!.AD6 = { f: '1+0' };
    const summary = recognizeWorkbook(
      createSyntheticFile(SYNTHETIC_FILES.xlsx),
      workbook,
      createSyntheticSheetJs(),
      { fileSha256: SYNTHETIC_SHA256 },
    );
    const recovery = summary.gradeSheets
      .find((sheet) => sheet.name === '6AREC')
      ?.students.find((student) => student.row === 6)?.recovery;
    expect(recovery?.applicabilityTrimester2).toEqual({
      classification: 'formula',
      rawValue: null,
      formula: '1+0',
      cachedValue: null,
    });
  });
});

describe('massa sintética — definições trimestrais V2', () => {
  it('separa AA3, AA4 e AA5 sem normalizar destrutivamente o nome livre', () => {
    const definition = requiredDefinition('6A1º', 'AA');
    if (definition.kind !== 'qualitative-activity')
      throw new Error('AA deixou de ser qualitativa.');
    expect(definition.maximumConfiguration).toMatchObject({
      state: 'numeric',
      rawValue: 3,
      provenance: { cellAddress: 'AA3', fileSha256: SYNTHETIC_SHA256 },
    });
    expect(definition.name).toMatchObject({
      state: 'text',
      rawValue: 'Pesquisa sobre frações',
      provenance: { cellAddress: 'AA4' },
    });
    expect(snapshotCell('6A1º', 'AA5')).toBe(-1);
  });

  it('preserva T, AK, AM e AN do estudante sem recomposição pelos novos detalhes', () => {
    const observed = requiredStudent('6A1º', 5).termResultObservations;
    expect(observed?.quantitativeTotal).toEqual(SYNTHETIC_EXPECTATIONS.cells.formulaNonzero);
    expect(observed?.qualitativeTotal).toEqual(SYNTHETIC_EXPECTATIONS.cells.manualPositive);
    expect(rawValue(observed?.officialTermGrade)).toBe(9.5);
    expect(rawValue(observed?.annualAccumulatedTotal)).toBe(20);
  });
});

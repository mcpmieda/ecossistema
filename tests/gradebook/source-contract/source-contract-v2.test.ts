// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { type SourceCellProvenanceV1 } from '../../../shared/gradebook-contracts/source/source-contract-v1';
import { classifySourceAssessmentMaximumConfigurationV2 } from '../../../shared/gradebook-contracts/source/source-contract-v2';

function provenance(cellAddress: string): SourceCellProvenanceV1 {
  return {
    fileName: 'professor-sintetico.xlsx',
    fileSha256: '1'.repeat(64),
    sheetName: '6A1ºD2',
    cellAddress,
  };
}

describe('SourceContractV2 — definições trimestrais de avaliação', () => {
  it('SRC2-003: preserva número, vazio e * do máximo/configuração sem coerção destrutiva', () => {
    expect(classifySourceAssessmentMaximumConfigurationV2(8, provenance('AA3'))).toMatchObject({
      state: 'numeric',
      rawValue: 8,
    });
    expect(classifySourceAssessmentMaximumConfigurationV2('', provenance('AB3'))).toMatchObject({
      state: 'ambiguous-empty',
      rawValue: '',
    });
    expect(classifySourceAssessmentMaximumConfigurationV2(null, provenance('AC3'))).toMatchObject({
      state: 'ambiguous-empty',
      rawValue: null,
    });
    expect(classifySourceAssessmentMaximumConfigurationV2('*', provenance('AD3'))).toMatchObject({
      state: 'ambiguous-marker',
      rawValue: '*',
    });
  });
});

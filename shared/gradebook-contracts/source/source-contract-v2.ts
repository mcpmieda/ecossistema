import type { SourceCellProvenanceV1, SourceCellRawValueV1 } from './source-contract-v1';

export const SOURCE_CONTRACT_VERSION_V2 = 2 as const;

export const SOURCE_QUANTITATIVE_ASSESSMENT_SLOTS_V2 = [
  {
    sourceSlot: 'R',
    order: 1,
    structuralLabel: 'Avaliação quantitativa 1',
    maximumCell: 'R3',
    studentValueColumn: 'R',
  },
  {
    sourceSlot: 'S',
    order: 2,
    structuralLabel: 'Avaliação quantitativa 2',
    maximumCell: 'S3',
    studentValueColumn: 'S',
  },
] as const;

export const SOURCE_QUALITATIVE_ACTIVITY_SLOTS_V2 = [
  { sourceSlot: 'AA', order: 1, maximumCell: 'AA3', nameCell: 'AA4', studentValueColumn: 'AA' },
  { sourceSlot: 'AB', order: 2, maximumCell: 'AB3', nameCell: 'AB4', studentValueColumn: 'AB' },
  { sourceSlot: 'AC', order: 3, maximumCell: 'AC3', nameCell: 'AC4', studentValueColumn: 'AC' },
  { sourceSlot: 'AD', order: 4, maximumCell: 'AD3', nameCell: 'AD4', studentValueColumn: 'AD' },
  { sourceSlot: 'AE', order: 5, maximumCell: 'AE3', nameCell: 'AE4', studentValueColumn: 'AE' },
  { sourceSlot: 'AF', order: 6, maximumCell: 'AF3', nameCell: 'AF4', studentValueColumn: 'AF' },
  { sourceSlot: 'AG', order: 7, maximumCell: 'AG3', nameCell: 'AG4', studentValueColumn: 'AG' },
  { sourceSlot: 'AH', order: 8, maximumCell: 'AH3', nameCell: 'AH4', studentValueColumn: 'AH' },
  { sourceSlot: 'AI', order: 9, maximumCell: 'AI3', nameCell: 'AI4', studentValueColumn: 'AI' },
  { sourceSlot: 'AJ', order: 10, maximumCell: 'AJ3', nameCell: 'AJ4', studentValueColumn: 'AJ' },
] as const;

export type SourceQuantitativeAssessmentSlotV2 =
  (typeof SOURCE_QUANTITATIVE_ASSESSMENT_SLOTS_V2)[number]['sourceSlot'];
export type SourceQualitativeActivitySlotV2 =
  (typeof SOURCE_QUALITATIVE_ACTIVITY_SLOTS_V2)[number]['sourceSlot'];
export type SourceAssessmentSlotV2 =
  SourceQuantitativeAssessmentSlotV2 | SourceQualitativeActivitySlotV2;

type SourceAssessmentMaximumConfigurationV2 =
  | {
      readonly state: 'numeric';
      readonly rawValue: number;
      readonly provenance: SourceCellProvenanceV1;
    }
  | {
      readonly state: 'ambiguous-empty';
      readonly rawValue: null | '';
      readonly provenance: SourceCellProvenanceV1;
    }
  | {
      readonly state: 'ambiguous-marker';
      readonly rawValue: '*';
      readonly provenance: SourceCellProvenanceV1;
    }
  | {
      readonly state: 'missing-field';
      readonly rawValue: undefined;
      readonly provenance: SourceCellProvenanceV1;
    }
  | {
      readonly state: 'unrecognized';
      readonly rawValue: string | boolean;
      readonly provenance: SourceCellProvenanceV1;
    };

type SourceAssessmentNameV2 =
  | {
      readonly state: 'text';
      readonly rawValue: string;
      readonly provenance: SourceCellProvenanceV1;
    }
  | {
      readonly state: 'empty';
      readonly rawValue: null | '';
      readonly provenance: SourceCellProvenanceV1;
    }
  | {
      readonly state: 'missing-field';
      readonly rawValue: undefined;
      readonly provenance: SourceCellProvenanceV1;
    }
  | {
      readonly state: 'unrecognized';
      readonly rawValue: number | boolean;
      readonly provenance: SourceCellProvenanceV1;
    };

export type SourceQuantitativeAssessmentDefinitionV2 = {
  readonly contractVersion: typeof SOURCE_CONTRACT_VERSION_V2;
  readonly kind: 'quantitative-assessment';
  readonly sourceSlot: SourceQuantitativeAssessmentSlotV2;
  readonly order: 1 | 2;
  readonly structuralLabel: 'Avaliação quantitativa 1' | 'Avaliação quantitativa 2';
  readonly maximumConfiguration: SourceAssessmentMaximumConfigurationV2;
};

export type SourceQualitativeActivityDefinitionV2 = {
  readonly contractVersion: typeof SOURCE_CONTRACT_VERSION_V2;
  readonly kind: 'qualitative-activity';
  readonly sourceSlot: SourceQualitativeActivitySlotV2;
  readonly order: number;
  readonly maximumConfiguration: SourceAssessmentMaximumConfigurationV2;
  readonly name: SourceAssessmentNameV2;
};

export type SourceAssessmentDefinitionV2 =
  SourceQuantitativeAssessmentDefinitionV2 | SourceQualitativeActivityDefinitionV2;

export function classifySourceAssessmentMaximumConfigurationV2(
  rawValue: SourceCellRawValueV1 | undefined,
  provenance: SourceCellProvenanceV1,
): SourceAssessmentMaximumConfigurationV2 {
  if (rawValue === undefined) return { state: 'missing-field', rawValue, provenance };
  if (rawValue === null || rawValue === '') {
    return { state: 'ambiguous-empty', rawValue, provenance };
  }
  if (rawValue === '*') return { state: 'ambiguous-marker', rawValue, provenance };
  if (typeof rawValue === 'number') return { state: 'numeric', rawValue, provenance };
  return { state: 'unrecognized', rawValue, provenance };
}

export function classifySourceAssessmentNameV2(
  rawValue: SourceCellRawValueV1 | undefined,
  provenance: SourceCellProvenanceV1,
): SourceAssessmentNameV2 {
  if (rawValue === undefined) return { state: 'missing-field', rawValue, provenance };
  if (rawValue === null || rawValue === '') return { state: 'empty', rawValue, provenance };
  if (typeof rawValue === 'string') return { state: 'text', rawValue, provenance };
  return { state: 'unrecognized', rawValue, provenance };
}

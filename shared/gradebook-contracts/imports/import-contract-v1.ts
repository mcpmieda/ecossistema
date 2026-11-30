import type { SOURCE_CONTRACT_VERSION_V2 } from '../source/source-contract-v2';
import type { SourceFileExtensionV1 } from '../source/source-contract-v1';
import type {
  ImportBatchId,
  ImportFileDiagnosticId,
  ImportFileId,
  SourceFileManifestId,
} from './import-ids-v1';

export type AuditSeverityV1 = 'information' | 'warning' | 'blocking-error' | 'critical-error';

export interface SourceFileManifestV1 {
  readonly id: SourceFileManifestId;
  readonly fileName: string;
  readonly extension: SourceFileExtensionV1;
  readonly reportedMimeType: string | null;
  readonly sizeBytes: number;
  readonly lastModifiedAt: string | null;
  readonly sha256: string;
  /** Version of the source contract that produced this manifest. */
  readonly sourceContractVersion: typeof SOURCE_CONTRACT_VERSION_V2;
  readonly parserVersion: string;
  readonly readAt: string;
}

export type ImportFileLocationV1 =
  | { readonly kind: 'file' }
  | { readonly kind: 'sheet'; readonly sheetName: string }
  | {
      readonly kind: 'cell';
      readonly sheetName: string;
      readonly cellAddress: string;
    };

export interface ImportFileDiagnosticV1 {
  readonly id: ImportFileDiagnosticId;
  readonly importBatchId: ImportBatchId;
  readonly importFileId: ImportFileId;
  readonly sourceFileManifestId?: SourceFileManifestId;
  readonly severity: AuditSeverityV1;
  readonly code: string;
  readonly message: string;
  readonly location: ImportFileLocationV1;
}

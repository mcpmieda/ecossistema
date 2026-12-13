import type { SourceFileManifestV1 } from '../../../../shared/gradebook-contracts/imports/import-contract-v1';
import type { SourceFileManifestId } from '../../../../shared/gradebook-contracts/imports/import-ids-v1';
import { bytesToHexV1, sha256HexV1 } from '../../../../shared/sha256-hex-v1';
import { SOURCE_CONTRACT_VERSION_V2 } from '../../../../shared/gradebook-contracts/source/source-contract-v2';
import type { SourceFileExtensionV1 } from '../../../../shared/gradebook-contracts/source/source-contract-v1';
import { fileExtension } from './spreadsheet-recognizer';

export interface FileManifestRuntime {
  readonly digestSha256?: (data: ArrayBuffer) => Promise<ArrayBuffer>;
  readonly now?: () => Date;
}

function asIsoTimestamp(value: number): string | null {
  const timestamp = new Date(value);
  return Number.isNaN(timestamp.getTime()) ? null : timestamp.toISOString();
}

async function calculateSha256(
  data: ArrayBuffer,
  digestSha256?: (data: ArrayBuffer) => Promise<ArrayBuffer>,
): Promise<string> {
  return digestSha256 ? bytesToHexV1(new Uint8Array(await digestSha256(data))) : sha256HexV1(data);
}

export async function createSourceFileManifest(
  file: File,
  data: ArrayBuffer,
  parserVersion: string,
  runtime: FileManifestRuntime = {},
): Promise<SourceFileManifestV1> {
  const extension = fileExtension(file.name) as SourceFileExtensionV1;
  const sha256 = await calculateSha256(data, runtime.digestSha256);
  const readAt = (runtime.now?.() ?? new Date()).toISOString();

  return {
    id: `source-file-manifest:${sha256}` as SourceFileManifestId,
    fileName: file.name,
    extension,
    reportedMimeType: file.type || null,
    sizeBytes: file.size,
    lastModifiedAt: asIsoTimestamp(file.lastModified),
    sha256,
    sourceContractVersion: SOURCE_CONTRACT_VERSION_V2,
    parserVersion,
    readAt,
  };
}

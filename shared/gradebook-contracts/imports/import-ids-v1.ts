declare const entityIdBrand: unique symbol;

/** Opaque technical identifier of the import batch read in the browser. */
type EntityIdV1<EntityName extends string> = string & {
  readonly [entityIdBrand]: EntityName;
};

export type SourceFileManifestId = EntityIdV1<'SourceFileManifestV1'>;
export type ImportBatchId = EntityIdV1<'ImportBatchResultV1'>;
export type ImportFileId = EntityIdV1<'ImportBatchFileV1'>;
export type ImportFileDiagnosticId = EntityIdV1<'ImportFileDiagnosticV1'>;

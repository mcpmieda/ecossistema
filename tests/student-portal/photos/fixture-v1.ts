// Generated RGB 3x4 solid-color WebP. No person, photograph or production identifier.
export const syntheticWebpV1 = () =>
  new Uint8Array(
    Buffer.from(
      'UklGRjYAAABXRUJQVlA4ICoAAACQAQCdASoDAAQAAUAmJaACdLoAA5gA/vPfZ/43j0Q95W3n/FtI6FRoAAA=',
      'base64',
    ),
  );
/** A WebP header with plausible dimensions and no pixels: isolates orchestration from the codec. */
export function syntheticWebpHeaderV1(width = 3, height = 4): Uint8Array {
  const bytes = new Uint8Array(30),
    view = new DataView(bytes.buffer),
    encoder = new TextEncoder();
  bytes.set(encoder.encode('RIFF'), 0);
  view.setUint32(4, 22, true);
  bytes.set(encoder.encode('WEBPVP8 '), 8);
  view.setUint32(16, 10, true);
  bytes.set([0x9d, 1, 0x2a], 23);
  view.setUint16(26, width, true);
  view.setUint16(28, height, true);
  return bytes;
}
export const syntheticPhotoHashV1 =
  'aac08877234b6fbc1c4b7a2439f591c490d378bd0522ba5640cf303eec331498';
export const photoAccountV1 = '20000000-0000-4000-8000-000000000001';
export const otherPhotoAccountV1 = '20000000-0000-4000-8000-000000000002';
export const photoUidV1 = '10000000-0000-4000-8000-000000000001';
export const otherPhotoUidV1 = '10000000-0000-4000-8000-000000000002';
export const photoRevisionFixtureV1 = '30000000-0000-4000-8000-000000000001';
export const otherPhotoRevisionV1 = '30000000-0000-4000-8000-000000000002';
export const photoSourceV1 = '40000000-0000-4000-8000-000000000001';
export const photoActorV1 = '50000000-0000-4000-8000-000000000001';
export const photoMetadataFixtureV1 = {
  contractVersion: 1 as const,
  accountId: photoAccountV1,
  revision: photoRevisionFixtureV1,
  width: 3,
  height: 4,
};

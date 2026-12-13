// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { bytesToHexV1, sha256HexV1 } from '../../shared/sha256-hex-v1';

describe('sha256HexV1', () => {
  it('matches the published SHA-256 vectors as lowercase hexadecimal', async () => {
    expect(await sha256HexV1('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
    expect(await sha256HexV1('')).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    );
  });

  it('hashes bytes, whole or as a view of a larger buffer, like their text', async () => {
    const abc = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
    const bytes = new Uint8Array([0x61, 0x62, 0x63]);
    expect(await sha256HexV1(bytes)).toBe(abc);
    expect(await sha256HexV1(bytes.buffer)).toBe(abc);
    expect(await sha256HexV1(new Uint8Array([0, 0x61, 0x62, 0x63, 0]).subarray(1, 4))).toBe(abc);
    expect(await sha256HexV1(new Uint8Array(0))).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    );
    // Bytes that are not valid UTF-8 (NIST one-byte vector 0xbd).
    expect(await sha256HexV1(new Uint8Array([0xbd]))).toBe(
      '68325720aabd7c82f30f554b313d0570c95accbb7dc4b5aae11204c08ffe732b',
    );
  });

  it('pads every byte to two digits', () => {
    expect(bytesToHexV1(new Uint8Array([0, 1, 15, 16, 255]))).toBe('00010f10ff');
  });
});

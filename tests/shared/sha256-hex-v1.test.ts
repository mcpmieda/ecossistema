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

  it('pads every byte to two digits', () => {
    expect(bytesToHexV1(new Uint8Array([0, 1, 15, 16, 255]))).toBe('00010f10ff');
  });
});

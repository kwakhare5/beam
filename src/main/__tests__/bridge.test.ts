import { describe, expect, it } from 'vitest';
import { LineDecoder, parseBridgeLine } from '../bridge-protocol.ts';

describe('bridge-protocol', () => {
  it('parses reply and event JSON lines and ignores invalid lines', () => {
    expect(parseBridgeLine('{"id":1,"ok":true,"pong":true,"version":"0.2.0"}')).toEqual({
      kind: 'reply',
      id: 1,
      payload: { id: 1, ok: true, pong: true, version: '0.2.0' },
    });

    expect(parseBridgeLine('{"evt":"fullscreen.changed","payload":{"active":true}}')).toEqual({
      kind: 'event',
      evt: 'fullscreen.changed',
      payload: { active: true },
    });

    expect(parseBridgeLine('not json')).toEqual({ kind: 'invalid', reason: 'malformed' });
    expect(parseBridgeLine('42')).toEqual({ kind: 'invalid', reason: 'unknown' });
  });

  it('buffers partial chunks and emits complete lines', () => {
    const decoder = new LineDecoder();
    expect(decoder.push('{"id":1,"pong":tr')).toEqual([]);
    expect(decoder.push('ue}\n{"evt":"fullscreen.changed","payload":{"active":false}}\n')).toEqual([
      '{"id":1,"pong":true}',
      '{"evt":"fullscreen.changed","payload":{"active":false}}',
    ]);
  });
});

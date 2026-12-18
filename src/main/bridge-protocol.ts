export interface BridgeReply {
  id: number;
  ok?: boolean;
  error?: string;
  [key: string]: unknown;
}

export interface BridgeEvent {
  evt: string;
  payload?: Record<string, unknown>;
}

export type ParsedBridgeLine =
  | { kind: 'reply'; id: number; payload: BridgeReply }
  | { kind: 'event'; evt: string; payload?: Record<string, unknown> }
  | { kind: 'invalid'; reason: 'malformed' | 'unknown' };

const MAX_BUFFER_CHARS = 4 * 1024 * 1024;

export function parseBridgeLine(line: string): ParsedBridgeLine {
  let parsed: unknown;
  try {
    parsed = JSON.parse(line);
  } catch {
    return { kind: 'invalid', reason: 'malformed' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { kind: 'invalid', reason: 'unknown' };
  }

  const record = parsed as Record<string, unknown>;
  if (typeof record.id === 'number') {
    return { kind: 'reply', id: record.id, payload: record as BridgeReply };
  }
  if (typeof record.evt === 'string') {
    const payload =
      record.payload && typeof record.payload === 'object' && !Array.isArray(record.payload)
        ? (record.payload as Record<string, unknown>)
        : undefined;
    return { kind: 'event', evt: record.evt, payload };
  }
  return { kind: 'invalid', reason: 'unknown' };
}

export class LineDecoder {
  private buffer = '';

  push(chunk: string): string[] {
    this.buffer += chunk;
    if (this.buffer.length > MAX_BUFFER_CHARS) {
      this.buffer = '';
      return [];
    }

    const lines: string[] = [];
    let newline = this.buffer.indexOf('\n');
    while (newline >= 0) {
      const line = this.buffer.slice(0, newline).trim();
      this.buffer = this.buffer.slice(newline + 1);
      if (line.length > 0) {
        lines.push(line);
      }
      newline = this.buffer.indexOf('\n');
    }
    return lines;
  }

  reset(): void {
    this.buffer = '';
  }
}

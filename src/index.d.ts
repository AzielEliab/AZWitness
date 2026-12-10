export interface Input {
  eventId: string;
  leftSource: string;
  rightSource: string;
  leftOrigin: string;
  rightOrigin: string;
  observation: string;
}
export type Preview = { ok: true; mode: 'preview'; result: Readonly<Record<string, unknown>> } | { ok: false; mode: 'preview'; reason: string };
export function preview(input: Input): Preview;

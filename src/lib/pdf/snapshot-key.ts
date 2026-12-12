import type { Resume } from '@/types/resume';
import { createPdfSnapshot } from './snapshot';

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(',')}]`;
  }
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
      .join(',')}}`;
  }
  return JSON.stringify(value) ?? 'undefined';
}

/**
 * Stable identity of the data that PDF export renders. Unlike object identity,
 * this does not change when a successful save round-trips the same content.
 */
export function createPdfSnapshotKey(
  resume: Pick<Resume, 'title' | 'language' | 'template' | 'sections'> & { themeConfig: unknown }
): string {
  return stableStringify(createPdfSnapshot(resume));
}

import type { Acupoint } from './types';

export function filterAcupoints(
  points: Acupoint[], query: string, meridianId?: string | null,
): Acupoint[] {
  const raw = query.trim();
  const q = raw.toLowerCase();
  return points.filter(p =>
    (!meridianId || p.meridianId === meridianId) &&
    (q === '' || p.name.includes(raw) ||
      p.pinyin.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)),
  );
}

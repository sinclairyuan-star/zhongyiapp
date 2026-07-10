import type { Acupoint } from './types';

export function filterAcupoints(
  points: Acupoint[], query: string, meridianId?: string | null,
): Acupoint[] {
  const q = query.trim().toLowerCase();
  return points.filter(p =>
    (!meridianId || p.meridianId === meridianId) &&
    (q === '' || p.name.includes(query.trim()) ||
      p.pinyin.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)),
  );
}

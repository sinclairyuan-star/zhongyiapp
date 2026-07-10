import { describe, it, expect } from 'vitest';
import { meridians } from './meridians';

const TWELVE = ['LU','LI','ST','SP','HT','SI','BL','KI','PC','TE','GB','LR'];

describe('经络数据完整性', () => {
  it('共14条且id唯一、顺序正确', () => {
    expect(meridians.map(m => m.id)).toEqual([...TWELVE, 'RN', 'DU']);
  });
  it('十二正经有阴阳、五行、当令时辰', () => {
    for (const m of meridians.filter(m => TWELVE.includes(m.id))) {
      expect(m.yinYang, m.id).toMatch(/^[阴阳]$/);
      expect(m.element, m.id).toMatch(/^[金木水火土]$/);
      expect(m.hours, m.id).toMatch(/^\S+ \d{2}:00–\d{2}:00$/);
    }
  });
  it('必填文案非空', () => {
    for (const m of meridians) {
      expect(m.name.length, m.id).toBeGreaterThan(1);
      expect(m.pathSummary.length, m.id).toBeGreaterThan(5);
      expect(m.routeDescription.length, m.id).toBeGreaterThan(10);
      expect(m.color, m.id).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });
});

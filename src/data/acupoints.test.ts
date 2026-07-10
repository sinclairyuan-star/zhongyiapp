import { describe, it, expect } from 'vitest';
import { acupoints } from './acupoints';
import { meridians } from './meridians';

const mids = new Set(meridians.map(m => m.id));

describe('穴位数据完整性', () => {
  it('id 唯一且格式正确', () => {
    const ids = acupoints.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^(LU|LI|ST|SP|HT|SI|BL|KI|PC|TE|GB|LR|RN|DU)\d{1,2}$/);
  });
  it('所属经络存在', () => {
    for (const p of acupoints) expect(mids.has(p.meridianId), p.id).toBe(true);
  });
  it('必填内容齐全', () => {
    for (const p of acupoints) {
      expect(p.locationText.length, p.id).toBeGreaterThan(5);
      expect(p.locationPlain.length, p.id).toBeGreaterThan(5);
      expect(p.howToFind.length, p.id).toBeGreaterThan(5);
      expect(p.indications.length, p.id).toBeGreaterThanOrEqual(2);
      expect(p.coords.length, p.id).toBeGreaterThanOrEqual(1);
      expect(p.pinyin, p.id).toMatch(/^[A-Za-z]+$/);
      expect(p.verified, p.id).toBe(false);
    }
  });
  it('坐标在 viewBox 内', () => {
    for (const p of acupoints)
      for (const c of p.coords) {
        expect(c.x, p.id).toBeGreaterThanOrEqual(0);
        expect(c.x, p.id).toBeLessThanOrEqual(400);
        expect(c.y, p.id).toBeGreaterThanOrEqual(0);
        expect(c.y, p.id).toBeLessThanOrEqual(1000);
      }
  });
  it('一期收录量达标', () => expect(acupoints.length).toBeGreaterThanOrEqual(100));
});

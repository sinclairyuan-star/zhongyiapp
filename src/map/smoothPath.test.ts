import { describe, it, expect } from 'vitest';
import { pointsToSmoothPath } from './smoothPath';

describe('pointsToSmoothPath', () => {
  it('空数组返回空串', () => expect(pointsToSmoothPath([])).toBe(''));
  it('单点返回 M', () => expect(pointsToSmoothPath([[10, 20]])).toBe('M10,20'));
  it('两点生成一段 C 曲线且以终点结束', () => {
    const d = pointsToSmoothPath([[0, 0], [100, 100]]);
    expect(d.startsWith('M0,0 C') || d.startsWith('M0,0C')).toBe(true);
    expect(d.endsWith('100,100')).toBe(true);
  });
  it('N 点生成 N-1 段 C', () => {
    const d = pointsToSmoothPath([[0, 0], [10, 10], [20, 0], [30, 10]]);
    expect(d.split('C').length - 1).toBe(3);
  });
});

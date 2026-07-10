import { describe, it, expect } from 'vitest';
import { FULL_VB, zoomAt, pan } from './viewBoxMath';

describe('viewBox 缩放平移', () => {
  it('放大2倍宽高减半且缩放中心不动', () => {
    const vb = zoomAt(FULL_VB, 200, 500, 2);
    expect(vb.w).toBe(200); expect(vb.h).toBe(500);
    expect(vb.x).toBe(100); expect(vb.y).toBe(250);
  });
  it('缩小不会超出全图范围', () => {
    const vb = zoomAt({ x: 100, y: 250, w: 200, h: 500 }, 200, 500, 0.1);
    expect(vb).toEqual(FULL_VB);
  });
  it('平移会被夹紧在边界内', () => {
    const vb = pan({ x: 0, y: 0, w: 200, h: 500 }, 999, 999);
    expect(vb.x).toBe(0); expect(vb.y).toBe(0);
  });
  it('最大放大倍数受限（w 最小 40）', () => {
    const vb = zoomAt(FULL_VB, 200, 500, 1000);
    expect(vb.w).toBe(40);
  });
});

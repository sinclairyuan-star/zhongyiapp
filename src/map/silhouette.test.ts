import { describe, it, expect } from 'vitest';
import { silhouettes } from './silhouette';
import { VIEWBOX } from '../types';

describe('人体轮廓', () => {
  it('三视图齐全且所有笔画坐标在 viewBox 内', () => {
    for (const view of ['front', 'back', 'side'] as const) {
      const s = silhouettes[view];
      expect(s.strokes.length).toBeGreaterThan(5);
      for (const st of s.strokes)
        for (const [x, y] of st.pts) {
          expect(x, `${view} x`).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(VIEWBOX.w);
          expect(y, `${view} y`).toBeGreaterThanOrEqual(0);
          expect(y).toBeLessThanOrEqual(VIEWBOX.h);
        }
    }
  });
});

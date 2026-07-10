import { VIEWBOX } from '../types';

export interface VB { x: number; y: number; w: number; h: number }
export const FULL_VB: VB = { x: 0, y: 0, w: VIEWBOX.w, h: VIEWBOX.h };

function clampVB(vb: VB): VB {
  const w = Math.min(Math.max(vb.w, 40), VIEWBOX.w);
  const h = w * (VIEWBOX.h / VIEWBOX.w);
  const x = Math.min(Math.max(vb.x, 0), VIEWBOX.w - w);
  const y = Math.min(Math.max(vb.y, 0), VIEWBOX.h - h);
  return { x, y, w, h };
}

/** 以 (px,py)（SVG 用户坐标）为中心缩放 factor 倍。 */
export function zoomAt(vb: VB, px: number, py: number, factor: number): VB {
  const w = Math.min(Math.max(vb.w / factor, 40), VIEWBOX.w);
  const scale = w / vb.w;
  return clampVB({ x: px - (px - vb.x) * scale, y: py - (py - vb.y) * scale, w, h: vb.h * scale });
}

export function pan(vb: VB, dx: number, dy: number): VB {
  return clampVB({ ...vb, x: vb.x - dx, y: vb.y - dy });
}

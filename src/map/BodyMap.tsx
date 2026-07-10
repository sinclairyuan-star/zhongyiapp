import { useRef, useState, type ReactNode, type Ref } from 'react';
import type { ViewId } from '../types';
import { silhouettes } from './silhouette';
import { FULL_VB, zoomAt, pan, type VB } from './viewBoxMath';

interface Props {
  view: ViewId;
  children?: ReactNode;
  onSvgClick?: (x: number, y: number) => void;
  svgRef?: Ref<SVGSVGElement>;
}

/** 屏幕坐标 → SVG 用户坐标 */
export function toSvgPoint(svg: SVGSVGElement, clientX: number, clientY: number) {
  const pt = svg.createSVGPoint();
  pt.x = clientX; pt.y = clientY;
  const m = svg.getScreenCTM();
  return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
}

export default function BodyMap({ view, children, onSvgClick, svgRef }: Props) {
  const [vb, setVb] = useState<VB>(FULL_VB);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const localRef = useRef<SVGSVGElement | null>(null);
  const sil = silhouettes[view];

  return (
    <svg
      ref={el => { localRef.current = el; if (typeof svgRef === 'function') svgRef(el); }}
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      className="bodymap"
      onWheel={e => {
        const svg = localRef.current; if (!svg) return;
        const p = toSvgPoint(svg, e.clientX, e.clientY);
        setVb(v => zoomAt(v, p.x, p.y, e.deltaY < 0 ? 1.2 : 1 / 1.2));
      }}
      onPointerDown={e => {
        (e.target as Element).setPointerCapture?.(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, moved: false };
      }}
      onPointerMove={e => {
        const d = drag.current; const svg = localRef.current;
        if (!d || !svg) return;
        const scale = vb.w / svg.getBoundingClientRect().width;
        const dx = (e.clientX - d.x) * scale, dy = (e.clientY - d.y) * scale;
        if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 3) d.moved = true;
        setVb(v => pan(v, dx, dy));
        d.x = e.clientX; d.y = e.clientY;
      }}
      onPointerUp={e => {
        const svg = localRef.current;
        if (drag.current && !drag.current.moved && svg && onSvgClick) {
          const p = toSvgPoint(svg, e.clientX, e.clientY);
          onSvgClick(Math.round(p.x), Math.round(p.y));
        }
        drag.current = null;
      }}
      onDoubleClick={() => setVb(FULL_VB)}
    >
      <circle cx={sil.head.cx} cy={sil.head.cy} r={sil.head.r} fill="#EDE0CC" />
      {sil.strokes.map((s, i) => (
        <polyline key={i} points={s.pts.map(p => p.join(',')).join(' ')}
          fill="none" stroke="#EDE0CC" strokeWidth={s.w}
          strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {children}
    </svg>
  );
}

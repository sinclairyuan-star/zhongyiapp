import { meridians } from '../data/meridians';
import { pointsToSmoothPath } from './smoothPath';
import type { ViewId } from '../types';

interface Props { view: ViewId; selectedId: string | null; animateKey: number }

export default function MeridianLayer({ view, selectedId, animateKey }: Props) {
  return (
    <g>
      {meridians.map(m => {
        const pts = m.svgPoints[view];
        if (!pts || pts.length === 0) return null;
        const selected = m.id === selectedId;
        const dim = selectedId !== null && !selected;
        return (
          <path key={m.id + (selected ? animateKey : '')}
            d={pointsToSmoothPath(pts)} fill="none"
            stroke={m.color} strokeWidth={selected ? 4 : 2.5}
            strokeLinecap="round" opacity={dim ? 0.15 : 1}
            pathLength={1} className={selected ? 'meridian-flow' : undefined} />
        );
      })}
    </g>
  );
}

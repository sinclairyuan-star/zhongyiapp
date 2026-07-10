import { acupoints } from '../data/acupoints';
import { meridians } from '../data/meridians';
import type { ViewId } from '../types';

const colorOf = Object.fromEntries(meridians.map(m => [m.id, m.color]));

interface Props {
  view: ViewId;
  selectedMeridianId: string | null;
  selectedPointId: string | null;
  onSelect: (id: string) => void;
}

export default function AcupointLayer({ view, selectedMeridianId, selectedPointId, onSelect }: Props) {
  return (
    <g>
      {acupoints.flatMap(p =>
        p.coords.filter(c => c.view === view).map(c => {
          const dim = selectedMeridianId !== null && p.meridianId !== selectedMeridianId;
          const sel = p.id === selectedPointId;
          return (
            <g key={p.id} opacity={dim ? 0.15 : 1} style={{ cursor: 'pointer' }}
               onPointerUp={e => { e.stopPropagation(); onSelect(p.id); }}>
              <circle cx={c.x} cy={c.y} r={sel ? 7 : p.isCommon ? 5 : 3.5}
                fill={p.isCommon ? colorOf[p.meridianId] : '#fff'}
                stroke={colorOf[p.meridianId]} strokeWidth={1.5} />
              <title>{p.name} {p.id}</title>
            </g>
          );
        }),
      )}
    </g>
  );
}

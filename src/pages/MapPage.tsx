import { useMemo, useState } from 'react';
import BodyMap from '../map/BodyMap';
import MeridianLayer from '../map/MeridianLayer';
import AcupointLayer from '../map/AcupointLayer';
import AcupointDetail from '../components/AcupointDetail';
import MeridianList from '../components/MeridianList';
import { meridians } from '../data/meridians';
import type { ViewId } from '../types';

const VIEWS: { id: ViewId; label: string }[] = [
  { id: 'front', label: '正面' }, { id: 'back', label: '背面' }, { id: 'side', label: '侧面' },
];

export default function MapPage() {
  const [view, setView] = useState<ViewId>('front');
  const [meridianId, setMeridianId] = useState<string | null>(null);
  const [pointId, setPointId] = useState<string | null>(null);
  const [animateKey, setAnimateKey] = useState(0);
  const selected = useMemo(() => meridians.find(m => m.id === meridianId), [meridianId]);

  function selectMeridian(id: string | null) {
    setMeridianId(id);
    setPointId(null);
    setAnimateKey(k => k + 1);
    // 自动切到该经络有路径的视图
    if (id) {
      const m = meridians.find(x => x.id === id)!;
      if (!m.svgPoints[view]?.length) {
        const v = (Object.keys(m.svgPoints) as ViewId[]).find(k => m.svgPoints[k]?.length);
        if (v) setView(v);
      }
    }
  }

  return (
    <div className="mappage">
      <MeridianList selectedId={meridianId} onSelect={selectMeridian} />
      <div className="mapcenter">
        <div className="viewtabs">
          {VIEWS.map(v => (
            <button key={v.id} className={v.id === view ? 'active' : ''} onClick={() => setView(v.id)}>
              {v.label}
            </button>
          ))}
        </div>
        {selected && <p className="summary">{selected.name}：{selected.pathSummary}</p>}
        <BodyMap view={view}>
          <MeridianLayer view={view} selectedId={meridianId} animateKey={animateKey} />
          <AcupointLayer view={view} selectedMeridianId={meridianId}
            selectedPointId={pointId} onSelect={setPointId} />
        </BodyMap>
      </div>
      {pointId && <AcupointDetail pointId={pointId} onClose={() => setPointId(null)} />}
    </div>
  );
}

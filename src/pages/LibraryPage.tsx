import { useState } from 'react';
import { acupoints } from '../data/acupoints';
import { meridians } from '../data/meridians';
import { filterAcupoints } from '../search';
import AcupointDetail from '../components/AcupointDetail';

export default function LibraryPage() {
  const [q, setQ] = useState('');
  const [mid, setMid] = useState<string | null>(null);
  const [pointId, setPointId] = useState<string | null>(null);
  const result = filterAcupoints(acupoints, q, mid);

  return (
    <div className="library">
      <div className="library-main">
        <div className="library-bar">
          <input placeholder="搜索穴位：名称 / 拼音 / 编号" value={q} onChange={e => setQ(e.target.value)} />
          <select value={mid ?? ''} onChange={e => setMid(e.target.value || null)}>
            <option value="">全部经络</option>
            {meridians.map(m => <option key={m.id} value={m.id}>{m.shortName}</option>)}
          </select>
        </div>
        <p className="library-count">{result.length} 个穴位</p>
        <ul className="library-list">
          {result.map(p => (
            <li key={p.id} onClick={() => setPointId(p.id)}>
              <strong>{p.name}</strong> <span>{p.pinyin} · {p.id}</span>
              <em>{meridians.find(m => m.id === p.meridianId)?.shortName}</em>
            </li>
          ))}
        </ul>
      </div>
      {pointId && <AcupointDetail pointId={pointId} onClose={() => setPointId(null)} />}
    </div>
  );
}

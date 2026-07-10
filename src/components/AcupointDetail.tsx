import { acupoints } from '../data/acupoints';
import { meridians } from '../data/meridians';

export default function AcupointDetail({ pointId, onClose }: { pointId: string; onClose: () => void }) {
  const p = acupoints.find(a => a.id === pointId);
  if (!p) return null;
  const m = meridians.find(x => x.id === p.meridianId)!;
  return (
    <aside className="detail">
      <button className="detail-close" onClick={onClose}>×</button>
      <h2>{p.name} <small>{p.pinyin} · {p.id}</small></h2>
      <p className="detail-meridian">
        <span className="dot" style={{ background: m.color }} /> {m.name}
        {p.specialRoles.length > 0 && <span className="roles">{p.specialRoles.join(' · ')}</span>}
      </p>
      {!p.verified && <p className="unverified">⚠ 此条内容尚未人工核对，请对照教材确认</p>}
      <h3>怎么找到它</h3>
      <p>{p.locationPlain}</p>
      <p className="howto">👉 {p.howToFind}</p>
      <details><summary>教科书定位</summary><p>{p.locationText}</p></details>
      <h3>主治</h3>
      <ul>{p.indications.map(s => <li key={s}>{s}</li>)}</ul>
    </aside>
  );
}

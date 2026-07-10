import { meridians } from '../data/meridians';

interface Props { selectedId: string | null; onSelect: (id: string | null) => void }

export default function MeridianList({ selectedId, onSelect }: Props) {
  return (
    <nav className="mlist">
      {meridians.map(m => (
        <button key={m.id} className={m.id === selectedId ? 'mitem active' : 'mitem'}
          onClick={() => onSelect(m.id === selectedId ? null : m.id)}>
          <span className="dot" style={{ background: m.color }} />
          <span className="mname">{m.shortName}</span>
          <span className="mmeta">{m.yinYang}{m.hours ? ` · ${m.hours.split(' ')[0]}` : ''}</span>
        </button>
      ))}
    </nav>
  );
}

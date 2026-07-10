import { useState } from 'react';
import BodyMap from './map/BodyMap';
import MeridianLayer from './map/MeridianLayer';
import AcupointLayer from './map/AcupointLayer';

export default function App() {
  const [selectedMeridianId, setSelectedMeridianId] = useState<string | null>(null);
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [animateKey, setAnimateKey] = useState(0);

  const handleSelectMeridian = (id: string) => {
    setSelectedMeridianId(prev => prev === id ? null : id);
    setAnimateKey(k => k + 1);
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
        <button onClick={() => handleSelectMeridian('LU')}>Select LU</button>
        <button onClick={() => handleSelectMeridian('LI')}>Select LI</button>
        <button onClick={() => handleSelectMeridian('ST')}>Select ST</button>
        <button onClick={() => setSelectedMeridianId(null)}>Clear Selection</button>
      </div>
      <div style={{ flex: 1 }}>
        <BodyMap view="front">
          <MeridianLayer view="front" selectedId={selectedMeridianId} animateKey={animateKey} />
          <AcupointLayer view="front" selectedMeridianId={selectedMeridianId} selectedPointId={selectedPointId} onSelect={(id) => { setSelectedPointId(id); console.log('Selected point:', id); }} />
        </BodyMap>
      </div>
    </div>
  );
}

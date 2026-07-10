import { useState } from 'react';
import MapPage from './pages/MapPage';
import LibraryPage from './pages/LibraryPage';

type Tab = 'map' | 'library';

export default function App() {
  const [tab, setTab] = useState<Tab>('map');
  return (
    <div className="app">
      <header className="topbar">
        <span className="brand">经络学堂</span>
        <nav>
          <button className={tab === 'map' ? 'active' : ''} onClick={() => setTab('map')}>经络图</button>
          <button className={tab === 'library' ? 'active' : ''} onClick={() => setTab('library')}>穴位库</button>
          <button disabled title="二期开发中">卡片</button>
          <button disabled title="三期开发中">课程</button>
        </nav>
        <span className="disclaimer">本工具仅供学习参考，不构成医疗建议</span>
      </header>
      <main className="page">{tab === 'map' ? <MapPage /> : <LibraryPage />}</main>
    </div>
  );
}

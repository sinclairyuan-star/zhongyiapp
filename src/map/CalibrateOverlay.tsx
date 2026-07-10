import type { ViewId } from '../types';

interface Props { view: ViewId; points: [number, number][]; onClear: () => void }

export default function CalibrateOverlay({ view, points, onClear }: Props) {
  const last = points[points.length - 1];
  return (
    <div className="calibrate">
      <strong>标定模式</strong>
      <div>视图：{view} ｜ 已点 {points.length} 个点{last ? ` ｜ 最新 ${last[0]},${last[1]}` : ''}</div>
      <div className="calibrate-btns">
        <button disabled={!last} onClick={() =>
          navigator.clipboard.writeText(`{ view: '${view}', x: ${last[0]}, y: ${last[1]} }`)}>
          复制单点
        </button>
        <button disabled={points.length === 0} onClick={() =>
          navigator.clipboard.writeText(JSON.stringify(points))}>
          复制点序列
        </button>
        <button onClick={onClear}>清空</button>
      </div>
    </div>
  );
}

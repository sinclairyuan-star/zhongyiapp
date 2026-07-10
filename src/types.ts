export type ViewId = 'front' | 'back' | 'side';
export const VIEWBOX = { w: 400, h: 1000 } as const;

export interface Meridian {
  id: string;                 // 'LU'
  name: string;               // '手太阴肺经'
  shortName: string;          // '肺经'
  yinYang: '阴' | '阳';
  element: '金' | '木' | '水' | '火' | '土' | null; // 任督为 null
  organ: string;              // '肺'
  color: string;              // '#8C9BAB'
  hours: string;              // '寅时 03:00–05:00'，任督为 ''
  pathSummary: string;        // 一句话走向（小白友好）
  routeDescription: string;   // 循行描述
  svgPoints: Partial<Record<ViewId, [number, number][]>>; // 路径点，渲染时平滑
}

export interface AcupointCoord { view: ViewId; x: number; y: number; }

export interface Acupoint {
  id: string;                 // 'LU7'（即国际编号）
  name: string;               // '列缺'
  pinyin: string;             // 'Lieque'
  meridianId: string;         // 'LU'
  locationText: string;       // 教科书版定位
  locationPlain: string;      // 人话版定位
  howToFind: string;          // 简易取穴法（可操作动作）
  indications: string[];      // 主治（生活化）
  isCommon: boolean;
  specialRoles: string[];     // 如 ['络穴']，可空数组
  coords: AcupointCoord[];    // 至少1个
  verified: boolean;          // 初始 false
}

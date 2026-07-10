# 中医经络学习应用 · 一期 MVP 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建交互式经络图 Web 应用一期：三视图 SVG 人体 + 14 条经络 + 约 113 个常用穴位数据、高亮/流动动画、穴位详情、穴位库搜索、开发者标定模式。

**Architecture:** Vite + React + TypeScript 纯静态单页应用。所有数据为本地 TS 文件（数据即代码），SVG 图形组件完全由数据驱动，无后端。人体轮廓用"粗圆头笔画骨架"技法绘制（折线 + 大 stroke-width + round linecap），经络路径存为点数组、渲染时用 Catmull-Rom 平滑成贝塞尔曲线。

**Tech Stack:** React 18, TypeScript 5, Vite 5, Vitest 2（仅 node 环境测纯逻辑与数据，无 jsdom）。

**Spec:** `docs/superpowers/specs/2026-07-10-meridian-learning-app-design.md`

## Global Constraints

- 运行时依赖仅 `react` / `react-dom`，不引入 d3、three.js、路由库、UI 库
- 三视图共用 viewBox `0 0 400 1000`；所有坐标必须落在该范围内
- 所有界面文案为中文；穴位详情默认展示"人话版"定位，教科书版折叠
- 每个穴位数据必填：双版本定位、简易取穴法、主治（≥2 条）、坐标；`verified` 初始一律 `false`
- 内容以《经络腧穴学》规划教材与 GB/T 12346 为准绳；首页含免责声明："本工具仅供学习参考，不构成医疗建议"
- 数据完整性由 Vitest 校验测试强制；UI 以手动验收为主
- 测试命令统一 `npm test`（= `vitest run`）；提交信息用 conventional commits 中文描述

### 附录 A：人体关键点（landmarks，正/背视图通用，观察者视角）

| 部位 | 坐标 | 部位 | 坐标 |
|---|---|---|---|
| 头顶 | 200,38 | 头心(圆心 r44) | 200,82 |
| 下颌 | 200,128 | 颈根 | 200,152 |
| 左肩/右肩 | 146,178 / 254,178 | 左肘/右肘 | 108,330 / 292,330 |
| 左腕/右腕 | 86,442 / 314,442 | 左指尖/右指尖 | ~72,520 / ~328,520 |
| 胸中 | 200,225 | 脐 | 200,372 |
| 耻骨 | 200,455 | 左髋/右髋 | 168,460 / 232,460 |
| 左膝/右膝 | 172,672 / 228,672 | 左踝/右踝 | 180,890 / 220,890 |
| 左趾/右趾 | 172,965 / 228,965 | | |

侧视图（面朝观察者左侧）：头心 205,82 r42，躯干轴 200,152→196,455，膝 206,672，踝 200,890，足尖 158,962。

绘制约定：四肢经络画在**观察者右侧**（x>200）的臂/腿上；任督与正中线穴位 x=200。

---

### Task 1: 项目脚手架

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`, `src/main.tsx`, `src/App.tsx`, `src/styles.css`, `src/smoke.test.ts`

**Interfaces:**
- Produces: 可运行的 Vite dev 环境与 `npm test` 测试环境；`App` 根组件（后续任务改写）

- [ ] **Step 1: 写入项目配置文件**

`package.json`:
```json
{
  "name": "meridian-app",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.4",
    "typescript": "~5.6.2",
    "vite": "^5.4.11",
    "vitest": "^2.1.8"
  }
}
```

`tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "types": ["vite/client"]
  },
  "include": ["src"]
}
```

`vite.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: { include: ['src/**/*.test.ts'] },
});
```

`.gitignore`:
```
node_modules
dist
```

`index.html`:
```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>经络学堂</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`src/main.tsx`:
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

`src/App.tsx`:
```tsx
export default function App() {
  return <h1>经络学堂</h1>;
}
```

`src/styles.css`:
```css
* { box-sizing: border-box; margin: 0; }
body { font-family: system-ui, "Microsoft YaHei", sans-serif; color: #2b2b2b; background: #faf8f5; }
```

`src/smoke.test.ts`:
```ts
import { describe, it, expect } from 'vitest';

describe('环境', () => {
  it('vitest 正常工作', () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 2: 安装依赖**

Run: `npm install`
Expected: 无 error 退出。

- [ ] **Step 3: 验证测试与 dev server**

Run: `npm test`
Expected: 1 passed。

Run: `npm run build`
Expected: 构建成功，生成 `dist/`。

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: Vite+React+TS+Vitest 脚手架"
```

---

### Task 2: 类型定义与 14 条经络元数据

**Files:**
- Create: `src/types.ts`, `src/data/meridians.ts`, `src/data/theory.ts`, `src/data/meridians.test.ts`

**Interfaces:**
- Produces:
  - `types.ts`: `ViewId = 'front'|'back'|'side'`、`Meridian`、`Acupoint`、`AcupointCoord` 接口（字段见下）
  - `meridians.ts`: `export const meridians: Meridian[]`（14 条，顺序=流注顺序+任督）
  - `VIEWBOX = { w: 400, h: 1000 }`（`types.ts` 导出）

- [ ] **Step 1: 写失败的校验测试**

`src/data/meridians.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { meridians } from './meridians';

const TWELVE = ['LU','LI','ST','SP','HT','SI','BL','KI','PC','TE','GB','LR'];

describe('经络数据完整性', () => {
  it('共14条且id唯一、顺序正确', () => {
    expect(meridians.map(m => m.id)).toEqual([...TWELVE, 'RN', 'DU']);
  });
  it('十二正经有阴阳、五行、当令时辰', () => {
    for (const m of meridians.filter(m => TWELVE.includes(m.id))) {
      expect(m.yinYang, m.id).toMatch(/^[阴阳]$/);
      expect(m.element, m.id).toMatch(/^[金木水火土]$/);
      expect(m.hours, m.id).toMatch(/^\S+ \d{2}:00–\d{2}:00$/);
    }
  });
  it('必填文案非空', () => {
    for (const m of meridians) {
      expect(m.name.length, m.id).toBeGreaterThan(1);
      expect(m.pathSummary.length, m.id).toBeGreaterThan(5);
      expect(m.routeDescription.length, m.id).toBeGreaterThan(10);
      expect(m.color, m.id).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test`
Expected: FAIL —— 找不到 `./meridians`。

- [ ] **Step 3: 写类型与数据**

`src/types.ts`:
```ts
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
```

`src/data/theory.ts`（三期占位）:
```ts
// 三期课程模块数据占位。结构待三期设计。
export const theory: unknown[] = [];
```

`src/data/meridians.ts` —— 14 条完整录入。任督 `yinYang` 分别为 `'阴'`/`'阳'`。`svgPoints` 本任务先全部 `{}`，Task 4 填充。完整内容（逐条录入，`routeDescription` 按教材循行概述 1-2 句）：

| id | name | shortName | 阴阳 | 五行 | organ | color | hours | pathSummary |
|---|---|---|---|---|---|---|---|---|
| LU | 手太阴肺经 | 肺经 | 阴 | 金 | 肺 | #8C9BAB | 寅时 03:00–05:00 | 起于胸口外上方，沿手臂内侧前缘走到拇指端 |
| LI | 手阳明大肠经 | 大肠经 | 阳 | 金 | 大肠 | #5B8DB8 | 卯时 05:00–07:00 | 起于食指端，沿手臂外侧前缘上行，过肩颈到对侧鼻旁 |
| ST | 足阳明胃经 | 胃经 | 阳 | 土 | 胃 | #E0B12B | 辰时 07:00–09:00 | 起于眼下，经面部下行，过胸腹沿腿前外侧到第二趾端 |
| SP | 足太阴脾经 | 脾经 | 阴 | 土 | 脾 | #C99700 | 巳时 09:00–11:00 | 起于大趾内侧端，沿腿内侧前缘上行入腹胸 |
| HT | 手少阴心经 | 心经 | 阴 | 火 | 心 | #D64545 | 午时 11:00–13:00 | 起于腋窝中心，沿手臂内侧后缘走到小指端 |
| SI | 手太阳小肠经 | 小肠经 | 阳 | 火 | 小肠 | #E2734F | 未时 13:00–15:00 | 起于小指端，沿手臂外侧后缘上行，绕肩胛到耳前 |
| BL | 足太阳膀胱经 | 膀胱经 | 阳 | 水 | 膀胱 | #3D5A80 | 申时 15:00–17:00 | 起于内眼角，过头顶沿背腰两侧下行，经腿后侧到小趾端 |
| KI | 足少阴肾经 | 肾经 | 阴 | 水 | 肾 | #23395B | 酉时 17:00–19:00 | 起于足底涌泉，沿腿内侧后缘上行入腹胸 |
| PC | 手厥阴心包经 | 心包经 | 阴 | 火 | 心包 | #C2185B | 戌时 19:00–21:00 | 起于胸中，沿手臂内侧正中走到中指端 |
| TE | 手少阳三焦经 | 三焦经 | 阳 | 火 | 三焦 | #E88A5A | 亥时 21:00–23:00 | 起于无名指端，沿手臂外侧正中上行，绕耳到眉梢 |
| GB | 足少阳胆经 | 胆经 | 阳 | 木 | 胆 | #57A773 | 子时 23:00–01:00 | 起于外眼角，在头侧反复折行，沿身体侧面下行到第四趾端 |
| LR | 足厥阴肝经 | 肝经 | 阴 | 木 | 肝 | #2F7D4F | 丑时 01:00–03:00 | 起于大趾外侧端，沿腿内侧中线上行，环绕阴部入胁肋 |
| RN | 任脉 | 任脉 | 阴 | null | — | #7E57C2 | (空) | 起于小腹内，沿身体前正中线上行到下唇下方 |
| DU | 督脉 | 督脉 | 阳 | null | — | #AA3E1C | (空) | 起于尾骨端，沿背部正中线上行过头顶到上唇内 |

- [ ] **Step 4: 运行测试确认通过**

Run: `npm test`
Expected: 全部 PASS。

- [ ] **Step 5: Commit**

```bash
git add src/types.ts src/data
git commit -m "feat: 类型定义与十四经络元数据"
```

---

### Task 3: 人体轮廓（三视图笔画骨架）

**Files:**
- Create: `src/map/silhouette.ts`, `src/map/silhouette.test.ts`

**Interfaces:**
- Produces:
  - `interface Stroke { pts: [number, number][]; w: number }`
  - `export const silhouettes: Record<ViewId, { strokes: Stroke[]; head: { cx: number; cy: number; r: number } }>`
  - 渲染约定：每个 Stroke 画成 `<polyline>`，`stroke-width=w`、`stroke-linecap/linejoin: round`、颜色 `#EDE0CC`；头部为 `<circle>`

- [ ] **Step 1: 写失败测试（坐标范围校验）**

`src/map/silhouette.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { silhouettes } from './silhouette';
import { VIEWBOX } from '../types';

describe('人体轮廓', () => {
  it('三视图齐全且所有笔画坐标在 viewBox 内', () => {
    for (const view of ['front', 'back', 'side'] as const) {
      const s = silhouettes[view];
      expect(s.strokes.length).toBeGreaterThan(5);
      for (const st of s.strokes)
        for (const [x, y] of st.pts) {
          expect(x, `${view} x`).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(VIEWBOX.w);
          expect(y, `${view} y`).toBeGreaterThanOrEqual(0);
          expect(y).toBeLessThanOrEqual(VIEWBOX.h);
        }
    }
  });
});
```

- [ ] **Step 2: 运行确认失败**

Run: `npm test` → FAIL（模块不存在）。

- [ ] **Step 3: 实现骨架数据**

`src/map/silhouette.ts`（正/背同构，侧视另绘；按附录 A landmarks）:
```ts
import type { ViewId } from '../types';

export interface Stroke { pts: [number, number][]; w: number }

const frontStrokes: Stroke[] = [
  { pts: [[200, 128], [200, 162]], w: 34 },                    // 颈
  { pts: [[200, 168], [200, 448]], w: 118 },                   // 躯干
  { pts: [[254, 178], [292, 330], [314, 442]], w: 30 },        // 右臂
  { pts: [[146, 178], [108, 330], [86, 442]], w: 30 },         // 左臂
  { pts: [[314, 442], [322, 478]], w: 26 },                    // 右掌
  { pts: [[86, 442], [78, 478]], w: 26 },                      // 左掌
  // 右手五指（拇指偏内）
  { pts: [[316, 478], [306, 500]], w: 7 }, { pts: [[320, 482], [316, 510]], w: 7 },
  { pts: [[323, 483], [324, 514]], w: 7 }, { pts: [[326, 482], [331, 508]], w: 7 },
  { pts: [[329, 479], [338, 498]], w: 7 },
  // 左手五指（镜像）
  { pts: [[84, 478], [94, 500]], w: 7 }, { pts: [[80, 482], [84, 510]], w: 7 },
  { pts: [[77, 483], [76, 514]], w: 7 }, { pts: [[74, 482], [69, 508]], w: 7 },
  { pts: [[71, 479], [62, 498]], w: 7 },
  { pts: [[232, 460], [228, 672]], w: 48 },                    // 右大腿
  { pts: [[228, 672], [220, 890]], w: 34 },                    // 右小腿
  { pts: [[168, 460], [172, 672]], w: 48 },                    // 左大腿
  { pts: [[172, 672], [180, 890]], w: 34 },                    // 左小腿
  { pts: [[220, 892], [228, 960]], w: 26 },                    // 右足
  { pts: [[180, 892], [172, 960]], w: 26 },                    // 左足
];

const sideStrokes: Stroke[] = [
  { pts: [[202, 128], [200, 162]], w: 32 },                    // 颈
  { pts: [[200, 168], [196, 448]], w: 90 },                    // 躯干
  { pts: [[206, 182], [216, 330], [206, 442]], w: 28 },        // 臂（贴身）
  { pts: [[206, 442], [204, 486]], w: 22 },                    // 手
  { pts: [[198, 460], [206, 672]], w: 46 },                    // 大腿
  { pts: [[206, 672], [200, 890]], w: 32 },                    // 小腿
  { pts: [[200, 892], [162, 956]], w: 24 },                    // 足（朝观察者左）
];

export const silhouettes: Record<ViewId, { strokes: Stroke[]; head: { cx: number; cy: number; r: number } }> = {
  front: { strokes: frontStrokes, head: { cx: 200, cy: 82, r: 44 } },
  back:  { strokes: frontStrokes, head: { cx: 200, cy: 82, r: 44 } },
  side:  { strokes: sideStrokes,  head: { cx: 205, cy: 82, r: 42 } },
};
```

- [ ] **Step 4: 运行测试通过后 Commit**

Run: `npm test` → PASS。
```bash
git add src/map
git commit -m "feat: 三视图人体轮廓骨架数据"
```

---

### Task 4: 经络路径点与平滑曲线工具

**Files:**
- Create: `src/map/smoothPath.ts`, `src/map/smoothPath.test.ts`
- Modify: `src/data/meridians.ts`（填充 `svgPoints`）
- Modify: `src/data/meridians.test.ts`（追加路径校验）

**Interfaces:**
- Produces: `pointsToSmoothPath(pts: [number, number][]): string`（Catmull-Rom → cubic bezier 的 SVG path d）；每条经络主视图的 `svgPoints`

- [ ] **Step 1: 写 smoothPath 失败测试**

`src/map/smoothPath.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { pointsToSmoothPath } from './smoothPath';

describe('pointsToSmoothPath', () => {
  it('空数组返回空串', () => expect(pointsToSmoothPath([])).toBe(''));
  it('单点返回 M', () => expect(pointsToSmoothPath([[10, 20]])).toBe('M10,20'));
  it('两点生成一段 C 曲线且以终点结束', () => {
    const d = pointsToSmoothPath([[0, 0], [100, 100]]);
    expect(d.startsWith('M0,0 C') || d.startsWith('M0,0C')).toBe(true);
    expect(d.endsWith('100,100')).toBe(true);
  });
  it('N 点生成 N-1 段 C', () => {
    const d = pointsToSmoothPath([[0, 0], [10, 10], [20, 0], [30, 10]]);
    expect(d.split('C').length - 1).toBe(3);
  });
});
```

- [ ] **Step 2: 运行确认失败** → `npm test` FAIL。

- [ ] **Step 3: 实现**

`src/map/smoothPath.ts`:
```ts
const r = (n: number) => Math.round(n * 10) / 10;

/** Catmull-Rom 平滑：把点序列转成 SVG cubic bezier path。 */
export function pointsToSmoothPath(pts: [number, number][]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M${pts[0][0]},${pts[0][1]}`;
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, pts.length - 1)];
    d += ` C${r(p1[0] + (p2[0] - p0[0]) / 6)},${r(p1[1] + (p2[1] - p0[1]) / 6)}`
       + ` ${r(p2[0] - (p3[0] - p1[0]) / 6)},${r(p2[1] - (p3[1] - p1[1]) / 6)}`
       + ` ${p2[0]},${p2[1]}`;
  }
  return d;
}
```

- [ ] **Step 4: 填充 14 条经络的 svgPoints**

主视图路径点（首字段为视图；坐标为示意近似，后续用标定模式微调）：

- LU front: `[232,208],[262,250],[284,322],[296,372],[306,424],[310,440],[316,492]`
- LI front: `[330,500],[322,462],[318,444],[296,352],[292,332],[258,180],[236,150],[220,126],[208,110]`
- ST front: `[212,92],[212,112],[224,116],[230,150],[238,180],[236,230],[228,300],[222,372],[226,455],[232,560],[232,676],[234,708],[238,780],[222,884],[226,948]`
- SP front: `[246,950],[242,916],[214,860],[210,820],[212,690],[216,640],[228,520],[240,420],[240,372],[236,300],[228,240]`
- HT front: `[262,205],[286,336],[318,425],[320,442],[334,505]`
- SI back: `[334,505],[326,470],[316,436],[294,334],[258,196],[240,230],[228,180],[224,140],[230,96]`
- BL back: `[192,88],[196,60],[200,40],[206,70],[212,150],[216,214],[216,298],[216,382],[220,455],[226,560],[228,672],[226,780],[232,890],[240,962]`
- KI front: `[218,975],[208,888],[206,850],[210,760],[214,676],[224,560],[232,455],[228,372],[224,300],[220,235]`
- PC front: `[240,230],[288,332],[310,418],[312,442],[318,478],[322,516]`
- TE back: `[326,512],[320,478],[314,444],[308,418],[294,340],[262,184],[240,150],[222,116],[226,80]`
- GB side: `[168,84],[196,64],[216,120],[208,170],[212,300],[218,470],[212,600],[206,690],[204,850],[198,900],[176,930]`
- LR front: `[234,958],[228,928],[212,860],[208,800],[218,668],[230,560],[236,470],[238,400],[238,330],[228,300]`
- RN front: `[200,452],[200,412],[200,372],[200,320],[200,232],[200,160],[200,122]`
- DU back: `[200,452],[200,368],[200,346],[200,240],[200,160],[200,128],[200,40]`（另 front 补 `[200,84],[200,116]` 两点段可省，印堂/水沟以穴位点呈现即可）

- [ ] **Step 5: 追加数据校验测试**

在 `src/data/meridians.test.ts` 追加：
```ts
  it('每条经络至少一个视图有≥4个路径点且坐标在范围内', () => {
    for (const m of meridians) {
      const views = Object.values(m.svgPoints).filter(p => p && p.length > 0);
      expect(views.length, m.id).toBeGreaterThan(0);
      for (const pts of views)
        for (const [x, y] of pts!) {
          expect(x, m.id).toBeGreaterThanOrEqual(0);
          expect(x, m.id).toBeLessThanOrEqual(400);
          expect(y, m.id).toBeGreaterThanOrEqual(0);
          expect(y, m.id).toBeLessThanOrEqual(1000);
        }
    }
  });
```

- [ ] **Step 6: 全部测试通过后 Commit**

Run: `npm test` → PASS。
```bash
git add src/map/smoothPath.ts src/map/smoothPath.test.ts src/data/meridians.ts src/data/meridians.test.ts
git commit -m "feat: 经络路径点数据与平滑曲线工具"
```

---

### Task 5: 穴位数据 A —— 手六经（约 40 穴）

**Files:**
- Create: `src/data/acupoints/lu.ts`, `li.ts`, `ht.ts`, `si.ts`, `pc.ts`, `te.ts`, `src/data/acupoints/index.ts`, `src/data/acupoints.test.ts`

**Interfaces:**
- Produces: `export const acupoints: Acupoint[]`（`index.ts` 汇总各经文件并导出）

- [ ] **Step 1: 写失败的穴位校验测试**

`src/data/acupoints.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { acupoints } from './acupoints';
import { meridians } from './meridians';

const mids = new Set(meridians.map(m => m.id));

describe('穴位数据完整性', () => {
  it('id 唯一且格式正确', () => {
    const ids = acupoints.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^(LU|LI|ST|SP|HT|SI|BL|KI|PC|TE|GB|LR|RN|DU)\d{1,2}$/);
  });
  it('所属经络存在', () => {
    for (const p of acupoints) expect(mids.has(p.meridianId), p.id).toBe(true);
  });
  it('必填内容齐全', () => {
    for (const p of acupoints) {
      expect(p.locationText.length, p.id).toBeGreaterThan(5);
      expect(p.locationPlain.length, p.id).toBeGreaterThan(5);
      expect(p.howToFind.length, p.id).toBeGreaterThan(5);
      expect(p.indications.length, p.id).toBeGreaterThanOrEqual(2);
      expect(p.coords.length, p.id).toBeGreaterThanOrEqual(1);
      expect(p.pinyin, p.id).toMatch(/^[A-Za-z]+$/);
      expect(p.verified, p.id).toBe(false);
    }
  });
  it('坐标在 viewBox 内', () => {
    for (const p of acupoints)
      for (const c of p.coords) {
        expect(c.x, p.id).toBeGreaterThanOrEqual(0);
        expect(c.x, p.id).toBeLessThanOrEqual(400);
        expect(c.y, p.id).toBeGreaterThanOrEqual(0);
        expect(c.y, p.id).toBeLessThanOrEqual(1000);
      }
  });
});
```

`src/data/acupoints/index.ts`（本任务先汇总手六经，Task 6 再追加）:
```ts
import type { Acupoint } from '../../types';
import { lu } from './lu'; import { li } from './li'; import { ht } from './ht';
import { si } from './si'; import { pc } from './pc'; import { te } from './te';

export const acupoints: Acupoint[] = [...lu, ...li, ...ht, ...si, ...pc, ...te];
```
另建 `src/data/acupoints.ts` 转发：`export { acupoints } from './acupoints/index';`

- [ ] **Step 2: 运行确认失败** → `npm test` FAIL。

- [ ] **Step 3: 录入手六经穴位**

**完整示例（每个穴位照此结构与质量录入）** —— `src/data/acupoints/lu.ts`:
```ts
import type { Acupoint } from '../../types';

export const lu: Acupoint[] = [
  {
    id: 'LU7', name: '列缺', pinyin: 'Lieque', meridianId: 'LU',
    locationText: '在前臂桡侧缘，桡骨茎突上方，腕横纹上1.5寸。',
    locationPlain: '手腕内侧，大拇指这一侧，腕横纹往手肘方向约两指宽的骨头边缘凹陷处。',
    howToFind: '两手虎口交叉相握，食指自然搭在另一手手腕的骨头突起上，指尖到达的小凹陷就是列缺。',
    indications: ['头痛、落枕', '咳嗽、咽喉痛', '手腕酸痛'],
    isCommon: true, specialRoles: ['络穴', '八脉交会穴(通任脉)'],
    coords: [{ view: 'front', x: 306, y: 424 }], verified: false,
  },
  // …… 其余各穴同结构
];
```

各经收录清单与坐标（view 均标注；文案字段按示例质量逐穴撰写，依据教材）：

| id | 名称 | pinyin | view | x,y | 常用 |
|---|---|---|---|---|---|
| LU1 中府 | Zhongfu | | front | 232,208 | ✓ |
| LU5 尺泽 | Chize | | front | 284,322 | ✓ |
| LU6 孔最 | Kongzui | | front | 296,372 | ✓ |
| LU7 列缺 | Lieque | | front | 306,424 | ✓ |
| LU9 太渊 | Taiyuan | | front | 310,440 | ✓ |
| LU10 鱼际 | Yuji | | front | 312,462 | ✓ |
| LU11 少商 | Shaoshang | | front | 316,492 | ✓ |
| LI1 商阳 | Shangyang | | front | 330,500 | ✓ |
| LI4 合谷 | Hegu | | front | 322,462 | ✓ |
| LI5 阳溪 | Yangxi | | front | 318,444 | ✓ |
| LI10 手三里 | Shousanli | | front | 296,352 | ✓ |
| LI11 曲池 | Quchi | | front | 292,332 | ✓ |
| LI15 肩髃 | Jianyu | | front | 258,180 | ✓ |
| LI20 迎香 | Yingxiang | | front | 208,110 | ✓ |
| HT1 极泉 | Jiquan | | front | 262,205 | ✓ |
| HT3 少海 | Shaohai | | front | 286,336 | ✓ |
| HT5 通里 | Tongli | | front | 318,425 | ✓ |
| HT6 阴郄 | Yinxi | | front | 319,432 | – |
| HT7 神门 | Shenmen | | front | 320,442 | ✓ |
| HT9 少冲 | Shaochong | | front | 334,505 | – |
| SI1 少泽 | Shaoze | | back | 334,505 | – |
| SI3 后溪 | Houxi | | back | 326,470 | ✓ |
| SI6 养老 | Yanglao | | back | 316,436 | ✓ |
| SI8 小海 | Xiaohai | | back | 294,334 | – |
| SI9 肩贞 | Jianzhen | | back | 258,196 | ✓ |
| SI11 天宗 | Tianzong | | back | 240,230 | ✓ |
| SI19 听宫 | Tinggong | | front | 230,94 | ✓ |
| PC3 曲泽 | Quze | | front | 288,332 | ✓ |
| PC6 内关 | Neiguan | | front | 310,418 | ✓ |
| PC7 大陵 | Daling | | front | 312,442 | ✓ |
| PC8 劳宫 | Laogong | | front | 318,478 | ✓ |
| PC9 中冲 | Zhongchong | | front | 322,516 | – |
| TE1 关冲 | Guanchong | | back | 326,512 | – |
| TE3 中渚 | Zhongzhu | | back | 320,478 | ✓ |
| TE4 阳池 | Yangchi | | back | 314,444 | ✓ |
| TE5 外关 | Waiguan | | back | 308,418 | ✓ |
| TE6 支沟 | Zhigou | | back | 306,406 | ✓ |
| TE14 肩髎 | Jianliao | | back | 262,184 | – |
| TE17 翳风 | Yifeng | | back | 222,116 | ✓ |
| TE23 丝竹空 | Sizhukong | | front | 226,80 | – |

`specialRoles` 按教材录入（如合谷=原穴、内关=络穴/八脉交会穴、神门=原穴/输穴等），无则空数组。

- [ ] **Step 4: 运行测试通过后 Commit**

Run: `npm test` → PASS。
```bash
git add src/data
git commit -m "feat: 手六经常用穴位数据（约40穴）"
```

---

### Task 6: 穴位数据 B —— 足六经 + 任督（约 73 穴）

**Files:**
- Create: `src/data/acupoints/st.ts`, `sp.ts`, `bl.ts`, `ki.ts`, `gb.ts`, `lr.ts`, `rn.ts`, `du.ts`
- Modify: `src/data/acupoints/index.ts`（汇总全部 14 个文件）

**Interfaces:**
- Consumes: Task 5 的 `Acupoint` 录入模式与校验测试（自动覆盖新数据）
- Produces: 完整的 `acupoints` 数组（约 113 穴）

- [ ] **Step 1: 录入八条经的穴位**（结构、质量同 Task 5 示例；文案逐穴撰写）

收录清单与坐标：

| id | 名称 | pinyin | view | x,y | 常用 |
|---|---|---|---|---|---|
| ST2 四白 | Sibai | | front | 212,92 | ✓ |
| ST4 地仓 | Dicang | | front | 212,112 | – |
| ST6 颊车 | Jiache | | front | 224,116 | ✓ |
| ST7 下关 | Xiaguan | | front | 228,100 | ✓ |
| ST8 头维 | Touwei | | front | 230,66 | – |
| ST25 天枢 | Tianshu | | front | 222,372 | ✓ |
| ST34 梁丘 | Liangqiu | | front | 232,640 | ✓ |
| ST35 犊鼻 | Dubi | | front | 232,676 | – |
| ST36 足三里 | Zusanli | | front | 234,708 | ✓ |
| ST37 上巨虚 | Shangjuxu | | front | 234,738 | – |
| ST40 丰隆 | Fenglong | | front | 238,780 | ✓ |
| ST41 解溪 | Jiexi | | front | 222,884 | – |
| ST44 内庭 | Neiting | | front | 226,948 | ✓ |
| SP1 隐白 | Yinbai | | front | 246,950 | – |
| SP3 太白 | Taibai | | front | 242,930 | ✓ |
| SP4 公孙 | Gongsun | | front | 242,916 | ✓ |
| SP6 三阴交 | Sanyinjiao | | front | 210,820 | ✓ |
| SP9 阴陵泉 | Yinlingquan | | front | 212,690 | ✓ |
| SP10 血海 | Xuehai | | front | 216,640 | ✓ |
| SP15 大横 | Daheng | | front | 240,372 | – |
| BL1 睛明 | Jingming | | front | 192,88 | ✓ |
| BL2 攒竹 | Cuanzhu | | front | 192,78 | ✓ |
| BL10 天柱 | Tianzhu | | back | 212,150 | ✓ |
| BL13 肺俞 | Feishu | | back | 216,214 | ✓ |
| BL15 心俞 | Xinshu | | back | 216,238 | ✓ |
| BL18 肝俞 | Ganshu | | back | 216,274 | ✓ |
| BL20 脾俞 | Pishu | | back | 216,298 | ✓ |
| BL21 胃俞 | Weishu | | back | 216,310 | ✓ |
| BL23 肾俞 | Shenshu | | back | 216,346 | ✓ |
| BL25 大肠俞 | Dachangshu | | back | 216,382 | ✓ |
| BL40 委中 | Weizhong | | back | 228,672 | ✓ |
| BL57 承山 | Chengshan | | back | 226,780 | ✓ |
| BL60 昆仑 | Kunlun | | back | 232,890 | ✓ |
| BL62 申脉 | Shenmai | | back | 234,906 | – |
| BL67 至阴 | Zhiyin | | back | 240,962 | – |
| KI1 涌泉 | Yongquan | | front | 218,975 | ✓ |
| KI3 太溪 | Taixi | | front | 208,888 | ✓ |
| KI6 照海 | Zhaohai | | front | 210,904 | ✓ |
| KI7 复溜 | Fuliu | | front | 206,850 | ✓ |
| KI10 阴谷 | Yingu | | front | 214,676 | – |
| GB1 瞳子髎 | Tongziliao | | side | 168,84 | – |
| GB2 听会 | Tinghui | | side | 182,102 | – |
| GB8 率谷 | Shuaigu | | side | 196,64 | ✓ |
| GB20 风池 | Fengchi | | side | 216,120 | ✓ |
| GB21 肩井 | Jianjing | | side | 208,170 | ✓ |
| GB30 环跳 | Huantiao | | side | 218,470 | ✓ |
| GB31 风市 | Fengshi | | side | 212,600 | ✓ |
| GB34 阳陵泉 | Yanglingquan | | side | 206,690 | ✓ |
| GB39 悬钟 | Xuanzhong | | side | 204,850 | – |
| GB40 丘墟 | Qiuxu | | side | 198,900 | – |
| GB41 足临泣 | Zulinqi | | side | 176,930 | ✓ |
| LR1 大敦 | Dadun | | front | 234,958 | – |
| LR2 行间 | Xingjian | | front | 230,946 | ✓ |
| LR3 太冲 | Taichong | | front | 228,928 | ✓ |
| LR5 蠡沟 | Ligou | | front | 208,800 | – |
| LR8 曲泉 | Ququan | | front | 218,668 | – |
| LR13 章门 | Zhangmen | | front | 238,330 | – |
| LR14 期门 | Qimen | | front | 228,300 | ✓ |
| RN3 中极 | Zhongji | | front | 200,430 | ✓ |
| RN4 关元 | Guanyuan | | front | 200,412 | ✓ |
| RN6 气海 | Qihai | | front | 200,394 | ✓ |
| RN8 神阙 | Shenque | | front | 200,372 | ✓ |
| RN12 中脘 | Zhongwan | | front | 200,320 | ✓ |
| RN17 膻中 | Danzhong | | front | 200,232 | ✓ |
| RN22 天突 | Tiantu | | front | 200,160 | ✓ |
| RN24 承浆 | Chengjiang | | front | 200,122 | – |
| DU1 长强 | Changqiang | | back | 200,452 | – |
| DU3 腰阳关 | Yaoyangguan | | back | 200,368 | ✓ |
| DU4 命门 | Mingmen | | back | 200,346 | ✓ |
| DU14 大椎 | Dazhui | | back | 200,160 | ✓ |
| DU16 风府 | Fengfu | | back | 200,128 | – |
| DU20 百会 | Baihui | | front | 200,40 | ✓ |
| DU26 水沟 | Shuigou | | front | 200,116 | ✓ |
| DU29 印堂 | Yintang | | front | 200,84 | ✓ |

更新 `index.ts`:
```ts
import type { Acupoint } from '../../types';
import { lu } from './lu'; import { li } from './li'; import { st } from './st';
import { sp } from './sp'; import { ht } from './ht'; import { si } from './si';
import { bl } from './bl'; import { ki } from './ki'; import { pc } from './pc';
import { te } from './te'; import { gb } from './gb'; import { lr } from './lr';
import { rn } from './rn'; import { du } from './du';

export const acupoints: Acupoint[] = [
  ...lu, ...li, ...st, ...sp, ...ht, ...si, ...bl,
  ...ki, ...pc, ...te, ...gb, ...lr, ...rn, ...du,
];
```

- [ ] **Step 2: 运行测试**（Task 5 的校验自动覆盖全部新数据）

Run: `npm test` → PASS，且穴位总数应为 113 左右。可在测试中加一条：
```ts
  it('一期收录量达标', () => expect(acupoints.length).toBeGreaterThanOrEqual(100));
```

- [ ] **Step 3: Commit**

```bash
git add src/data
git commit -m "feat: 足六经与任督常用穴位数据（约73穴）"
```

---

### Task 7: BodyMap 组件与缩放平移

**Files:**
- Create: `src/map/viewBoxMath.ts`, `src/map/viewBoxMath.test.ts`, `src/map/BodyMap.tsx`

**Interfaces:**
- Produces:
  - `interface VB { x: number; y: number; w: number; h: number }`、`FULL_VB`
  - `zoomAt(vb: VB, px: number, py: number, factor: number): VB`、`pan(vb: VB, dx: number, dy: number): VB`
  - `<BodyMap view={ViewId} onSvgClick?={(x,y)=>void} svgRef?={Ref<SVGSVGElement>}>{children}</BodyMap>` —— 渲染轮廓 + 缩放平移交互，children 叠加经络/穴位层

- [ ] **Step 1: 写 viewBox 数学的失败测试**

`src/map/viewBoxMath.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { FULL_VB, zoomAt, pan } from './viewBoxMath';

describe('viewBox 缩放平移', () => {
  it('放大2倍宽高减半且缩放中心不动', () => {
    const vb = zoomAt(FULL_VB, 200, 500, 2);
    expect(vb.w).toBe(200); expect(vb.h).toBe(500);
    expect(vb.x).toBe(100); expect(vb.y).toBe(250);
  });
  it('缩小不会超出全图范围', () => {
    const vb = zoomAt({ x: 100, y: 250, w: 200, h: 500 }, 200, 500, 0.1);
    expect(vb).toEqual(FULL_VB);
  });
  it('平移会被夹紧在边界内', () => {
    const vb = pan({ x: 0, y: 0, w: 200, h: 500 }, 999, 999);
    expect(vb.x).toBe(0); expect(vb.y).toBe(0);
  });
  it('最大放大倍数受限（w 最小 40）', () => {
    const vb = zoomAt(FULL_VB, 200, 500, 1000);
    expect(vb.w).toBe(40);
  });
});
```

- [ ] **Step 2: 运行确认失败** → FAIL。

- [ ] **Step 3: 实现 viewBoxMath**

`src/map/viewBoxMath.ts`:
```ts
import { VIEWBOX } from '../types';

export interface VB { x: number; y: number; w: number; h: number }
export const FULL_VB: VB = { x: 0, y: 0, w: VIEWBOX.w, h: VIEWBOX.h };

function clampVB(vb: VB): VB {
  const w = Math.min(Math.max(vb.w, 40), VIEWBOX.w);
  const h = w * (VIEWBOX.h / VIEWBOX.w);
  const x = Math.min(Math.max(vb.x, 0), VIEWBOX.w - w);
  const y = Math.min(Math.max(vb.y, 0), VIEWBOX.h - h);
  return { x, y, w, h };
}

/** 以 (px,py)（SVG 用户坐标）为中心缩放 factor 倍。 */
export function zoomAt(vb: VB, px: number, py: number, factor: number): VB {
  const w = Math.min(Math.max(vb.w / factor, 40), VIEWBOX.w);
  const scale = w / vb.w;
  return clampVB({ x: px - (px - vb.x) * scale, y: py - (py - vb.y) * scale, w, h: vb.h * scale });
}

export function pan(vb: VB, dx: number, dy: number): VB {
  return clampVB({ ...vb, x: vb.x - dx, y: vb.y - dy });
}
```

- [ ] **Step 4: 测试通过后实现 BodyMap 组件**

`src/map/BodyMap.tsx`:
```tsx
import { useRef, useState, type ReactNode, type Ref } from 'react';
import type { ViewId } from '../types';
import { silhouettes } from './silhouette';
import { FULL_VB, zoomAt, pan, type VB } from './viewBoxMath';

interface Props {
  view: ViewId;
  children?: ReactNode;
  onSvgClick?: (x: number, y: number) => void;
  svgRef?: Ref<SVGSVGElement>;
}

/** 屏幕坐标 → SVG 用户坐标 */
export function toSvgPoint(svg: SVGSVGElement, clientX: number, clientY: number) {
  const pt = svg.createSVGPoint();
  pt.x = clientX; pt.y = clientY;
  const m = svg.getScreenCTM();
  return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
}

export default function BodyMap({ view, children, onSvgClick, svgRef }: Props) {
  const [vb, setVb] = useState<VB>(FULL_VB);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const localRef = useRef<SVGSVGElement | null>(null);
  const sil = silhouettes[view];

  return (
    <svg
      ref={el => { localRef.current = el; if (typeof svgRef === 'function') svgRef(el); }}
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      className="bodymap"
      onWheel={e => {
        const svg = localRef.current; if (!svg) return;
        const p = toSvgPoint(svg, e.clientX, e.clientY);
        setVb(v => zoomAt(v, p.x, p.y, e.deltaY < 0 ? 1.2 : 1 / 1.2));
      }}
      onPointerDown={e => {
        (e.target as Element).setPointerCapture?.(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, moved: false };
      }}
      onPointerMove={e => {
        const d = drag.current; const svg = localRef.current;
        if (!d || !svg) return;
        const scale = vb.w / svg.getBoundingClientRect().width;
        const dx = (e.clientX - d.x) * scale, dy = (e.clientY - d.y) * scale;
        if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 3) d.moved = true;
        setVb(v => pan(v, dx, dy));
        d.x = e.clientX; d.y = e.clientY;
      }}
      onPointerUp={e => {
        const svg = localRef.current;
        if (drag.current && !drag.current.moved && svg && onSvgClick) {
          const p = toSvgPoint(svg, e.clientX, e.clientY);
          onSvgClick(Math.round(p.x), Math.round(p.y));
        }
        drag.current = null;
      }}
      onDoubleClick={() => setVb(FULL_VB)}
    >
      <circle cx={sil.head.cx} cy={sil.head.cy} r={sil.head.r} fill="#EDE0CC" />
      {sil.strokes.map((s, i) => (
        <polyline key={i} points={s.pts.map(p => p.join(',')).join(' ')}
          fill="none" stroke="#EDE0CC" strokeWidth={s.w}
          strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {children}
    </svg>
  );
}
```

`src/styles.css` 追加：
```css
.bodymap { width: 100%; height: 100%; touch-action: none; cursor: grab; user-select: none; }
```

- [ ] **Step 5: 手动验收**

临时把 `App.tsx` 换成 `<div style={{height:'90vh'}}><BodyMap view="front" /></div>`，`npm run dev`，确认：人形轮廓正常、滚轮缩放以鼠标为中心、拖拽平移、双击复位。验收后恢复 App.tsx（或保留，Task 10 会重写）。

- [ ] **Step 6: Commit**

```bash
git add src/map src/styles.css src/App.tsx
git commit -m "feat: BodyMap 组件与缩放平移"
```

---

### Task 8: 经络与穴位渲染层

**Files:**
- Create: `src/map/MeridianLayer.tsx`, `src/map/AcupointLayer.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: `pointsToSmoothPath`、`meridians`、`acupoints`、`Meridian.color`
- Produces:
  - `<MeridianLayer view selectedId animateKey />` —— 渲染当前视图所有经络曲线；选中的高亮加粗并播放流动动画，未选中的淡化
  - `<AcupointLayer view selectedMeridianId selectedPointId onSelect(id) />` —— 渲染穴位圆点

- [ ] **Step 1: 实现 MeridianLayer**

`src/map/MeridianLayer.tsx`:
```tsx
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
```

`src/styles.css` 追加：
```css
.meridian-flow {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: flow 1.6s ease-out forwards;
}
@keyframes flow { to { stroke-dashoffset: 0; } }
```

- [ ] **Step 2: 实现 AcupointLayer**

`src/map/AcupointLayer.tsx`:
```tsx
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
```

- [ ] **Step 3: 手动验收**

临时在 App 里组合 `<BodyMap view="front"><MeridianLayer …/><AcupointLayer …/></BodyMap>` 加一个切换选中经络的临时按钮，`npm run dev` 确认：曲线颜色正确、选中高亮+流动动画、其余淡化、悬停穴位显示名称、点击穴位触发回调（console.log）。

- [ ] **Step 4: Commit**

```bash
git add src/map src/styles.css src/App.tsx
git commit -m "feat: 经络曲线与穴位圆点渲染层（含流动动画）"
```

---

### Task 9: 穴位详情面板

**Files:**
- Create: `src/components/AcupointDetail.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: `acupoints`、`meridians`
- Produces: `<AcupointDetail pointId={string} onClose={()=>void} />` —— 名称拼音、所属经络（含色点）、人话版定位（默认）、教科书版（`<details>` 折叠）、简易取穴、主治、特定穴角色、未核对标记

- [ ] **Step 1: 实现组件**

`src/components/AcupointDetail.tsx`:
```tsx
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
```

`src/styles.css` 追加：
```css
.detail { padding: 16px; background: #fff; border-left: 1px solid #e5ddd0; overflow-y: auto; position: relative; }
.detail h2 { margin-bottom: 4px; } .detail h2 small { color: #8a8073; font-weight: normal; font-size: 14px; }
.detail h3 { margin: 14px 0 6px; font-size: 15px; color: #6b5d4f; }
.detail-close { position: absolute; top: 8px; right: 12px; border: none; background: none; font-size: 22px; cursor: pointer; }
.detail-meridian { display: flex; align-items: center; gap: 6px; color: #555; font-size: 14px; }
.dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.roles { margin-left: 8px; font-size: 12px; color: #9a8c6f; }
.unverified { font-size: 12px; color: #b0813b; background: #faf3e3; padding: 6px 8px; border-radius: 6px; margin-top: 8px; }
.howto { background: #f2ede4; padding: 8px 10px; border-radius: 8px; margin-top: 6px; }
.detail details { margin-top: 8px; color: #666; } .detail ul { padding-left: 20px; }
```

- [ ] **Step 2: 手动验收** —— 临时挂载 `<AcupointDetail pointId="LU7" …/>` 检查各字段展示与折叠交互。

- [ ] **Step 3: Commit**

```bash
git add src/components src/styles.css
git commit -m "feat: 穴位详情面板"
```

---

### Task 10: 经络图页面组装

**Files:**
- Create: `src/pages/MapPage.tsx`, `src/components/MeridianList.tsx`
- Modify: `src/App.tsx`, `src/styles.css`

**Interfaces:**
- Consumes: `BodyMap`、`MeridianLayer`、`AcupointLayer`、`AcupointDetail`、`meridians`
- Produces: `<MapPage />` —— 左列经络列表 / 中间人体图（视图切换）/ 右侧详情；移动端上下堆叠、详情为底部面板

- [ ] **Step 1: 实现 MeridianList**

`src/components/MeridianList.tsx`:
```tsx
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
```

- [ ] **Step 2: 实现 MapPage**

`src/pages/MapPage.tsx`:
```tsx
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
```

- [ ] **Step 3: App 挂载 + 布局样式**

`src/App.tsx`:
```tsx
import MapPage from './pages/MapPage';

export default function App() {
  return <MapPage />;
}
```

`src/styles.css` 追加：
```css
.mappage { display: grid; grid-template-columns: 180px 1fr 300px; height: 100vh; }
.mappage:not(:has(.detail)) { grid-template-columns: 180px 1fr; }
.mlist { overflow-y: auto; border-right: 1px solid #e5ddd0; padding: 8px; }
.mitem { display: flex; align-items: center; gap: 8px; width: 100%; padding: 8px; border: none;
  background: none; cursor: pointer; border-radius: 8px; font-size: 14px; text-align: left; }
.mitem.active { background: #efe7d8; font-weight: 600; }
.mmeta { margin-left: auto; font-size: 12px; color: #9a8c73; }
.mapcenter { display: flex; flex-direction: column; min-width: 0; }
.viewtabs { display: flex; gap: 8px; padding: 10px; justify-content: center; }
.viewtabs button { padding: 6px 18px; border: 1px solid #d8ccb8; background: #fff; border-radius: 999px; cursor: pointer; }
.viewtabs button.active { background: #4a3f30; color: #fff; border-color: #4a3f30; }
.summary { text-align: center; font-size: 14px; color: #6b5d4f; padding: 0 12px 6px; }
@media (max-width: 760px) {
  .mappage, .mappage:not(:has(.detail)) { grid-template-columns: 1fr; grid-template-rows: auto 1fr auto; height: 100dvh; }
  .mlist { display: flex; overflow-x: auto; border-right: none; border-bottom: 1px solid #e5ddd0; }
  .mitem { flex: 0 0 auto; } .mmeta { display: none; }
  .detail { max-height: 45dvh; border-left: none; border-top: 1px solid #e5ddd0; }
}
```

- [ ] **Step 4: 手动验收**

`npm run dev`：点肺经 → 高亮蓝灰曲线 + 流动动画 + 顶部一句话走向 + 其余经络淡化；点选中经络再点一次取消；点膀胱经自动切背面视图；点穴位打开详情；手机宽度（DevTools 响应式）检查堆叠布局。

- [ ] **Step 5: Commit**

```bash
git add src
git commit -m "feat: 经络图页面组装（列表/视图切换/详情联动/响应式）"
```

---

### Task 11: 开发者标定模式

**Files:**
- Create: `src/map/CalibrateOverlay.tsx`
- Modify: `src/pages/MapPage.tsx`

**Interfaces:**
- Consumes: `BodyMap` 的 `onSvgClick`
- Produces: URL 含 `?calibrate` 时启用：点击图上任意点记录坐标序列，面板实时显示；三个按钮——「复制单点」（`{ view: 'front', x: 132, y: 415 }`）、「复制点序列」（`[[x,y],[x,y],…]` 可直接粘进 `svgPoints`）、「清空」

- [ ] **Step 1: 实现 CalibrateOverlay**

`src/map/CalibrateOverlay.tsx`:
```tsx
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
```

- [ ] **Step 2: 接入 MapPage**

`MapPage.tsx` 增加：
```tsx
const calibrating = new URLSearchParams(location.search).has('calibrate');
const [calPoints, setCalPoints] = useState<[number, number][]>([]);
```
- `BodyMap` 传 `onSvgClick={calibrating ? (x, y) => setCalPoints(p => [...p, [x, y]]) : undefined}`
- BodyMap children 里加已点点的可视化：
```tsx
{calibrating && calPoints.map(([x, y], i) => (
  <circle key={i} cx={x} cy={y} r={3} fill="red" />
))}
```
- 页面里条件渲染 `<CalibrateOverlay view={view} points={calPoints} onClear={() => setCalPoints([])} />`
- 切换视图时清空 `calPoints`

样式追加：
```css
.calibrate { position: fixed; bottom: 12px; left: 50%; transform: translateX(-50%);
  background: #333; color: #fff; padding: 10px 14px; border-radius: 10px; font-size: 13px; z-index: 10; }
.calibrate-btns { display: flex; gap: 8px; margin-top: 6px; }
```

- [ ] **Step 3: 手动验收**

打开 `http://localhost:5173/?calibrate`：点击图上位置出现红点并计数；「复制单点/点序列」的剪贴板内容格式正确；「清空」有效；不带参数时无任何标定 UI。

- [ ] **Step 4: 用标定模式校准明显偏位的经络路径与穴位坐标**（人工过一遍 14 条经，重点修四肢与头面部），更新 `meridians.ts` / 各穴位文件。

Run: `npm test` → PASS（范围校验仍通过）。

- [ ] **Step 5: Commit**

```bash
git add src
git commit -m "feat: 开发者标定模式与坐标校准"
```

---

### Task 12: 穴位库页面（搜索/筛选）

**Files:**
- Create: `src/search.ts`, `src/search.test.ts`, `src/pages/LibraryPage.tsx`

**Interfaces:**
- Produces:
  - `filterAcupoints(points: Acupoint[], query: string, meridianId?: string | null): Acupoint[]`
  - `<LibraryPage />` —— 搜索框（名称/拼音/编号）+ 经络下拉筛选 + 结果列表；点击列表项打开 `AcupointDetail`

- [ ] **Step 1: 写失败测试**

`src/search.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { filterAcupoints } from './search';
import type { Acupoint } from './types';

const mk = (id: string, name: string, pinyin: string, meridianId: string): Acupoint => ({
  id, name, pinyin, meridianId, locationText: 'xxxxxx', locationPlain: 'xxxxxx',
  howToFind: 'xxxxxx', indications: ['a', 'b'], isCommon: true, specialRoles: [],
  coords: [{ view: 'front', x: 1, y: 1 }], verified: false,
});
const data = [mk('LU7', '列缺', 'Lieque', 'LU'), mk('LI4', '合谷', 'Hegu', 'LI')];

describe('filterAcupoints', () => {
  it('空查询返回全部', () => expect(filterAcupoints(data, '')).toHaveLength(2));
  it('按中文名匹配', () => expect(filterAcupoints(data, '列缺')[0].id).toBe('LU7'));
  it('按拼音不区分大小写匹配', () => expect(filterAcupoints(data, 'hegu')[0].id).toBe('LI4'));
  it('按编号匹配', () => expect(filterAcupoints(data, 'lu7')[0].id).toBe('LU7'));
  it('按经络筛选', () => expect(filterAcupoints(data, '', 'LI')).toHaveLength(1));
  it('筛选与查询叠加', () => expect(filterAcupoints(data, '列缺', 'LI')).toHaveLength(0));
});
```

- [ ] **Step 2: 运行确认失败** → FAIL。

- [ ] **Step 3: 实现**

`src/search.ts`:
```ts
import type { Acupoint } from './types';

export function filterAcupoints(
  points: Acupoint[], query: string, meridianId?: string | null,
): Acupoint[] {
  const q = query.trim().toLowerCase();
  return points.filter(p =>
    (!meridianId || p.meridianId === meridianId) &&
    (q === '' || p.name.includes(query.trim()) ||
      p.pinyin.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)),
  );
}
```

- [ ] **Step 4: 测试通过后实现 LibraryPage**

`src/pages/LibraryPage.tsx`:
```tsx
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
```

样式追加：
```css
.library { display: grid; grid-template-columns: 1fr; height: 100%; }
.library:has(.detail) { grid-template-columns: 1fr 300px; }
.library-main { overflow-y: auto; padding: 16px; }
.library-bar { display: flex; gap: 8px; }
.library-bar input { flex: 1; padding: 8px 12px; border: 1px solid #d8ccb8; border-radius: 8px; }
.library-bar select { padding: 8px; border: 1px solid #d8ccb8; border-radius: 8px; background: #fff; }
.library-count { font-size: 12px; color: #9a8c73; margin: 8px 0; }
.library-list { list-style: none; padding: 0; }
.library-list li { padding: 10px 8px; border-bottom: 1px solid #eee4d4; cursor: pointer; display: flex; gap: 8px; align-items: baseline; }
.library-list li span { color: #8a8073; font-size: 13px; }
.library-list li em { margin-left: auto; font-style: normal; font-size: 12px; color: #6b5d4f; }
```

- [ ] **Step 5: 手动验收** —— 搜"合谷"、"hegu"、"LI4"、经络筛选、点击进详情。

- [ ] **Step 6: Commit**

```bash
git add src
git commit -m "feat: 穴位库页面（搜索与筛选）"
```

---

### Task 13: 应用外壳、免责声明与收尾

**Files:**
- Modify: `src/App.tsx`, `src/styles.css`
- Create: `README.md`

**Interfaces:**
- Consumes: `MapPage`、`LibraryPage`
- Produces: 顶部导航（经络图 / 穴位库 / 卡片·二期 / 课程·三期，后两个禁用）+ 免责声明；README 含运行方式与标定模式说明

- [ ] **Step 1: 实现 App 外壳**

`src/App.tsx`:
```tsx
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
```

样式追加（`.mappage` 高度从 `100vh` 改为 `100%`）：
```css
.app { display: flex; flex-direction: column; height: 100dvh; }
.topbar { display: flex; align-items: center; gap: 16px; padding: 8px 16px; border-bottom: 1px solid #e5ddd0; background: #fff; }
.brand { font-weight: 700; font-size: 17px; }
.topbar nav { display: flex; gap: 4px; }
.topbar nav button { padding: 6px 14px; border: none; background: none; border-radius: 8px; cursor: pointer; font-size: 14px; }
.topbar nav button.active { background: #efe7d8; font-weight: 600; }
.topbar nav button:disabled { color: #bbb; cursor: not-allowed; }
.disclaimer { margin-left: auto; font-size: 12px; color: #9a8c73; }
.page { flex: 1; min-height: 0; }
@media (max-width: 760px) { .disclaimer { display: none; } }
```

- [ ] **Step 2: 写 README.md**

内容：项目简介（一句话+四模块路线）、`npm install / npm run dev / npm test / npm run build`、标定模式用法（`?calibrate`，两种复制格式如何粘回数据文件）、数据来源与 `verified` 约定、免责声明。

- [ ] **Step 3: 终检**

Run: `npm test` → 全部 PASS。
Run: `npm run build` → 成功。
手动过一遍验收清单：14 条经络各选一次（视图自动切换正确）、任意 5 个穴位详情、移动端布局、标定模式开关。

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: 应用外壳、导航与免责声明；完成一期 MVP"
```

---

## 自查记录

- **Spec 覆盖**：数据层(T2/5/6)、三视图人体(T3)、经络路径+流动动画(T4/8)、缩放平移(T7)、高亮淡化(T8)、详情面板双版本定位(T9)、经络列表/视图切换/响应式(T10)、标定模式(T11)、穴位库搜索(T12)、免责声明+verified标记(T9/13)、数据完整性测试(T2/5/6)。均有对应任务。
- **与 spec 的两处偏差（已确认合理）**：① 经络路径由"path 字符串"改为"点数组+运行时平滑"，与标定模式输出格式一致，更易维护；② 标定模式的"拖拽微调路径点"简化为"点序列采集+复制粘回"，达成同一目的（低成本路径授权），拖拽编辑留待需要时再加。
- **类型一致性**：`svgPoints`/`coords`/`filterAcupoints`/`zoomAt`/`pan`/`pointsToSmoothPath` 签名在各任务间一致。

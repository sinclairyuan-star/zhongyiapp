import type { Acupoint } from '../../types';

export const pc: Acupoint[] = [
  {
    id: 'PC3', name: '曲泽', pinyin: 'Quze', meridianId: 'PC',
    locationText: '在肘横纹中，肱二头肌腱尺侧凹陷处。',
    locationPlain: '手肘内侧横纹上，靠小指一侧的大筋内缘凹陷处。',
    howToFind: '手臂微屈，肘横纹中间摸到一条粗筋（肱二头肌腱），筋的内侧（小指侧）凹陷处即是。',
    indications: ['心痛、心悸', '胃痛、呕吐', '肘臂疼痛'],
    isCommon: true, specialRoles: ['合穴'],
    coords: [{ view: 'front', x: 288, y: 332 }], verified: false,
  },
  {
    id: 'PC6', name: '内关', pinyin: 'Neiguan', meridianId: 'PC',
    locationText: '在前臂掌侧，腕横纹上2寸，掌长肌腱与桡侧腕屈肌腱之间。',
    locationPlain: '手腕内侧正中，腕横纹往手肘方向约三指宽处，两条筋之间。',
    howToFind: '手心向上，从腕横纹起并拢三指（食中无名指）横放，食指边缘所在处的两条筋之间，按压有酸胀感即是。',
    indications: ['恶心、呕吐、晕车', '心悸、胸闷', '失眠', '胃痛'],
    isCommon: true, specialRoles: ['络穴', '八脉交会穴(通阴维脉)'],
    coords: [{ view: 'front', x: 310, y: 418 }], verified: false,
  },
  {
    id: 'PC7', name: '大陵', pinyin: 'Daling', meridianId: 'PC',
    locationText: '在腕掌侧横纹中，掌长肌腱与桡侧腕屈肌腱之间。',
    locationPlain: '手腕内侧横纹正中央，两条筋之间的凹陷处。',
    howToFind: '手心向上，在腕横纹正中央按压，两条筋之间有酸胀感处即是。',
    indications: ['心悸、失眠', '手腕疼痛', '口臭、口疮'],
    isCommon: true, specialRoles: ['原穴', '输穴'],
    coords: [{ view: 'front', x: 312, y: 442 }], verified: false,
  },
  {
    id: 'PC8', name: '劳宫', pinyin: 'Laogong', meridianId: 'PC',
    locationText: '在手掌心，第2、3掌骨之间偏于第3掌骨，握拳屈指时中指尖处。',
    locationPlain: '手掌心中央，握拳时中指指尖点到的地方。',
    howToFind: '把手握成拳，中指自然弯曲，指尖点在掌心的位置即是。',
    indications: ['口疮、口臭', '心烦、失眠', '手心多汗'],
    isCommon: true, specialRoles: ['荥穴'],
    coords: [{ view: 'front', x: 318, y: 478 }], verified: false,
  },
  {
    id: 'PC9', name: '中冲', pinyin: 'Zhongchong', meridianId: 'PC',
    locationText: '在手中指末节尖端中央。',
    locationPlain: '中指指尖正中央。',
    howToFind: '看中指最顶端，正中央的位置即是，常用于点刺急救。',
    indications: ['中暑、昏迷急救', '小儿高热惊风', '心痛、心烦'],
    isCommon: false, specialRoles: ['井穴'],
    coords: [{ view: 'front', x: 322, y: 516 }], verified: false,
  },
];

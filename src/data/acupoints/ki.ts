import type { Acupoint } from '../../types';

export const ki: Acupoint[] = [
  {
    id: 'KI1', name: '涌泉', pinyin: 'Yongquan', meridianId: 'KI',
    locationText: '在足底，屈足卷趾时足心最凹陷中，约当足底第2、3趾蹼缘与足跟连线的前1/3与后2/3交点上。',
    locationPlain: '脚底最凹陷的地方，大约在脚掌前1/3处，蜷起脚趾时凹陷最明显。',
    howToFind: '蜷起脚趾，脚底会出现一个"人"字形凹陷，凹陷中心处即是。',
    indications: ['失眠、心烦', '头晕头痛', '疲劳、乏力'],
    isCommon: true, specialRoles: ['井穴'],
    coords: [{ view: 'front', x: 218, y: 975 }], verified: false,
  },
  {
    id: 'KI3', name: '太溪', pinyin: 'Taixi', meridianId: 'KI',
    locationText: '在踝区，内踝尖与跟腱之间的凹陷中。',
    locationPlain: '内脚踝后方，脚踝骨与跟腱之间的凹陷处。',
    howToFind: '从内踝最高点向后摸，与跟腱之间的凹陷处按压有酸胀感即是。',
    indications: ['腰膝酸软', '失眠', '耳鸣', '咽喉干痛'],
    isCommon: true, specialRoles: ['原穴', '输穴'],
    coords: [{ view: 'front', x: 208, y: 888 }], verified: false,
  },
  {
    id: 'KI6', name: '照海', pinyin: 'Zhaohai', meridianId: 'KI',
    locationText: '在踝区，内踝尖下1寸，内踝下缘边际凹陷中。',
    locationPlain: '内脚踝正下方约一指宽的凹陷处。',
    howToFind: '从内踝最高点垂直向下量约一指宽，骨缘下方凹陷处按压有酸胀感即是。',
    indications: ['失眠', '咽喉干痛', '月经不调'],
    isCommon: true, specialRoles: ['八脉交会穴(通阴跷脉)'],
    coords: [{ view: 'front', x: 210, y: 904 }], verified: false,
  },
  {
    id: 'KI7', name: '复溜', pinyin: 'Fuliu', meridianId: 'KI',
    locationText: '在小腿内侧，内踝尖上2寸，跟腱的前方。',
    locationPlain: '内脚踝往上约三指宽，跟腱前方处。',
    howToFind: '先找到太溪，再沿跟腱前缘向上量三指宽，按压有酸胀感处即是。',
    indications: ['水肿、小便异常', '盗汗或无汗', '腰脊疼痛'],
    isCommon: true, specialRoles: ['经穴'],
    coords: [{ view: 'front', x: 206, y: 850 }], verified: false,
  },
  {
    id: 'KI10', name: '阴谷', pinyin: 'Yingu', meridianId: 'KI',
    locationText: '在膝后区，腘横纹上，半腱肌肌腱外侧缘。',
    locationPlain: '膝盖后方内侧，腘窝横纹上两条筋之间的凹陷处。',
    howToFind: '屈膝，在腘窝内侧摸到两条筋腱，其间凹陷处即是。',
    indications: ['膝内侧疼痛', '小便不利', '月经不调'],
    isCommon: false, specialRoles: ['合穴'],
    coords: [{ view: 'front', x: 214, y: 676 }], verified: false,
  },
];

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

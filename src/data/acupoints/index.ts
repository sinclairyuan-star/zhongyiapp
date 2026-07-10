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

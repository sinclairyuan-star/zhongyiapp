import type { Acupoint } from '../../types';
import { lu } from './lu'; import { li } from './li'; import { ht } from './ht';
import { si } from './si'; import { pc } from './pc'; import { te } from './te';

export const acupoints: Acupoint[] = [...lu, ...li, ...ht, ...si, ...pc, ...te];

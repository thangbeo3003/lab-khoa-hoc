import {dung} from '../../kit/hat/bai/san.js';
import {bai} from './du_lieu_hat.js';
import {meta,steps,MIX} from './giao_an.js';
export {meta,steps,MIX};
export const createLesson=shell=>dung(shell,bai,steps,new URL('./facts.md',import.meta.url));

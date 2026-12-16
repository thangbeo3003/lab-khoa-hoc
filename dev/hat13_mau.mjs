import buoc from './hat13_thao_tac.cjs';
import {thaoTac} from '../src/kit/hat/bai/thuc_hanh.js';
export function lam(m,s){
 for(const k of buoc[m.thucHanh]||[]){
   if(typeof k==='number')s.t=k;
   else thaoTac(m.thucHanh,s,k);
 }
}

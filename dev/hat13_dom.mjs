export const noop=()=>{};
const ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)}),measureText:()=>({width:10}),
 createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop})},{get:(a,k)=>a[k]||noop});
export function element(tag){
 return {nodeType:1,tag,children:[],classList:{remove:noop,toggle:noop,add:noop,contains:()=>false},style:{setProperty:noop},dataset:{},
  clientWidth:542,clientHeight:320,closest(){return this},getContext:()=>ctx,
  setAttribute(k,v){this[k]=k==='hidden'?true:v},getAttribute(k){return this[k]},removeAttribute(k){delete this[k]},
  addEventListener(k,f){this['on'+k]=f},prepend(...es){this.children.unshift(...es)},
  append(...es){this.children.push(...es);this.lastChild=es.at(-1)},
  replaceChildren(...es){this.children=[];this.append(...es)},
  set innerHTML(v){this.html=v;this.replaceChildren(element(v.startsWith('<svg')?'svg':'i'),element('span'))},
  get firstElementChild(){return this.children[0]},
  querySelector(q){const match=el=>q[0]==='.'?el.className===q.slice(1):el.tag===q;
   for(const c of this.children){if(match(c))return c;const r=c.querySelector?.(q);if(r)return r}return null}
 };
}

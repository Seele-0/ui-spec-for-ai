import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const tokens=readFileSync(new URL('../core/tokens.md',import.meta.url),'utf8');
const colors=[...tokens.matchAll(/:root\s*\{([^}]+)\}/g)].map(m=>Object.fromEntries([...m[1].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map(x=>[x[1],x[2]])));
assert.equal(colors.length,2,'需要明暗两套令牌');
function luminance(hex){
  assert(hex, '缺少颜色令牌');
  const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b;
}
let count=0;
for(const theme of ['light','dark']){
  const palette=theme==='light'?colors[0]:{...colors[0],...colors[1]};
  function pair(fg,bg,min=4.5){
    const [a,b]=[luminance(palette[fg]),luminance(palette[bg])].sort((x,y)=>y-x);
    const contrast=(a+.05)/(b+.05);count++;
    assert(contrast>=min,`${theme}: ${fg} / ${bg} ${contrast.toFixed(3)} < ${min}`);
    return contrast.toFixed(2);
  }
  for(const bg of ['bg-page','bg-surface-1','bg-surface-2']){
    for(const fg of ['text-title','text-body','text-tertiary','brand-text','danger']) pair(fg,bg);
    pair('border-strong',bg,3);
  }
  console.log(theme,'主按钮 默认 / 悬停 / 按下：',[500,600,700].map(n=>pair('on-brand',`brand-${n}`)).join(' / '));
}
console.log(`${count} 组令牌对比度通过（静态）`);

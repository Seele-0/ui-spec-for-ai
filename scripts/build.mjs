import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const read = path => readFileSync(path,'utf8').trim();
function output(path,content) {
  const value = content.trim()+'\n';
  if (process.argv.includes('--check')) {
    if (readFileSync(path,'utf8')!==value) throw Error(`${path} 未同步，请运行 npm run build`);
  } else {
    mkdirSync(dirname(path),{recursive:true});
    writeFileSync(path,value);
  }
}
const core = name => read(`core/${name}.md`);
const names = ['tokens','layout','components','motion','accessibility','copy','anti-patterns','acceptance','prompts'];
const sections = names.map(core);
const expected = {T:30,L:22,CP:65,MO:35,A:10,TX:8,AP:21,CHK:41};
const defs = new Map();
for (const line of sections.slice(0,8).join('\n').split('\n')) {
  const id = line.match(/^\| (AP-\d+) \||^- \[ \] (CHK-\d+) |^.*（((?:T|L|CP|MO|A|TX)-\d+)）$|^\|.* (MO-\d+) \|$|^\/\* (MO-28)：|^### .+（(L-22)）$/)?.slice(1).find(Boolean);
  if (!id) continue;
  assert(!defs.has(id),`重复编号：${id}`);
  defs.set(id,line);
}
const ids=Object.entries(expected).flatMap(([k,n])=>Array.from({length:n},(_,i)=>`${k}-${String(i+1).padStart(2,'0')}`));
const missing=ids.filter(id=>!defs.has(id));
assert(!missing.length,`缺少定义：${missing.join(', ')}`);
assert.equal(ids.length,defs.size,'编号范围与声明不一致');
const samples=JSON.parse(read('integrations/dawnui/components.json'));
const {commit}=JSON.parse(read('integrations/dawnui/lock.json'));
assert.equal(new Set(samples.map(x=>x.id)).size,samples.length);
const table=['| 任务 | DawnUI 源码 | 规范 | 应保留的行为 | 验收动作 |','|---|---|---|---|---|',...samples.map(x=>{
  for (const id of x.rules.split(' / ')) assert(defs.has(id),`未知条款：${id}`);
  return `| ${x.task} | [${x.id} ${x.name}](https://github.com/csuyincs-creator/dawnui/blob/${commit}/lib/set-07/${x.file}) | ${x.rules} | ${x.behavior} | ${x.test} |`;
})].join('\n');
const dawn=core('dawnui').replace('<!-- mappings -->',table);
const presets='### 场景预设（按任务选一项或组合）\n\n'+['dashboard','mobile','editorial','landing-page'].map(n=>read(`presets/${n}.md`)).join('\n\n');
const start=core('overview')+'\n\n'+presets;
const note='<!-- 自动生成 · 请编辑 core/、presets/ 或 integrations/dawnui/ 后运行 npm run build -->\n';
sections[3]+='\n\n'+dawn;
const full=[start,...sections].join('\n\n---\n\n');
const lite=[start.replace('知识库','知识库 · 精简版'),'## 实现时先核对这些条款',...['T-05','T-08','L-21','CP-01','CP-04','CP-07','CP-16','CP-21','CP-26','CP-29','CP-39','MO-01','MO-11','MO-23','MO-26','MO-33','A-01','A-03','A-06'].map(id=>{
  let line=defs.get(id); if(line.startsWith('|')) line=`- ${id}：`+line.split('|').slice(1,-2).map(x=>x.trim()).join(' · ');return line;
}),'- 减弱动态效果时直接呈现终态，保留状态文字与键盘操作。（MO-28）',dawn,core('acceptance')].join('\n\n');
output('spec.md',note+full);
output('spec-lite.md',note+lite);
for (const name of ['ui-review','ui-generate']) output(`skills/${name}/references/spec.md`,note+full);
const uiPath='examples/index.html';
const pageSamples=samples.map(x=>({...x,link:`https://github.com/csuyincs-creator/dawnui/blob/${commit}/lib/set-07/${x.file}`}));
const page=read(uiPath);
const marker=/\/\* data \*\/.*?\/\* end data \*\//s;
assert(marker.test(page),'缺少示例映射位置');
output(uiPath,page.replace(marker,()=>`/* data */ ${JSON.stringify(pageSamples,null,2).replaceAll('<','\\u003c')} /* end data */`));
const stats=`${defs.size-expected.CHK} 条编号规则 · ${expected.CHK} 项验收 · ${samples.length} 个 DawnUI 交互示例`;
if (read('README.md').includes('<!-- stats -->')) output('README.md',read('README.md').replace(/<!-- stats -->.*?<!-- end -->/,`<!-- stats -->${stats}<!-- end -->`));
console.log(stats);

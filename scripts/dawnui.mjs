import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..', import.meta.url));
const read=p=>readFileSync(join(root,p),'utf8');
const {commit,files}=JSON.parse(read('integrations/dawnui/lock.json'));
const cases=JSON.parse(read('integrations/dawnui/components.json'));
if(!process.argv[2]) throw Error(`请指定本地 DawnUI 目录（版本 ${commit}）`);
const src=resolve(process.argv[2]);
const data={};
for(const [path,hash] of Object.entries(files)) {
  const text=readFileSync(join(src,path),'utf8').replaceAll('\r\n','\n');
  if(createHash('sha256').update(text).digest('hex')!==hash) throw Error(`${path} 与 ${commit} 不一致，已停止导入`);
  data[path]=text;
}
const license=data['LICENSE.md'];
const core=data['lib/core.js'].split('// ---------- zoom viewer ----------')[0];
const kit=data['lib/set-07/kit.js'].replace(/demo\(fn\)\s*\{\s*c\.demoFn\s*=\s*fn;\s*\}/,'demo() {}');
if(core===data['lib/core.js']||kit===data['lib/set-07/kit.js']) throw Error('上游接口已变化，请重新检查预览与自动演示逻辑');
function preview(item){
  const js=[`const localStorage={getItem:k=>k==='uim-lang'?'zh':null,setItem(){}};`,core,kit,data['lib/set-07/'+item.file],`
  UIM.active=UIM.building='07';
  const component=UIM.sets.find(x=>x.id==='07').items.find(x=>x.en===${JSON.stringify(item.name)});
  component.build(document.querySelector('#stage'));
  UIM.building=null;
  const stage=document.querySelector('#stage');
  function fit(){
    if(!innerWidth || !innerHeight) return;
    stage.style.transform='scale('+Math.min(innerWidth/168,innerHeight/144,2.4)+')';
  }
  new ResizeObserver(fit).observe(document.documentElement);
  window.addEventListener('resize',fit);fit();`].join('\n;\n');
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>${item.name}</title><style>
  ${data['lib/base.css']}\n${data['lib/set-07/kit.css']}
  body{background:#121212;margin:0;display:grid;place-items:center;height:100vh;overflow:hidden;font-family:var(--font)}
  #stage{width:160px;height:136px;display:grid;place-items:center}
  @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
  </style><body><div id="stage" class="z-inner"></div><script>(()=>{\n${js.replaceAll('</script','<\\/script')}\n})();</script></body></html>`;
}
const encoded=JSON.stringify(cases.map(preview)).replaceAll('<','\\u003c');
const html=read('examples/index.html').replace('/* upstream */ null',()=>encoded).replace('<!-- attribution -->',()=>`<details><summary>DawnUI · 上游许可与署名</summary><pre>${license.replaceAll('&','&amp;').replaceAll('<','&lt;')}</pre></details>`);
if(!html.includes(encoded)||!html.includes('Required Notice:')) throw Error('预览模板未正确嵌入组件或许可');
mkdirSync(join(root,'.local'),{recursive:true});
writeFileSync(join(root,'.local/dawnui.html'),html);
console.log(`已生成 .local/dawnui.html · ${cases.length} 个组件 · ${commit.slice(0,8)}`);

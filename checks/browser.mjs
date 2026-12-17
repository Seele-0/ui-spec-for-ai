import assert from 'node:assert/strict';
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {chromium} from 'playwright';

const require=createRequire(import.meta.url);
const browser=await chromium.launch(process.env.UI_BROWSER ? {channel:process.env.UI_BROWSER} : {});
const report={browser:browser.version(),layouts:[],interactions:[],upstream:[],incomplete:[]};
const errors=[];
mkdirSync('.local',{recursive:true});
const page=await browser.newPage({locale:'zh-CN'});
page.setDefaultTimeout(3500);
page.on('pageerror',error=>errors.push(error.message));
const scenario=i=>page.locator('nav button').nth(i).click();
const read=id=>page.locator('#'+id).innerText();
const attr=(id,name)=>page.locator('#'+id).getAttribute(name);
const open=file=>page.goto(pathToFileURL(resolve(file)).href);
const frames=()=>page.frameLocator('iframe');
const checked=()=>attr('switch','aria-checked');
async function scan(scenarioName,theme) {
  const result=await page.evaluate(async()=>{
    const {violations,incomplete}=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
    return {violations:violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]),incomplete:incomplete.map(v=>v.id)};
  });
  if(result.incomplete.length) report.incomplete.push({scenarioName,theme,rules:result.incomplete});
  assert.deepEqual(result.violations,[],scenarioName+' '+theme+' · axe-core');
}
async function testBehavior(mode){
  await page.emulateMedia({reducedMotion:mode});
  await open('examples/index.html');
  await page.click('#fail');await page.locator('#switch').press('Space');
  assert.equal(await checked(),'true');
  await page.waitForSelector('#retry:visible');
  assert.equal(await checked(),'false');assert.match(await read('saved'),/保存失败/);
  await page.locator('#retry').press('Enter');await page.getByText('已开启，已保存',{exact:true}).waitFor();
  assert.equal(await checked(),'true');
  await page.locator('#switch').press('Space');await page.locator('#switch').press('Space');
  assert.match(await read('saved'),/已取消变更/);assert.equal(await checked(),'true');
  report.interactions.push([mode,'失败回滚、键盘重试、连续反向']);
  await scenario(1);
  for(const [k,order,first] of [['Enter','ascending','85.00'],['Space','descending','490.00']]){
    await page.locator('#sort').press(k);assert.equal(await attr('sortcol','aria-sort'),order);
    assert.equal(await page.locator('tbody tr:first-child td:last-child').innerText(),first);
    assert.equal(await page.locator('#sort:focus').count(),1);
    if(mode==='reduce') assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  }
  report.interactions.push([mode,'表头焦点、真实行序与方向']);
  await scenario(2);
  await page.locator('#plus').hover();await page.mouse.down();
  await page.waitForFunction(()=>document.querySelector('#value').textContent==='12');await page.mouse.up();
  assert.equal(await attr('plus','aria-disabled'),'true');
  await page.locator('#minus').press('Enter');assert.equal(await read('value'),'11');
  await page.locator('#plus').press('Space');assert.equal(await read('value'),'12');
  if(mode==='reduce') assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  await page.locator('#minus').hover();await page.mouse.down();
  await page.waitForFunction(()=>Number(document.querySelector('#value').textContent)<12);
  await page.evaluate(()=>document.activeElement.blur());
  const stopped=await read('value');await page.waitForTimeout(260);await page.mouse.up();
  assert.equal(await read('value'),stopped,'失焦后停止步进');
  report.interactions.push([mode,'长按上限、反向、键盘、失焦停止']);
}
try {
  await open('examples/index.html');
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  const names=['switch','sort','stepper'];
  for(const colorScheme of ['light','dark']){
    await page.emulateMedia({colorScheme});
    for(const width of [320,375,768,1440]){
      await page.setViewportSize({width,height:900});
      for(const [i,name] of names.entries()){
        await scenario(i);
        const widthUsed=await page.evaluate(()=>document.documentElement.scrollWidth);
        assert(widthUsed<=width,name+' 溢出 '+(widthUsed-width)+'px');
        report.layouts.push([name,colorScheme,width,widthUsed]);
        if(process.env.UI_SCREENSHOTS&&width===1440&&colorScheme==='light'){
          await page.screenshot({path:'examples/'+name+'.png',fullPage:true});
        }
        if(width===375||width===1440)await scan(name,colorScheme);
      }
    }
  }
  console.log(report.layouts.length+' 次页面宽度检查，12 次 axe 扫描（基础版与规范版）');
  for(const mode of ['no-preference','reduce'])await testBehavior(mode);
  console.log('规范版：',report.interactions);
  if(existsSync('.local/dawnui.html')){
    await page.emulateMedia({colorScheme:'light',reducedMotion:'no-preference'});
    await open('.local/dawnui.html');
    for(const width of [375,1440]){
      await page.setViewportSize({width,height:850});
      for(const [i,name] of names.entries()){
        await scenario(i);
        const frame=frames();await frame.locator('.g7').waitFor();
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        if(i===0){
          const sw=frame.locator('[role=switch]').first();
          assert.equal(await sw.getAttribute('aria-checked'),'true');await sw.click();
          await frame.locator('.ro:first-child [aria-checked=false]').waitFor();
        } else if(i===1){
          await frame.locator('.hc').first().click();await frame.locator('.hc[aria-sort=ascending]').waitFor();
        } else {
          const before=await frame.locator('.g7').getAttribute('aria-label');await frame.locator('.plus').click();
          await frame.locator('.g7[aria-label$="13"]').waitFor();
          assert.notEqual(await frame.locator('.g7').getAttribute('aria-label'),before);
        }
        report.upstream.push([name,width]);
      }
    }
    console.log('DawnUI 原组件操作：',report.upstream);
  }else console.log('未生成 .local/dawnui.html，本次跳过上游组件测试。');
  assert.deepEqual(errors,[]);
  writeFileSync('.local/report.json',JSON.stringify(report,null,2)+'\n');
  console.log('完成。axe 待人工判断：',Array.from(new Set(report.incomplete.flatMap(x=>x.rules))));
} finally {await browser.close()}

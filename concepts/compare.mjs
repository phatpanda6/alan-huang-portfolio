import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
const browser = await chromium.launch();
for(const key of process.argv.slice(2)) {
  const url = "http://localhost:3000/" + (key === "instrument" ? "" : key + ".html");
  const scores = {};
  for(const [size,width,height] of [['desktop',1440,900],['mobile',390,844]]) {
    const name = key+'-'+size;
    const page = await browser.newPage({viewport:{width,height}, reducedMotion:'reduce'});
    await page.goto(url, {waitUntil:"networkidle"});
    await page.screenshot({path:'evidence/'+name+'.png'});
    const img=await page.screenshot({type:'jpeg',quality:76});
    console.log('::group::Reviewer view '+name);
    console.log('CAPTURED:'+name+':'+img.toString('base64')+':END');
    console.log('::endgroup::');
    await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'});
    scores[size]=await page.evaluate(async()=>({
      heading:document.querySelector("h1").innerText, overflow:document.documentElement.scrollWidth-innerWidth,
      demo:Math.round(document.querySelector('a[href*="contractlens-iota"]').getBoundingClientRect().bottom),
      issues:(await window.axe.run()).violations.map(v=>[v.id,v.nodes[0].target[0]]),
      bytes:performance.getEntriesByType("resource").concat(performance.getEntriesByType("navigation")).reduce((n,r)=>n+r.encodedBodySize,0)
    }));
    await page.close();
  }
  console.log('VIEW',key,JSON.stringify(scores));
  await writeFile('evidence/'+key+'.json',JSON.stringify(scores));
  execFileSync('npx',['--yes','lighthouse@13',url,'--quiet','--chrome-flags=--headless --no-sandbox','--output=html','--output=json','--output-path=./evidence/'+key],{stdio:'inherit'});
  const {audits:a,categories:c}=JSON.parse((await import('node:fs')).readFileSync('evidence/'+key+'.report.json'));
  console.log('SCORE',key,JSON.stringify({performance:c.performance.score,accessibility:c.accessibility.score,seo:c.seo.score,best:c['best-practices'].score,lcp:a['largest-contentful-paint'].numericValue,cls:a['cumulative-layout-shift'].numericValue,total:a['total-byte-weight'].numericValue}));
}
await browser.close();

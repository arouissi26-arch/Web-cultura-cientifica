// var.cjs html out id t "js1;;js2;;..." : una sola pàgina, diverses variants
const { chromium } = require('playwright');
(async()=>{const [,,html,out,id,t,vs,size='960x540',gamma='alta']=process.argv;const [w,h]=size.split('x').map(Number);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,500))});
await p.goto('file://'+html+'?debug&nofs&nosafe&noshake&gamma='+gamma);await p.waitForFunction(()=>{const x=document.getElementById('pre-start');return x&&!x.disabled},null,{timeout:90000});await p.keyboard.press('Enter');
for(let k=0;k<60;k++){if(await p.evaluate(()=>!!window.__ULTIMA?.scenes))break;await p.waitForTimeout(400);await p.keyboard.press('x');}
await p.evaluate(()=>window.__ULTIMA.engine.lockQuality(true));
await p.addStyleTag({content:'#stage,#wipes,#photos,#kindtag,.hud-layer,#cursor,#chirp,#safe-toast,#flash,#sweep,#curtain{visibility:hidden!important}'});
await p.evaluate(([id,t])=>{const U=window.__ULTIMA,d=U.director;U.engine.quiet=+t;d.goTo(d.beats.findIndex(x=>x.id===id),'jump')},[id,t]);
await p.waitForFunction(id=>{const d=window.__ULTIMA.director;return Math.abs(d.tl.time()-d.beats.find(x=>x.id===id).time)<.01},id,{timeout:60000});await p.waitForTimeout(1500);
let i=0;for(const v of vs.split(';;')){await p.evaluate(v);const f=await p.evaluate(()=>window.__ULTIMA.engine.frames);await p.waitForFunction(f=>window.__ULTIMA.engine.frames>f+3,f,{timeout:60000});await p.screenshot({path:`${out}-${i++}.jpg`,type:'jpeg',quality:90});}
await b.close();})();

// usage: node cdp.js name WxH scrollY[,scrollY...] [url] [mobile]
const {spawn}=require('child_process');const fs=require('fs');
const [name,size,ys,url='http://localhost:8765/index.html',mob]=process.argv.slice(2);
const [W,H]=size.split('x').map(Number);
const ch=spawn('google-chrome',['--headless=new','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist','--remote-debugging-port=9333','--hide-scrollbars','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 let tabs;for(let i=0;i<40;i++){try{tabs=await (await fetch('http://localhost:9333/json')).json();if(tabs.find(t=>t.type==='page'))break}catch(e){}await sleep(250)}
 const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pend={};ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d.result);delete pend[d.id]}};
 const send=(method,params={})=>new Promise(r=>{pend[++id]=r;ws.send(JSON.stringify({id,method,params}))});
 await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:!!mob});
 await send('Page.enable');await send('Page.navigate',{url});await sleep(5000);
 const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result.value;
 console.log('html class:',await ev('document.documentElement.className+" err="+document.documentElement.getAttribute("data-err")'),'docH',await ev('document.documentElement.scrollHeight'));
 let k=0;for(const y of ys.split(',')){
  await ev(y[0]=='#'?`document.querySelector('${y}').scrollIntoView()`:`window.scrollTo(0,${y})`);await sleep(2500);
  const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`/downloads/nk-${name}${k++}.png`,Buffer.from(r.data,'base64'));
 }
 ch.kill();process.exit(0);
})();

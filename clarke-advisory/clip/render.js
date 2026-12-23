// node render.js sheet|video <output folder>   Needs Playwright and ffmpeg.
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const [,,mode='video',dir=__dirname]=process.argv,FPS=30,END=14,JOBS=4;
(async()=>{
  const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'clip-'));
  const times=mode==='sheet'?[0,1.5,3,3.6,4.5,5.1,6.5,7.8,8,9.5,10.9,11.3,11.8,12,13.5]:[...Array(FPS*END).keys()].map(i=>i/FPS);
  const b=await chromium.launch();
  await Promise.all([...Array(JOBS).keys()].map(async j=>{
    const p=await b.newPage();p.on('pageerror',e=>{throw e});
    await p.goto('file://'+path.join(__dirname,'clip.html')+'#render');
    const fonts=await p.evaluate(async()=>(await ready).map(f=>f.length));
    if(fonts.includes(0))throw Error('Fonts did not load');
    for(let i=j;i<times.length;i+=JOBS){
      const d=await p.evaluate(t=>{seek(t);return c.toDataURL('image/jpeg',.96)},times[i]);
      fs.writeFileSync(path.join(tmp,String(i).padStart(4,'0')+'.jpg'),Buffer.from(d.split(',')[1],'base64'));
    }
  }));
  await b.close();
  const src=['-y','-loglevel','error','-framerate',String(FPS),'-i',path.join(tmp,'%04d.jpg')];
  if(mode==='sheet')execFileSync('ffmpeg',[...src,'-vf','scale=360:-1,tile=5x3:padding=8','-frames:v','1',path.join(dir,'sheet.jpg')]);
  else execFileSync('ffmpeg',[...src,'-c:v','libx264','-crf','17','-preset','medium','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',path.join(dir,'clarke-advisory-clip.mp4')]);
  fs.rmSync(tmp,{recursive:true});
})().catch(e=>{console.error(e);process.exit(1)});

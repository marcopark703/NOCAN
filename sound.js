(() => {
 const $=id=>document.getElementById(id);
 const screens={home:$('homeScreen'),preset:$('presetScreen')};
 const presets={
  vehicle:[
   {id:'brown',name:'Deep Brown',sub:'LOW ENGINE / DEEP TONE',tip:'Locally generated brown noise'},
   {id:'pink',name:'Soft Pink',sub:'BALANCED / SOFT',tip:'Locally generated pink noise'},
   {id:'road',name:'Road Mask',sub:'ROAD / TIRE',tip:'Filtered low and mid-frequency noise'},
   {id:'wind',name:'Wind Filter',sub:'WIND / AIR',tip:'Filtered airy noise texture'}
  ],
  mood:[
   {id:'fire',name:'Beach Bonfire',sub:'WAVES / FIRE',tip:'Sound texture prototype — field recording not yet installed'},
   {id:'water',name:'Waterfall',sub:'WATER / AMBIENCE',tip:'Water-like noise texture prototype'},
   {id:'cruise',name:'Cruise Altitude',sub:'CABIN / AIR',tip:'Steady cabin-like ambience prototype'},
   {id:'rain',name:'Forest Rain',sub:'RAIN / FOREST',tip:'Rain-like filtered noise prototype'}
  ]
 };
 let category='vehicle',selected='brown',playing=false,auto=false,ctx=null,master=null,nodes=[],buffers={};
 const volume=$('volume');
 function status(s){const el=$('engineState');if(el)el.textContent=s;}
 function noiseBuffer(kind){
  if(buffers[kind])return buffers[kind];
  const sr=44100,len=sr*5,buf=ctx.createBuffer(1,len,sr),d=buf.getChannelData(0);
  let last=0,b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,sum=0;
  for(let i=0;i<len;i++){
   const w=Math.random()*2-1;
   if(kind==='brown'){last=(last+.025*w)/1.025;d[i]=last}
   else{b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}
   sum+=d[i]*d[i]
  }
  const scale=(kind==='brown'?.20:.16)/(Math.sqrt(sum/len)||1);
  for(let i=0;i<len;i++)d[i]=Math.max(-.85,Math.min(.85,d[i]*scale));
  // Crossfade the final 80 ms into the beginning of the buffer to soften the loop seam.
  const fadeLen=Math.floor(sr*.08),fadeStart=len-fadeLen;
  for(let i=0;i<fadeLen;i++){
   const t=i/(fadeLen-1);
   const tailGain=Math.cos(t*Math.PI/2);
   const headGain=Math.sin(t*Math.PI/2);
   d[fadeStart+i]=d[fadeStart+i]*tailGain+d[i]*headGain;
  }
  return buffers[kind]=buf
 }
 function stop(){
  nodes.forEach(n=>{try{if(n.stop)n.stop()}catch(e){}try{n.disconnect()}catch(e){}});
  nodes=[];if(master){try{master.disconnect()}catch(e){}master=null}
  playing=false;update()
 }
 function addNoise(kind,level,type,freq,q=.7){
  const src=ctx.createBufferSource();src.buffer=noiseBuffer(kind);src.loop=true;let n=src;nodes.push(src);
  if(type){const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;n.connect(f);n=f;nodes.push(f)}
  const g=ctx.createGain();g.gain.value=level;n.connect(g);g.connect(master);nodes.push(g);src.start()
 }
 async function play(){
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC){status('AUDIO UNSUPPORTED');return}
  try{
   if(!ctx)ctx=new AC({latencyHint:'interactive'});
   if(ctx.state!=='running')await ctx.resume();
   if(ctx.state!=='running'){status('AUDIO BLOCKED · TAP AGAIN');return}
   stop();master=ctx.createGain();master.gain.value=(+volume.value/100)*.8;master.connect(ctx.destination);
   switch(selected){
    case'brown':addNoise('brown',.9,'lowpass',450);break;
    case'pink':addNoise('pink',.85,null,0);break;
    case'road':addNoise('brown',.72,'lowpass',520);addNoise('pink',.28,'bandpass',700,.55);break;
    case'wind':addNoise('pink',.66,'highpass',420);addNoise('pink',.18,'lowpass',1900);break;
    case'fire':addNoise('brown',.34,'lowpass',300);addNoise('pink',.3,'bandpass',1300,.35);addNoise('pink',.12,'highpass',3000);break;
    case'water':addNoise('pink',.55,'bandpass',1150,.25);addNoise('brown',.3,'lowpass',420);break;
    case'cruise':addNoise('brown',.72,'lowpass',650);addNoise('pink',.16,'lowpass',1400);break;
    case'rain':addNoise('pink',.48,'highpass',700);addNoise('pink',.25,'lowpass',2600);addNoise('brown',.12,'lowpass',330);break
   }
   playing=true;update();status('PLAYING · '+ctx.state.toUpperCase())
  }catch(e){stop();status('AUDIO ERROR · '+(e.name||'CHECK BROWSER'));console.error(e)}
 }
 function update(){
  const p=[...presets.vehicle,...presets.mood].find(x=>x.id===selected);
  $('playerName').textContent=p.name;$('playerCategory').textContent=category==='vehicle'?'VEHICLE MASKING':'SOUND ATMOSPHERE';
  $('playButton').classList.toggle('playing',playing);$('playButton').querySelector('.play-icon').textContent=playing?'Ⅱ':'▶';
  $('presetTip').textContent=p.tip;
  updateMediaSession(p);
 }
 function updateMediaSession(p){
  if(!('mediaSession' in navigator))return;
  try{
   if('MediaMetadata' in window){
    navigator.mediaSession.metadata=new MediaMetadata({
     title:p.name,artist:'NOCAN',album:category==='vehicle'?'Vehicle Masking':'Sound Atmosphere'
    });
   }
   navigator.mediaSession.playbackState=playing?'playing':'paused';
  }catch(e){console.warn('Media Session metadata:',e)}
 }
 function setupMediaSession(){
  if(!('mediaSession' in navigator))return;
  try{
   navigator.mediaSession.setActionHandler('play',()=>play());
   navigator.mediaSession.setActionHandler('pause',()=>{if(playing)stop()});
   navigator.mediaSession.setActionHandler('stop',()=>{if(playing)stop()});
  }catch(e){console.warn('Media Session controls unavailable:',e)}
 }
 function openCategory(k){
  category=k;screens.home.classList.remove('active');screens.preset.classList.add('active');
  const v=k==='vehicle';$('presetEyebrow').textContent=v?'01 / VEHICLE MASKING':'02 / SOUND ATMOSPHERE';$('presetTitle').textContent=v?'차량 소음 완화':'감성 사운드';$('presetDescription').textContent='';$('autoCard').style.display=v?'flex':'none';render();update()
 }
 function render(){
  $('presetGrid').innerHTML='';
  presets[category].forEach((p,i)=>{
   const b=document.createElement('button');b.className='preset-card'+(p.id===selected?' selected':'');b.type='button';
   b.innerHTML='<span class="number">0'+(i+1)+'</span><span class="check">✓</span><span class="preset-visual visual-'+p.id+'"></span><span class="preset-meta"><b>'+p.name+'</b><small>'+p.sub+'</small></span>';
   b.addEventListener('click',async()=>{const restart=playing;if(playing)stop();selected=p.id;update();render();if(restart)await play()});$('presetGrid').appendChild(b)
  })
 }
 document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openCategory(b.dataset.open)));
 $('backHome').addEventListener('click',()=>{screens.preset.classList.remove('active');screens.home.classList.add('active')});
 $('autoToggle').addEventListener('click',()=>{auto=!auto;$('autoToggle').classList.toggle('on',auto);$('autoToggle').setAttribute('aria-pressed',String(auto));status(auto?'AUTO NOT CONNECTED':(playing?'PLAYING':'STANDBY'))});
 $('playButton').addEventListener('click',()=>playing?stop():play());
 volume.addEventListener('input',e=>{const v=+e.target.value;$('volumeValue').textContent=v+'%';if(master&&ctx)master.gain.setTargetAtTime(v/100*.8,ctx.currentTime,.06)});
 setupMediaSession();
 update();status('STANDBY')
})();
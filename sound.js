(() => {
 const $=id=>document.getElementById(id);
 const screens={home:$('homeScreen'),preset:$('presetScreen')};
 const presets={
  vehicle:[
   {id:'brown',name:'Deep Brown',sub:'LOW ENGINE / DEEP TONE',tip:'Deep Brown noise · locally generated'},
   {id:'pink',name:'Soft Pink',sub:'BALANCED / SOFT',tip:'Soft Pink noise · locally generated'},
   {id:'road',name:'Road Mask',sub:'ROAD / TIRE',tip:'Low and mid-frequency masking texture · prototype'},
   {id:'wind',name:'Wind Filter',sub:'WIND / AIR',tip:'Filtered airy noise texture · prototype'}
  ],
  mood:[
   {id:'fire',name:'Beach Bonfire',sub:'WAVES / FIRE',tip:'Atmospheric blend prototype · field recordings will be added after listening tests.'},
   {id:'water',name:'Waterfall',sub:'WATER / AMBIENCE',tip:'Broad water-like noise texture · prototype'},
   {id:'cruise',name:'Cruise Altitude',sub:'CABIN / AIR',tip:'Steady low cabin-like ambience · prototype'},
   {id:'rain',name:'Forest Rain',sub:'RAIN / FOREST',tip:'Soft rain-like filtered noise texture · prototype'}
  ]
 };
 let category='vehicle',selected='brown',playing=false,auto=false;
 let ctx=null,master=null,activeNodes=[],buffers={};
 const volume=$('volume');
 function makeNoiseBuffer(kind){
  if(buffers[kind]) return buffers[kind];
  const sr=44100,len=sr*12,buf=ctx.createBuffer(1,len,sr),d=buf.getChannelData(0);
  let last=0,b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
  for(let i=0;i<len;i++){
   const white=Math.random()*2-1;
   if(kind==='brown'){
    last=(last+0.018*white)/1.018;
    d[i]=last*3.5;
   }else{
    b0=.99886*b0+white*.0555179;
    b1=.99332*b1+white*.0750759;
    b2=.96900*b2+white*.1538520;
    b3=.86650*b3+white*.3104856;
    b4=.55000*b4+white*.5329522;
    b5=-.7616*b5-white*.0168980;
    d[i]=(b0+b1+b2+b3+b4+b5+b6+white*.5362)*.11;
    b6=white*.115926;
   }
  }
  let peak=0;for(let i=0;i<len;i++)peak=Math.max(peak,Math.abs(d[i]));
  const target=kind==='brown'?.72:.58;for(let i=0;i<len;i++)d[i]=d[i]/(peak||1)*target;
  buffers[kind]=buf;return buf;
 }
 function stopSound(){
  activeNodes.forEach(n=>{try{n.stop?.()}catch(e){} try{n.disconnect()}catch(e){}});
  activeNodes=[];playing=false;updatePlayer();
 }
 function addNoise(kind,volumeValue,filterType,frequency,q=0.7){
  const src=ctx.createBufferSource();src.buffer=makeNoiseBuffer(kind);src.loop=true;
  let node=src;
  if(filterType){const f=ctx.createBiquadFilter();f.type=filterType;f.frequency.value=frequency;f.Q.value=q;node.connect(f);node=f;activeNodes.push(f);}
  const g=ctx.createGain();g.gain.value=volumeValue;node.connect(g);g.connect(master);
  src.start();activeNodes.push(src,g);
 }
 function startSound(){
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC){$('engineState').textContent='AUDIO NOT SUPPORTED';return;}
  if(!ctx)ctx=new AC();
  ctx.resume().then(()=>{
   stopSound();
   master=ctx.createGain();master.gain.value=(Number(volume.value)/100)*0.42;master.connect(ctx.destination);
   switch(selected){
    case 'brown': addNoise('brown',.75,'lowpass',850);break;
    case 'pink': addNoise('pink',.68,null,0);break;
    case 'road': addNoise('brown',.58,'lowpass',430);addNoise('pink',.18,'bandpass',520,0.5);break;
    case 'wind': addNoise('pink',.46,'highpass',520);addNoise('pink',.14,'lowpass',1800);break;
    case 'fire': addNoise('brown',.24,'lowpass',260);addNoise('pink',.22,'bandpass',1450,.35);addNoise('pink',.07,'highpass',3200);break;
    case 'water': addNoise('pink',.42,'bandpass',1250,.25);addNoise('brown',.22,'lowpass',380);break;
    case 'cruise': addNoise('brown',.56,'lowpass',560);addNoise('pink',.10,'lowpass',1250);break;
    case 'rain': addNoise('pink',.34,'highpass',850);addNoise('pink',.17,'lowpass',2400);addNoise('brown',.10,'lowpass',300);break;
   }
   playing=true;updatePlayer();
  }).catch(()=>{$('engineState').textContent='TAP TO ENABLE AUDIO';});
 }
 function updatePlayer(){
  const all=[...presets.vehicle,...presets.mood],p=all.find(x=>x.id===selected);
  $('playerName').textContent=p.name;$('playerCategory').textContent=category==='vehicle'?'VEHICLE MASKING':'SOUND ATMOSPHERE';
  $('playButton').classList.toggle('playing',playing);$('playButton').querySelector('.play-icon').textContent=playing?'Ⅱ':'▶';
  $('engineState').textContent=playing?'PLAYING':'STANDBY';
  $('presetTip').textContent=p.tip;
 }
 function openCategory(key){
  category=key;screens.home.classList.remove('active');screens.preset.classList.add('active');
  const vehicle=key==='vehicle';
  $('presetEyebrow').textContent=vehicle?'01 / VEHICLE MASKING':'02 / SOUND ATMOSPHERE';
  $('presetTitle').textContent=vehicle?'차량 소음 완화':'감성 사운드';
  $('presetDescription').textContent='';
  $('autoCard').style.display=vehicle?'flex':'none';
  renderPresets();
 }
 function renderPresets(){
  $('presetGrid').innerHTML='';
  presets[category].forEach((p,i)=>{
   const b=document.createElement('button');b.className='preset-card'+(p.id===selected?' selected':'');b.type='button';
   b.innerHTML='<span class="number">0'+(i+1)+'</span><span class="check">✓</span><span class="preset-visual visual-'+p.id+'"></span><span class="preset-meta"><b>'+p.name+'</b><small>'+p.sub+'</small></span>';
   b.addEventListener('click',()=>{const wasPlaying=playing;if(playing)stopSound();selected=p.id;updatePlayer();renderPresets();if(wasPlaying)startSound();});$('presetGrid').appendChild(b);
  });
 }
 document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openCategory(b.dataset.open)));
 $('backHome').addEventListener('click',()=>{screens.preset.classList.remove('active');screens.home.classList.add('active');});
 $('autoToggle').addEventListener('click',()=>{auto=!auto;$('autoToggle').classList.toggle('on',auto);$('autoToggle').setAttribute('aria-pressed',String(auto));$('engineState').textContent=auto?'AUTO READY':(playing?'PLAYING':'STANDBY');});
 $('playButton').addEventListener('click',()=>{if(playing)stopSound();else startSound();});
 volume.addEventListener('input',e=>{const v=Number(e.target.value);$('volumeValue').textContent=v+'%';if(master&&ctx)master.gain.setTargetAtTime(v/100*.42,ctx.currentTime,.08);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stopSound();});
 updatePlayer();
})();
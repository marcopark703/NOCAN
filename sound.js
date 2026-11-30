(() => {
 const $=id=>document.getElementById(id);
 const screens={home:$('homeScreen'),preset:$('presetScreen')};
 const presets={
  vehicle:[
   {id:'brown',name:'Deep Brown',sub:'LOW ENGINE / DEEP TONE',tag:'LOW / ENGINE',tip:'낮은 엔진음이 거슬릴 때 낮은 음량부터 비교해 보세요.'},
   {id:'pink',name:'Soft Pink',sub:'BALANCED / SOFT',tag:'BALANCED / NOISE',tip:'특정 대역보다 전체적인 배경음을 원할 때 선택하세요.'},
   {id:'road',name:'Road Mask',sub:'ROAD / TIRE',tag:'ROAD / TIRE',tip:'노면 소음에 대한 마스킹 효과는 도로와 타이어에 따라 달라집니다.'},
   {id:'wind',name:'Wind Filter',sub:'WIND / AIR',tag:'WIND / AIR',tip:'풍절음 대응용으로 설계할 후보 프리셋입니다.'}
  ],
  mood:[
   {id:'fire',name:'Beach Bonfire',sub:'WAVES / FIRE',tag:'WAVES / FIRE',tip:'파도와 장작 소리를 조합한 따뜻한 밤의 분위기입니다.'},
   {id:'water',name:'Waterfall',sub:'WATER / AMBIENCE',tag:'WATER / DEEP',tip:'넓게 퍼지는 물소리와 낮은 배경음을 조합하는 콘셉트입니다.'},
   {id:'cruise',name:'Cruise Altitude',sub:'CABIN / AIR',tag:'CABIN / AIR',tip:'항속 중인 비행기 객실처럼 일정하고 차분한 분위기입니다.'},
   {id:'rain',name:'Forest Rain',sub:'RAIN / FOREST',tag:'RAIN / FOREST',tip:'빗소리와 잎사귀에 떨어지는 작은 물방울을 조합합니다.'}
  ]
 };
 let category='vehicle',selected='brown',playing=false,auto=false;
 function openCategory(key){
  category=key; screens.home.classList.remove('active');screens.preset.classList.add('active');
  const vehicle=key==='vehicle';
  $('presetEyebrow').textContent=vehicle?'01 / VEHICLE MASKING':'02 / SOUND ATMOSPHERE';
  $('presetTitle').textContent=vehicle?'차량 소음 완화':'감성 사운드';
  $('presetDescription').textContent=vehicle?'주행 환경에 어울리는 사운드를 선택하세요.':'원하는 분위기를 골라 차 안에 채워보세요.';
  $('autoCard').style.display=vehicle?'flex':'none';
  $('presetTip').textContent=presets[key][0].tip;
  renderPresets();
 }
 function renderPresets(){
  $('presetGrid').innerHTML='';
  presets[category].forEach((p,i)=>{
   const b=document.createElement('button');b.className='preset-card'+(p.id===selected?' selected':'');b.type='button';
   b.innerHTML='<span class="number">0'+(i+1)+'</span><span class="check">✓</span><span class="preset-visual visual-'+p.id+'"></span><span class="preset-meta"><b>'+p.name+'</b><small>'+p.sub+'</small></span>';
   b.addEventListener('click',()=>{selected=p.id;playing=false;updatePlayer();renderPresets();$('presetTip').textContent=p.tip;});$('presetGrid').appendChild(b);
  });
 }
 function updatePlayer(){
  const all=[...presets.vehicle,...presets.mood],p=all.find(x=>x.id===selected);
  $('playerName').textContent=p.name;$('playerCategory').textContent=category==='vehicle'?'VEHICLE MASKING':'SOUND ATMOSPHERE';
  $('playButton').classList.toggle('playing',playing);$('playButton').querySelector('.play-icon').textContent=playing?'Ⅱ':'▶';
  $('engineState').textContent=playing?'UI PREVIEW':'STANDBY';
 }
 document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openCategory(b.dataset.open)));
 $('backHome').addEventListener('click',()=>{screens.preset.classList.remove('active');screens.home.classList.add('active');});
 $('autoToggle').addEventListener('click',()=>{auto=!auto;$('autoToggle').classList.toggle('on',auto);$('autoToggle').setAttribute('aria-pressed',String(auto));});
 $('playButton').addEventListener('click',()=>{playing=!playing;updatePlayer();});
 $('volume').addEventListener('input',e=>$('volumeValue').textContent=e.target.value+'%');
 updatePlayer();
})();
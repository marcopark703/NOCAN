(() => {
  const $ = (id) => document.getElementById(id);
  const audio = { stream: null, context: null, analyser: null, source: null, frame: null };
  let recording = false, startedAt = 0, timer = null, samples = [], levelTotal = 0, sampleCount = 0;
  const canvas = $('waveform'), ctx = canvas.getContext('2d');

  function setStatus(id, text, live=false) {
    const el = $(id); el.textContent = '';
    const dot = document.createElement('i'); el.append(dot, document.createTextNode(' ' + text));
    el.classList.toggle('live', live);
  }
  function drawIdle() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle = '#26384d'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0,55); ctx.lineTo(canvas.width,55); ctx.stroke();
  }
  drawIdle();

  async function startMic() {
    if (!navigator.mediaDevices?.getUserMedia) {
      alert('이 브라우저에서 마이크 입력을 사용할 수 없습니다. HTTPS 주소로 접속해 주세요.');
      return;
    }
    try {
      audio.stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audio.context = new AudioContextClass();
      await audio.context.resume();
      audio.analyser = audio.context.createAnalyser();
      audio.analyser.fftSize = 1024;
      audio.source = audio.context.createMediaStreamSource(audio.stream);
      audio.source.connect(audio.analyser);
      $('micStart').disabled = true; $('micStop').disabled = false; $('recordStart').disabled = false;
      setStatus('micStatus','입력 중',true);
      renderAudio();
    } catch (err) {
      console.error(err);
      alert('마이크를 시작하지 못했습니다. 브라우저 권한과 HTTPS 연결을 확인해 주세요.');
    }
  }
  function renderAudio() {
    if (!audio.analyser) return;
    const data = new Uint8Array(audio.analyser.fftSize);
    audio.analyser.getByteTimeDomainData(data);
    let sum = 0;
    for (const v of data) { const x=(v-128)/128; sum += x*x; }
    const rms = Math.sqrt(sum/data.length);
    const level = Math.min(100, Math.round(rms*250));
    $('levelText').textContent = level + '%';
    $('levelBar').style.width = level + '%';
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle = '#58d6c5'; ctx.lineWidth = 2; ctx.beginPath();
    data.forEach((v,i) => { const x=i/(data.length-1)*canvas.width; const y=55+(v-128)*0.62; i===0?ctx.moveTo(x,y):ctx.lineTo(x,y); });
    ctx.stroke();
    if (recording) addSample(level, rms);
    audio.frame = requestAnimationFrame(renderAudio);
  }
  function stopMic() {
    if (audio.frame) cancelAnimationFrame(audio.frame);
    audio.stream?.getTracks().forEach(t=>t.stop());
    audio.context?.close();
    audio.stream=null; audio.context=null; audio.analyser=null; audio.source=null; audio.frame=null;
    $('micStart').disabled=false; $('micStop').disabled=true; $('recordStart').disabled=true;
    setStatus('micStatus','대기 중');
    $('levelText').textContent='0%'; $('levelBar').style.width='0%'; drawIdle();
    if (recording) stopRecording();
  }
  function addSample(level, rms) {
    const now = new Date();
    const row = {
      timestamp: now.toISOString(),
      elapsed_seconds: ((Date.now()-startedAt)/1000).toFixed(2),
      mic_level_percent: level,
      mic_rms: rms.toFixed(5),
      rpm: Number($('rpmInput').value)||0,
      speed_kmh: Number($('speedInput').value)||0,
      engine_load_percent: Number($('loadInput').value)||0
    };
    samples.push(row); sampleCount++; levelTotal += level;
    $('sampleCount').textContent=sampleCount;
    $('avgLevel').textContent=Math.round(levelTotal/sampleCount)+'%';
  }
  function startRecording() {
    if (!audio.analyser || recording) return;
    recording=true; startedAt=Date.now(); samples=[]; sampleCount=0; levelTotal=0;
    $('sampleCount').textContent='0'; $('avgLevel').textContent='0%'; $('duration').textContent='00:00';
    $('recordStart').disabled=true; $('recordStop').disabled=false; $('downloadCsv').disabled=true;
    setStatus('recordStatus','기록 중',true);
    timer=setInterval(()=>{const sec=Math.floor((Date.now()-startedAt)/1000);$('duration').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');},500);
  }
  function stopRecording() {
    if (!recording) return;
    recording=false; clearInterval(timer); timer=null;
    $('recordStart').disabled=!audio.analyser; $('recordStop').disabled=true; $('downloadCsv').disabled=samples.length===0;
    setStatus('recordStatus','기록 완료');
  }
  function downloadCsv() {
    if (!samples.length) return;
    const columns=Object.keys(samples[0]);
    const csv=[columns.join(','),...samples.map(row=>columns.map(k=>String(row[k]).replaceAll('"','""')).join(','))].join('\n');
    const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url; a.download='NOCAN-learning-'+new Date().toISOString().replaceAll(':','-').slice(0,19)+'.csv';
    a.click(); URL.revokeObjectURL(url);
  }
  $('micStart').addEventListener('click',startMic);
  $('micStop').addEventListener('click',stopMic);
  $('recordStart').addEventListener('click',startRecording);
  $('recordStop').addEventListener('click',stopRecording);
  $('downloadCsv').addEventListener('click',downloadCsv);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden && recording) stopRecording(); });
})();

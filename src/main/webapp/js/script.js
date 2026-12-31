(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const prank = $('prankScreen'), countdownScreen = $('countdownScreen'), celebration = $('celebrationScreen');
  const runner = $('runner'), button = $('catchButton'), tease = $('teaseMessage'), counter = $('attemptCounter'), hint = $('hint');
  const messages = [
    "Oops! The kitty snatched the button away. 😼",
    "The cat is too quick. Try catching it again! 🐾",
    "Nope! Those little paws are fast. ⚡",
    "So close! The kitty is enjoying this. 😂",
    "Alright, the cat gives up. Your surprise is ready! 🎁"
  ];
  let attempts=0,unlocked=false,busy=false,soundOn=false,audioCtx=null,animationId=0,particles=[],lastEscape=0;
  const show=screen=>{[prank,countdownScreen,celebration].forEach(s=>s.classList.remove('active'));screen.classList.add('active');};
  function placeRunner(x,y,instant=false){
    if(instant)runner.style.transition='none';
    runner.style.transform='translate3d('+x+'px,'+y+'px,0)';
    if(instant){runner.offsetHeight;runner.style.transition='';}
  }
  function moveRunner(pointerX,pointerY){
    const margin=12,unitW=runner.offsetWidth,unitH=runner.offsetHeight;
    const maxX=Math.max(margin,innerWidth-unitW-margin),maxY=Math.max(78,innerHeight-unitH-margin);
    const current=runner.getBoundingClientRect();
    let x=margin,y=78,found=false;
    for(let i=0;i<24;i++){
      x=margin+Math.random()*Math.max(0,maxX-margin);
      y=78+Math.random()*Math.max(0,maxY-78);
      const cx=x+unitW/2,cy=y+unitH/2;
      if(Math.hypot(cx-pointerX,cy-pointerY)>Math.min(innerWidth,innerHeight)*.32 &&
         Math.hypot(x-current.left,y-current.top)>90){found=true;break;}
    }
    if(!found){x=current.left<innerWidth/2?maxX:margin;y=current.top<innerHeight/2?maxY:78;}
    placeRunner(Math.min(maxX,Math.max(margin,x)),Math.min(maxY,Math.max(78,y)));
  }
  function escapeAttempt(e){
    if(busy||unlocked)return;
    const now=Date.now();if(now-lastEscape<650)return;lastEscape=now;
    attempts=Math.min(attempts+1,5);
    counter.textContent=attempts+' / 5 escapes';
    tease.textContent=messages[attempts-1];
    hint.textContent=attempts===5?'Surprise unlocked! The kitty has handed over the button. Click it now! ✨':'Escape '+attempts+' of 5 — move your pointer over the cat or button to make it run!';
    if(attempts===5){
      unlocked=true;button.textContent='Reveal my surprise ✨';button.classList.add('ready');
      placeRunner(Math.max(12,(innerWidth-runner.offsetWidth)/2),Math.max(90,(innerHeight-runner.offsetHeight)/2));
    }else moveRunner(e.clientX,e.clientY);
  }
  function chooseSoftFemaleVoice(){
    if(!('speechSynthesis' in window))return null;
    const voices=window.speechSynthesis.getVoices();
    const english=voices.filter(v=>/^en([_-]|$)/i.test(v.lang));
    const preferred=english.find(v=>/samantha|zira|jenny|aria|susan|eva|female|google.*(us|uk).*english/i.test(v.name));
    return preferred||english.find(v=>/natural|neural/i.test(v.name))||english[0]||voices[0]||null;
  }
  function speakSoft(text,rate=.88,pitch=1.12){
    if(!soundOn||!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return;
    const utterance=new SpeechSynthesisUtterance(text);
    const voice=chooseSoftFemaleVoice();
    if(voice)utterance.voice=voice;
    utterance.lang=voice?.lang||'en-US';
    utterance.rate=rate;utterance.pitch=pitch;utterance.volume=.78;
    window.speechSynthesis.speak(utterance);
  }
  function startSurprise(){
    if(busy)return;busy=true;show(countdownScreen);let n=3;
    const sayNumber=()=>{if(soundOn)speakSoft(['','One','Two','Three'][n],.82,1.14);};
    $('countdown').textContent=n;sayNumber();
    const timer=setInterval(()=>{
      n--;
      if(n>0){$('countdown').textContent=n;sayNumber();}
      else{
        clearInterval(timer);
        show(celebration);launchCelebration();playTune();
      }
    },1000);
  }
  // Detect the pointer against the visible cat and button rectangles.
  // This remains reliable while the runner is animating to a new position.
  const cat = runner.querySelector('.cat-art');
  function pointerIsOverTarget(e){
    const x=e.clientX,y=e.clientY;
    return [cat,button].some(el=>{
      const r=el.getBoundingClientRect();
      return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
    });
  }
  document.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&!unlocked&&!busy&&pointerIsOverTarget(e))escapeAttempt(e);
  });
  document.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'&&!unlocked&&!busy&&pointerIsOverTarget(e)){
      e.preventDefault();
      escapeAttempt(e);
    }
  },{passive:false});
  button.addEventListener('click',()=>{if(unlocked)startSurprise();});
  addEventListener('resize',()=>{if(!unlocked){const r=runner.getBoundingClientRect(),margin=12;placeRunner(Math.min(Math.max(margin,r.left),Math.max(margin,innerWidth-runner.offsetWidth-margin)),Math.min(Math.max(78,r.top),Math.max(78,innerHeight-runner.offsetHeight-margin)),true);}});
  function getAudio(){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return null;if(!audioCtx)audioCtx=new Ctx();if(audioCtx.state==='suspended')audioCtx.resume();return audioCtx;}
  function tone(freq,start,duration,type='sine',gain=.06){if(!soundOn)return;const ctx=getAudio();if(!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,start);g.gain.setValueAtTime(gain,start);g.gain.exponentialRampToValueAtTime(.001,start+duration);o.connect(g);g.connect(ctx.destination);o.start(start);o.stop(start+duration);}
  function playFirework(start, duration=.75) {
    if(!soundOn)return;
    const ctx=getAudio();if(!ctx)return;
    // A short filtered-noise burst gives a soft launch followed by a crisp cracker-like crackle.
    const length=Math.floor(ctx.sampleRate*duration);
    const buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<length;i++){
      const envelope=Math.pow(1-i/length,1.8);
      data[i]=(Math.random()*2-1)*envelope;
    }
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    source.buffer=buffer;filter.type='highpass';filter.frequency.setValueAtTime(900,start);
    filter.frequency.exponentialRampToValueAtTime(2600,start+duration*.45);
    gain.gain.setValueAtTime(.001,start);gain.gain.linearRampToValueAtTime(.20,start+.035);
    gain.gain.exponentialRampToValueAtTime(.001,start+duration);
    source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);
    source.start(start);source.stop(start+duration);
    // Tiny bright pops layered over the burst.
    for(let i=0;i<7;i++){
      const t=start+.12+i*.065;
      tone(1100+Math.random()*1500,t,.035,'square',.018);
    }
  }
  function playTune(){
    if(!soundOn)return;
    const ctx=getAudio();if(ctx){
      const notes=[659,784,988,784,880,1046,1318,1175,1046,988,784,1046,1318];
      const start=ctx.currentTime+.08;
      notes.forEach((f,i)=>tone(f,start+i*.19,.24,'sine',.045));
      [0,.85,1.7,2.45].forEach((offset,i)=>playFirework(start+offset,.85+i*.08));
    }
    // Soft, feminine-sounding English voice where the browser provides one.
    if('speechSynthesis' in window){
      window.speechSynthesis.cancel();
      window.setTimeout(()=>speakSoft('Happy New Year!',.84,1.18),450);
    }
  }
  $('soundToggle').addEventListener('click',()=>{soundOn=!soundOn;$('soundToggle').textContent=soundOn?'🔊':'🔇';$('soundToggle').setAttribute('aria-label',soundOn?'Mute sound':'Enable sound');if(soundOn){getAudio();tone(660,audioCtx.currentTime,.15);}});
  const canvas=$('celebrationCanvas'),ctx=canvas.getContext('2d');
  function resize(){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);}
  addEventListener('resize',resize);resize();
  function launchCelebration(){
    cancelAnimationFrame(animationId);particles=[];
    const colors=['#ffd98a','#ff8fbd','#c7a4ff','#8df0c3','#ffffff'];
    for(let i=0;i<220;i++)particles.push({x:Math.random()*innerWidth,y:-Math.random()*innerHeight,vx:(Math.random()-.5)*4,vy:2+Math.random()*5,size:3+Math.random()*5,rot:Math.random()*6,spin:(Math.random()-.5)*.2,color:colors[i%colors.length],life:180+Math.random()*100});
    let frame=0;
    function draw(){ctx.clearRect(0,0,innerWidth,innerHeight);particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.018;p.rot+=p.spin;p.life--;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.color;ctx.globalAlpha=Math.min(1,p.life/45);ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*1.7);ctx.restore();});particles=particles.filter(p=>p.life>0&&p.y<innerHeight+30);if(frame++<400&&particles.length)animationId=requestAnimationFrame(draw);else ctx.clearRect(0,0,innerWidth,innerHeight);}
    draw();
  }
  $('restartButton').addEventListener('click',()=>{cancelAnimationFrame(animationId);ctx.clearRect(0,0,innerWidth,innerHeight);particles=[];attempts=0;unlocked=false;busy=false;lastEscape=0;counter.textContent='0 / 5 escapes';tease.textContent='Go on. Click the button. We promise it\'s easy. 😉';hint.textContent='Psst... this little cat is guarding your surprise.';button.textContent='Click for your surprise';button.classList.remove('ready');placeRunner(Math.max(12,(innerWidth-runner.offsetWidth)/2),Math.max(90,(innerHeight-runner.offsetHeight)/2),true);show(prank);});
  $('shareButton').addEventListener('click',async()=>{const data={title:'Your 2027 Surprise ✨',text:'I found a little New Year surprise for you. Give it a try!',url:location.href};try{if(navigator.share)await navigator.share(data);else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(data.text+' '+data.url);$('shareButton').textContent='Link copied ✓';}else window.prompt('Copy this link:',location.href);}catch(err){if(err.name!=='AbortError')window.prompt('Copy this link:',location.href);}});
  placeRunner(Math.max(12,(innerWidth-runner.offsetWidth)/2),Math.max(90,(innerHeight-runner.offsetHeight)/2),true);
})();
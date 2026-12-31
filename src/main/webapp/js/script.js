(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const prank = $('prankScreen'), countdownScreen = $('countdownScreen'), celebration = $('celebrationScreen');
  const runner = $('runner'), button = $('catchButton'), tease = $('teaseMessage'), counter = $('attemptCounter'), hint = $('hint');
  const messages = [
    "Nope! The cat has excellent reflexes. 😼",
    "That was close. The cat says: try harder! 🐾",
    "This kitty has had too much coffee. ⚡",
    "Almost! The paws are protecting this button. 😂",
    "Okay, you win. The cat will let you through! 🎁"
  ];
  let attempts = 0, unlocked = false, busy = false, soundOn = false, audioCtx = null, animationId = 0, particles = [];
  const show = screen => { [prank,countdownScreen,celebration].forEach(s=>s.classList.remove('active')); screen.classList.add('active'); };
  const bounds = () => {
    const margin = 14, maxX = Math.max(margin, innerWidth - runner.offsetWidth - margin);
    const maxY = Math.max(82, innerHeight - runner.offsetHeight - margin);
    return {margin,maxX,maxY};
  };
  function placeRunner(x,y,instant=false) {
    if(instant) runner.style.transition='none';
    runner.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    if(instant) { runner.offsetHeight; runner.style.transition=''; }
  }
  function moveRunner() {
    const {margin,maxX,maxY}=bounds();
    const current = runner.getBoundingClientRect();
    let x=margin+Math.random()*(maxX-margin), y=82+Math.random()*(maxY-82);
    if(Math.hypot(x-current.left,y-current.top)<Math.min(innerWidth,innerHeight)*.28) {
      x = x < innerWidth/2 ? maxX : margin;
      y = y < innerHeight/2 ? maxY : 88;
    }
    placeRunner(x,y);
  }
  function escapeAttempt() {
    if(busy||unlocked)return;
    attempts=Math.min(attempts+1,5);
    counter.textContent=attempts+' / 5 escapes';
    tease.textContent=messages[attempts-1];
    hint.textContent=attempts===5?'Surprise unlocked! The cat has surrendered. Click the button now! ✨':'Escape '+attempts+' of 5 — chase that kitty!';
    if(attempts===5){
      unlocked=true;
      button.textContent='Reveal my surprise ✨';
      button.classList.add('ready');
      placeRunner(Math.max(12,(innerWidth-runner.offsetWidth)/2),Math.max(90,(innerHeight-runner.offsetHeight)/2));
    } else moveRunner();
  }
  function startSurprise() {
    if(busy)return;
    busy=true;show(countdownScreen);let n=3;$('countdown').textContent=n;
    const timer=setInterval(()=>{n--;if(n>0)$('countdown').textContent=n;else{clearInterval(timer);show(celebration);launchCelebration();playTune();}},1000);
  }
  button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!unlocked)escapeAttempt();});
  button.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&!unlocked&&!busy){e.preventDefault();escapeAttempt();}},{passive:false});
  // Mouse escapes are counted on pointer-enter; touch escapes are counted on pointer-down.
  button.addEventListener('click',()=>{if(unlocked)startSurprise();});
  addEventListener('resize',()=>{if(!unlocked){const r=runner.getBoundingClientRect();const b=bounds();placeRunner(Math.min(Math.max(10,r.left),b.maxX),Math.min(Math.max(82,r.top),b.maxY),true);}});
  function getAudio(){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return null;if(!audioCtx)audioCtx=new Ctx();if(audioCtx.state==='suspended')audioCtx.resume();return audioCtx;}
  function tone(freq,start,duration,type='sine',gain=.06){if(!soundOn)return;const ctx=getAudio();if(!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,start);g.gain.setValueAtTime(gain,start);g.gain.exponentialRampToValueAtTime(.001,start+duration);o.connect(g);g.connect(ctx.destination);o.start(start);o.stop(start+duration);}
  function playTune(){if(!soundOn)return;const ctx=getAudio();if(!ctx)return;[523,659,784,1046,784,1046].forEach((f,i)=>tone(f,ctx.currentTime+i*.18,.22,'triangle',.07));}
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
  $('restartButton').addEventListener('click',()=>{cancelAnimationFrame(animationId);ctx.clearRect(0,0,innerWidth,innerHeight);particles=[];attempts=0;unlocked=false;busy=false;counter.textContent='0 / 5 escapes';tease.textContent='Go on. Click the button. We promise it\'s easy. 😉';hint.textContent='Psst... this cheeky cat is guarding your surprise.';button.textContent='Click for your surprise';button.classList.remove('ready');placeRunner(Math.max(12,(innerWidth-runner.offsetWidth)/2),Math.max(90,(innerHeight-runner.offsetHeight)/2),true);show(prank);});
  $('shareButton').addEventListener('click',async()=>{const data={title:'Your 2027 Surprise ✨',text:'I found a little New Year surprise for you. Give it a try!',url:location.href};try{if(navigator.share)await navigator.share(data);else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(data.text+' '+data.url);$('shareButton').textContent='Link copied ✓';}else window.prompt('Copy this link:',location.href);}catch(err){if(err.name!=='AbortError')window.prompt('Copy this link:',location.href);}});
  placeRunner(Math.max(12,(innerWidth-runner.offsetWidth)/2),Math.max(90,(innerHeight-runner.offsetHeight)/2),true);
})();
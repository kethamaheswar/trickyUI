(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const prank = $('prankScreen'), countdownScreen = $('countdownScreen'), celebration = $('celebrationScreen');
  const area = $('playArea'), button = $('catchButton'), tease = $('teaseMessage'), counter = $('attemptCounter'), hint = $('hint');
  const messages = [
    "Too slow! That button has places to be. 😜",
    "Nice try! It's warming up now. 🏃",
    "You almost had it. Almost. 😂",
    "This button is professionally trained. 🥷",
    "Okay, okay... you've earned the real surprise! 🎁"
  ];
  let attempts = 0, unlocked = false, busy = false, soundOn = false, audioCtx = null, animationId = 0, particles = [];
  const show = screen => { [prank,countdownScreen,celebration].forEach(s=>s.classList.remove('active')); screen.classList.add('active'); };
  function moveButton() {
    const maxX = Math.max(0, area.clientWidth - button.offsetWidth - 12);
    const maxY = Math.max(0, area.clientHeight - button.offsetHeight - 12);
    button.classList.add('moving');
    button.style.left = (6 + Math.random()*maxX) + 'px';
    button.style.top = (6 + Math.random()*maxY) + 'px';
  }
  function escapeAttempt() {
    if (busy || unlocked) return;
    attempts = Math.min(attempts + 1, 5);
    counter.textContent = attempts + ' / 5 escapes';
    tease.textContent = messages[attempts-1];
    hint.textContent = attempts === 5 ? 'Surprise unlocked! Now click the button to reveal it. ✨' : 'Escape attempt ' + attempts + ' of 5 — keep trying!';
    if (attempts >= 5) {
      unlocked = true; button.classList.remove('moving'); button.style.left=''; button.style.top='';
      button.textContent = 'Reveal my surprise ✨'; button.classList.add('ready');
    } else moveButton();
  }
  button.addEventListener('pointerenter', e => { if(e.pointerType==='mouse' && !unlocked) escapeAttempt(); });
  button.addEventListener('click', () => {
    if (busy) return;
    if (!unlocked) { escapeAttempt(); return; }
    busy = true; show(countdownScreen); let n=3; $('countdown').textContent=n;
    const timer=setInterval(()=>{n--; if(n>0) $('countdown').textContent=n; else {clearInterval(timer); show(celebration); launchCelebration(); playTune();}},1000);
  });
  // Touch users get a fair attempt without hover; first five taps dodge, sixth reveals.
  button.addEventListener('touchstart', e => { if(!unlocked && !busy) { e.preventDefault(); escapeAttempt(); } }, {passive:false});
  function getAudio() { const Ctx=window.AudioContext||window.webkitAudioContext; if(!Ctx)return null; if(!audioCtx)audioCtx=new Ctx(); if(audioCtx.state==='suspended')audioCtx.resume(); return audioCtx; }
  function tone(freq,start,duration,type='sine',gain=.06) { if(!soundOn)return; const ctx=getAudio(); if(!ctx)return; const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,start);g.gain.setValueAtTime(gain,start);g.gain.exponentialRampToValueAtTime(.001,start+duration);o.connect(g);g.connect(ctx.destination);o.start(start);o.stop(start+duration); }
  function playTune(){if(!soundOn)return;const ctx=getAudio();if(!ctx)return;[523,659,784,1046,784,1046].forEach((f,i)=>tone(f,ctx.currentTime+i*.18,.22,'triangle',.07));}
  $('soundToggle').addEventListener('click',()=>{soundOn=!soundOn;$('soundToggle').textContent=soundOn?'🔊':'🔇';$('soundToggle').setAttribute('aria-label',soundOn?'Mute sound':'Enable sound');if(soundOn){getAudio();tone(660,audioCtx.currentTime,.15);}});
  const canvas=$('celebrationCanvas'),ctx=canvas.getContext('2d');
  function resize(){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);}
  addEventListener('resize',resize);resize();
  function launchCelebration(){
    cancelAnimationFrame(animationId);particles=[];
    const colors=['#ffd98a','#ff8fbd','#c7a4ff','#8df0c3','#ffffff'];
    for(let i=0;i<190;i++)particles.push({x:Math.random()*innerWidth,y:-Math.random()*innerHeight,vx:(Math.random()-.5)*4,vy:2+Math.random()*5,size:3+Math.random()*5,rot:Math.random()*6,spin:(Math.random()-.5)*.2,color:colors[i%colors.length],life:180+Math.random()*100});
    let frame=0;
    function draw(){ctx.clearRect(0,0,innerWidth,innerHeight);particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.018;p.rot+=p.spin;p.life--;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.color;ctx.globalAlpha=Math.min(1,p.life/45);ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*1.7);ctx.restore();});particles=particles.filter(p=>p.life>0&&p.y<innerHeight+30);if(frame++<360&&particles.length)animationId=requestAnimationFrame(draw);else ctx.clearRect(0,0,innerWidth,innerHeight);}
    draw();
  }
  $('restartButton').addEventListener('click',()=>{cancelAnimationFrame(animationId);ctx.clearRect(0,0,innerWidth,innerHeight);particles=[];attempts=0;unlocked=false;busy=false;counter.textContent='0 / 5 escapes';tease.textContent='Go on. Click the button. We promise it\'s easy. 😉';hint.textContent='Psst... the button might be a little shy.';button.textContent='Click for your surprise';button.classList.remove('moving','ready');button.style.left='';button.style.top='';show(prank);});
  $('shareButton').addEventListener('click',async()=>{const data={title:'Your 2027 Surprise ✨',text:'I found a little New Year surprise for you. Give it a try!',url:location.href};try{if(navigator.share)await navigator.share(data);else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(data.text+' '+data.url);$('shareButton').textContent='Link copied ✓';}else window.prompt('Copy this link:',location.href);}catch(err){if(err.name!=='AbortError')window.prompt('Copy this link:',location.href);}});
})();
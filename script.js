const env   = document.getElementById('env');
const blow  = document.getElementById('blow');
const cake  = document.getElementById('cake');
const again = document.getElementById('again');

/* 1) abrir el sobre */
env.addEventListener('click', () => {
  if (!env.classList.contains('open')) { env.classList.add('open'); startMusic(); }
});

/* 2) soplar las velas -> confeti -> mensaje */
blow.addEventListener('click', (e) => {
  e.stopPropagation();
  blow.disabled = true;
  cake.classList.add('out');
  setTimeout(() => { confetti(80); env.classList.add('done'); }, 1300);
});

/* 3) repetir */
again.addEventListener('click', (e) => {
  e.stopPropagation();
  env.classList.remove('done');
  cake.classList.remove('out');
  blow.disabled = false;
});

/* confeti */
function confetti(n){
  const colors = ['#ff4d8d','#ffd166','#fff','#e63946','#f6c1cb','#d9b25f'];
  for (let i = 0; i < n; i++){
    const c = document.createElement('i');
    c.className = 'conf';
    c.style.left = Math.random()*100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.setProperty('--x', (Math.random()*200-100) + 'px');
    c.style.setProperty('--r', (Math.random()*900-450) + 'deg');
    c.style.setProperty('--d', (2.5 + Math.random()*2.5) + 's');
    c.style.borderRadius = Math.random() > .5 ? '50%' : '2px';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 5500);
  }
}

/* corazones del fondo */
for (let i = 0; i < 28; i++){
  const h = document.createElement('span');
  h.className = 'bg-heart';
  h.textContent = '♥';
  h.style.left = Math.random()*100 + 'vw';
  h.style.fontSize = (14 + Math.random()*42) + 'px';
  h.style.animationDuration = (7 + Math.random()*9) + 's';
  h.style.animationDelay = (-Math.random()*12) + 's';
  document.body.appendChild(h);
}

/* ---------- MÚSICA ---------- */
const bgm = document.getElementById('bgm');
const soundBtn = document.getElementById('sound');
let muted = false, musicOn = false, usingSynth = false;
let ctx, master, synthTimer;

/* Melodía de "Cumpleaños feliz" generada con Web Audio (por si no hay musica.mp3) */
const TUNE = [
  [392,.75],[392,.25],[440,1],[392,1],[523.25,1],[493.88,2],
  [392,.75],[392,.25],[440,1],[392,1],[587.33,1],[523.25,2],
  [392,.75],[392,.25],[783.99,1],[659.25,1],[523.25,1],[493.88,1],[440,1],
  [698.46,.75],[698.46,.25],[659.25,1],[523.25,1],[587.33,1],[523.25,2]
];
function playSynth(){
  if (!ctx){
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : .18;
    master.connect(ctx.destination);
  }
  ctx.resume();
  const beat = .5;
  let t = ctx.currentTime + .1;
  TUNE.forEach(([f, d]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1, t + .03);
    g.gain.exponentialRampToValueAtTime(.001, t + d*beat);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + d*beat + .05);
    t += d*beat;
  });
  synthTimer = setTimeout(playSynth, (t - ctx.currentTime + 2) * 1000);
}
function useSynth(){
  if (usingSynth) return;
  usingSynth = true;
  playSynth();
}
function startMusic(){
  if (musicOn) return;
  musicOn = true;
  bgm.volume = .5;
  bgm.play().catch(useSynth);          // si no existe musica.mp3 -> melodía generada
  bgm.addEventListener('error', useSynth);
}
soundBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  muted = !muted;
  bgm.muted = muted;
  if (master) master.gain.value = muted ? 0 : .18;
  soundBtn.classList.toggle('off', muted);
  if (!muted && !musicOn) startMusic();
});
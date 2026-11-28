const messages = [
  {title:"Спасибо за твою заботу", body:"За каждое тёплое слово, за переживания, за помощь и за то, что ты столько раз ставила наше счастье рядом со своим. Я замечаю это и очень ценю. Спасибо, что ты у меня есть.", flower:"🌷"},
  {title:"Ты делаешь мир прекраснее", body:"В мире так много хорошего, но для меня одно из самых важных чудес — это ты. Твоя улыбка, твой голос и даже самые обычные моменты рядом с тобой делают жизнь теплее.", flower:"🌸"},
  {title:"Я желаю тебе счастья", body:"Не только по праздникам, а каждый день. Пусть сбывается задуманное, случаются приятные неожиданности, а жизнь почаще подкидывает поводы улыбнуться просто так.", flower:"💜"},
  {title:"Пожалуйста, береги себя", body:"Ты так много делаешь для всех нас. Я хочу, чтобы ты не забывала и о себе: отдыхала, радовалась, баловала себя и чувствовала, как сильно о тебе заботятся и как сильно тебя любят.", flower:"🌼"},
  {title:"Пусть тебе всегда везёт", body:"Пусть удача держит тебя за руку, нужные двери открываются, хорошие люди встречаются, а все неприятности обходят стороной. И пусть железных нервов хватает на всю нашу весёлую семейку! 😄", flower:"🌺"}
];

const welcome = document.getElementById('welcome');
const bouquetScreen = document.getElementById('bouquetScreen');
const letterScreen = document.getElementById('letterScreen');
const noteCard = document.getElementById('noteCard');
const opened = new Set();

function showScreen(screen) {
  [welcome, bouquetScreen, letterScreen].forEach(s => s.classList.remove('active'));
  screen.classList.add('active');
  window.scrollTo({top:0, behavior:'smooth'});
}

document.getElementById('openGift').addEventListener('click', () => {
  showScreen(bouquetScreen);
  createPetals(18);
});

function openNote(index) {
  const item = messages[index];
  if (!item) return;
  opened.add(index);
  document.getElementById('noteFlower').textContent = item.flower;
  document.getElementById('noteTitle').textContent = item.title;
  document.getElementById('noteBody').textContent = item.body;
  noteCard.classList.remove('show');
  requestAnimationFrame(() => noteCard.classList.add('show'));
  document.getElementById('progressText').textContent = `Открыто посланий: ${opened.size} из 5`;
  document.getElementById('progressFill').style.width = `${opened.size * 20}%`;
  if (opened.size === 5) {
    document.getElementById('finalReveal').classList.add('show');
    createPetals(30);
  }
  setTimeout(() => noteCard.scrollIntoView({behavior:'smooth', block:'center'}), 100);
}
document.querySelectorAll('.flower-hit').forEach(flower => {
  flower.addEventListener('click', () => openNote(Number(flower.dataset.note)));
  flower.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openNote(Number(flower.dataset.note)); }
  });
});
document.getElementById('closeNote').addEventListener('click', () => noteCard.classList.remove('show'));
document.getElementById('openLetter').addEventListener('click', () => showScreen(letterScreen));
document.getElementById('backToBouquet').addEventListener('click', () => showScreen(bouquetScreen));

function createPetals(count) {
  const layer = document.getElementById('petals');
  for (let i=0; i<count; i++) {
    const petal = document.createElement('span');
    petal.className = 'petal';
    petal.style.left = `${Math.random()*100}%`;
    petal.style.animationDuration = `${7+Math.random()*8}s`;
    petal.style.animationDelay = `${Math.random()*2}s`;
    petal.style.setProperty('--drift', `${-90+Math.random()*180}px`);
    petal.style.transform = `rotate(${Math.random()*180}deg)`;
    layer.appendChild(petal);
    setTimeout(() => petal.remove(), 18000);
  }
}

// A gentle, original ambient melody generated in the browser. Audio starts only after a tap.
let audioContext = null, musicTimer = null, musicOn = false, noteIndex = 0;
const melody = [523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,659.25,698.46,587.33];
function playNote(freq, start) {
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const shimmer = audioContext.createOscillator();
  const shimmerGain = audioContext.createGain();
  osc.type = 'sine'; osc.frequency.value = freq;
  shimmer.type = 'sine'; shimmer.frequency.value = freq*2.01;
  gain.gain.setValueAtTime(0.0001,start);
  gain.gain.exponentialRampToValueAtTime(0.055,start+0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001,start+1.05);
  shimmerGain.gain.setValueAtTime(0.0001,start);
  shimmerGain.gain.exponentialRampToValueAtTime(0.009,start+0.08);
  shimmerGain.gain.exponentialRampToValueAtTime(0.0001,start+0.8);
  osc.connect(gain).connect(audioContext.destination);
  shimmer.connect(shimmerGain).connect(audioContext.destination);
  osc.start(start); shimmer.start(start);
  osc.stop(start+1.1); shimmer.stop(start+.85);
}
function startMusic() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) { document.getElementById('musicLabel').textContent = 'Музыка недоступна'; return; }
  audioContext = audioContext || new AudioCtx();
  audioContext.resume();
  musicOn = true;
  const tick = () => {
    if (!musicOn) return;
    const now = audioContext.currentTime;
    playNote(melody[noteIndex % melody.length], now);
    if (noteIndex % 4 === 0) playNote(melody[(noteIndex+2) % melody.length] / 2, now);
    noteIndex++;
  };
  tick(); musicTimer = setInterval(tick, 720);
  document.getElementById('musicToggle').setAttribute('aria-pressed','true');
  document.getElementById('musicLabel').textContent = 'Выключить музыку';
}
function stopMusic() {
  musicOn = false;
  clearInterval(musicTimer);
  if (audioContext) audioContext.suspend();
  document.getElementById('musicToggle').setAttribute('aria-pressed','false');
  document.getElementById('musicLabel').textContent = 'Включить музыку';
}
document.getElementById('musicToggle').addEventListener('click', () => musicOn ? stopMusic() : startMusic());

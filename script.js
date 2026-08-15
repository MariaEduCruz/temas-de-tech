// Lista editável de temas
const temas = [
  "SOLID",
  "Clean Architecture",
  "Big O Notation",
  "REST vs GraphQL",
  "Design Patterns",
  "Git Flow",
  "CI/CD",
  "Docker",
  "Arquitetura de Microsserviços",
  "Programação Funcional"
];

// ---------- Áudio (sintetizado, sem arquivos externos) ----------

let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function tone(freq, duration, type = 'sine', gainValue = 0.15, startDelay = 0) {
  const ctx = getAudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const start = ctx.currentTime + startDelay;
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function playTick() {
  tone(650 + Math.random() * 350, 0.045, 'square', 0.12);
}

function playLanding() {
  tone(523.25, 0.14, 'sine', 0.18);
  tone(783.99, 0.22, 'sine', 0.16, 0.09);
}

function playAlarm() {
  for (let i = 0; i < 3; i++) {
    tone(880, 0.16, 'square', 0.2, i * 0.22);
  }
}

// ---------- Sorteio ----------

const drawBtn = document.getElementById('drawBtn');
const againBtn = document.getElementById('againBtn');
const themeDisplay = document.getElementById('themeDisplay');
const placeholder = document.getElementById('placeholder');

const SPIN_DURATION = 3200; // ms — duração total do giro
const TICK_MIN_DELAY = 60;  // ms, velocidade no início do giro
const TICK_MAX_DELAY = 260; // ms, velocidade no fim do giro (desacelerando)

let isSpinning = false;

function pickRandomTheme(excluir) {
  let opcoes = temas;
  if (excluir && temas.length > 1) {
    opcoes = temas.filter(t => t !== excluir);
  }
  return opcoes[Math.floor(Math.random() * opcoes.length)];
}

function sortear() {
  if (isSpinning) return;
  isSpinning = true;

  drawBtn.disabled = true;
  againBtn.classList.remove('visible');
  placeholder.style.display = 'none';

  themeDisplay.classList.remove('result');
  themeDisplay.classList.add('spinning', 'visible');

  const temaAnterior = themeDisplay.dataset.current || null;
  const temaFinal = pickRandomTheme(temaAnterior);

  const startTime = performance.now();

  function scheduleNext() {
    const elapsed = performance.now() - startTime;

    if (elapsed < SPIN_DURATION) {
      const temaAleatorio = temas[Math.floor(Math.random() * temas.length)];
      themeDisplay.textContent = temaAleatorio;
      playTick();

      // desacelera conforme se aproxima do final, tipo roleta física
      const progresso = elapsed / SPIN_DURATION;
      const delay = TICK_MIN_DELAY + (TICK_MAX_DELAY - TICK_MIN_DELAY) * Math.pow(progresso, 3);

      setTimeout(scheduleNext, delay);
    } else {
      themeDisplay.textContent = temaFinal;
      themeDisplay.dataset.current = temaFinal;
      themeDisplay.classList.remove('spinning');
      themeDisplay.classList.add('result');
      playLanding();

      isSpinning = false;
      drawBtn.disabled = false;
      againBtn.classList.add('visible');
    }
  }

  scheduleNext();
}

drawBtn.addEventListener('click', sortear);
againBtn.addEventListener('click', sortear);

// ---------- Timers (mini cartão + tela cheia) ----------

function criarTimer(config) {
  const {
    cardId, displayId, toggleId, resetId,
    fsId, fsDisplayId, fsToggleId, fsResetId, fsCloseId, fsThemeId, fsProgressId,
    totalSegundos
  } = config;

  const card = document.getElementById(cardId);
  const display = document.getElementById(displayId);
  const toggleBtn = document.getElementById(toggleId);
  const resetBtn = document.getElementById(resetId);

  const fsEl = document.getElementById(fsId);
  const fsDisplay = document.getElementById(fsDisplayId);
  const fsToggle = document.getElementById(fsToggleId);
  const fsReset = document.getElementById(fsResetId);
  const fsClose = document.getElementById(fsCloseId);
  const fsTheme = document.getElementById(fsThemeId);
  const fsProgress = document.getElementById(fsProgressId);

  let restante = totalSegundos;
  let intervalId = null;
  let rodando = false;

  function formatar(segundos) {
    const m = Math.floor(segundos / 60).toString().padStart(2, '0');
    const s = (segundos % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function render() {
    const texto = formatar(restante);
    display.textContent = texto;
    fsDisplay.textContent = texto;
    const progresso = ((totalSegundos - restante) / totalSegundos) * 100;
    fsProgress.style.width = progresso + '%';
  }

  function abrirFullscreen() {
    const temaAtual = themeDisplay.dataset.current;
    fsTheme.textContent = temaAtual || 'Sorteie um tema antes de começar';
    fsEl.dataset.visible = 'true';
    document.body.style.overflow = 'hidden';
  }

  function fecharFullscreen() {
    fsEl.dataset.visible = 'false';
    document.body.style.overflow = '';
  }

  function tick() {
    restante--;
    render();
    if (restante <= 0) {
      pausar();
      card.dataset.state = 'done';
      fsEl.dataset.state = 'done';
      playAlarm();
      abrirFullscreen();
    }
  }

  function iniciar() {
    if (rodando || restante <= 0) return;
    rodando = true;
    toggleBtn.textContent = 'Pausar';
    card.dataset.state = 'running';
    fsToggle.dataset.playing = 'true';
    fsEl.dataset.state = 'running';
    abrirFullscreen();
    intervalId = setInterval(tick, 1000);
  }

  function pausar() {
    rodando = false;
    toggleBtn.textContent = 'Iniciar';
    fsToggle.dataset.playing = 'false';
    clearInterval(intervalId);
    if (card.dataset.state !== 'done') {
      card.dataset.state = 'idle';
      fsEl.dataset.state = 'idle';
    }
  }

  function reiniciar() {
    pausar();
    restante = totalSegundos;
    card.dataset.state = 'idle';
    fsEl.dataset.state = 'idle';
    render();
  }

  toggleBtn.addEventListener('click', () => rodando ? pausar() : iniciar());
  resetBtn.addEventListener('click', reiniciar);

  fsToggle.addEventListener('click', () => rodando ? pausar() : iniciar());
  fsReset.addEventListener('click', reiniciar);
  fsClose.addEventListener('click', fecharFullscreen);

  // clicar no cartão (fora dos botões) reabre a tela cheia se já estiver rodando
  card.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    if (rodando) abrirFullscreen();
  });

  render();
}

criarTimer({
  cardId: 'studyCard',
  displayId: 'studyDisplay',
  toggleId: 'studyToggle',
  resetId: 'studyReset',
  fsId: 'studyFullscreen',
  fsDisplayId: 'studyDisplayFs',
  fsToggleId: 'studyToggleFs',
  fsResetId: 'studyResetFs',
  fsCloseId: 'studyCloseFs',
  fsThemeId: 'studyThemeFs',
  fsProgressId: 'studyProgressFs',
  totalSegundos: 15 * 60
});

criarTimer({
  cardId: 'explainCard',
  displayId: 'explainDisplay',
  toggleId: 'explainToggle',
  resetId: 'explainReset',
  fsId: 'explainFullscreen',
  fsDisplayId: 'explainDisplayFs',
  fsToggleId: 'explainToggleFs',
  fsResetId: 'explainResetFs',
  fsCloseId: 'explainCloseFs',
  fsThemeId: 'explainThemeFs',
  fsProgressId: 'explainProgressFs',
  totalSegundos: 60
});
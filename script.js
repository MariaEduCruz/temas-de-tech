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

const drawBtn = document.getElementById('drawBtn');
const againBtn = document.getElementById('againBtn');
const themeDisplay = document.getElementById('themeDisplay');
const placeholder = document.getElementById('placeholder');

const SPIN_DURATION = 1500; // ms
const SPIN_INTERVAL = 80; // ms entre trocas de tema durante o "embaralhamento"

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

    function spinFrame() {
    const elapsed = performance.now() - startTime;

    if (elapsed < SPIN_DURATION) {
        const temaAleatorio = temas[Math.floor(Math.random() * temas.length)];
        themeDisplay.textContent = temaAleatorio;
        setTimeout(() => requestAnimationFrame(spinFrame), SPIN_INTERVAL);
    } else {
        themeDisplay.textContent = temaFinal;
        themeDisplay.dataset.current = temaFinal;
        themeDisplay.classList.remove('spinning');
        themeDisplay.classList.add('result');

        isSpinning = false;
        drawBtn.disabled = false;
        drawBtn.textContent = 'Sortear tema';
        againBtn.classList.add('visible');
    }
    }

    requestAnimationFrame(spinFrame);
}

drawBtn.addEventListener('click', sortear);
againBtn.addEventListener('click', sortear);
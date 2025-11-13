// DOM Elements
const timeDisplay = document.getElementById('time');
const modeIndicator = document.getElementById('mode');
const circleProgress = document.querySelector('.circle-progress');
const startBtn = document.getElementById('start');
const pauseBtn = document.getElementById('pause');
const resetBtn = document.getElementById('reset');
const modeOptions = document.querySelectorAll('.mode-option');
const sessionsDisplay = document.getElementById('sessions');

// Timer settings
const modes = {
    work: { minutes: 30, color: '#00f3ff' },
    short: { minutes: 5, color: '#00ff9d' },
    long: { minutes: 15, color: '#bd00ff' }
};

let currentMode = 'work';
let timeLeft = modes.work.minutes * 60;
let timerInterval;
let isRunning = false;
let sessions = parseInt(localStorage.getItem('pomodoroSessions')) || 0;

// Update session counter
function updateSessions() {
    sessionsDisplay.textContent = sessions;
    localStorage.setItem('pomodoroSessions', sessions);
}

// Update timer display
function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Update progress circle
function updateProgress() {
    const percentage = (timeLeft / (modes[currentMode].minutes * 60)) * 100;
    const circumference = 2 * Math.PI * 90;
    const offset = circumference - (percentage / 100) * circumference;
    circleProgress.style.strokeDashoffset = offset;
    circleProgress.style.stroke = modes[currentMode].color;
}

// Start timer
function startTimer() {
    if (isRunning) return;
    isRunning = true;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    
    timerInterval = setInterval(() => {
        timeLeft--;
        updateDisplay();
        updateProgress();

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            playAlert();
            isRunning = false;
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            
            if (currentMode === 'work') {
                sessions++;
                updateSessions();
            }
            
            // Auto-switch to next mode
            if (currentMode === 'work') {
                currentMode = 'short';
            } else if (currentMode === 'short') {
                currentMode = 'work';
            } else if (currentMode === 'long') {
                currentMode = 'work';
            }
            
            timeLeft = modes[currentMode].minutes * 60;
            modeIndicator.textContent = currentMode.toUpperCase();
            updateDisplay();
            updateProgress();
            setActiveMode();
        }
    }, 1000);
}

// Pause timer
function pauseTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
}

// Reset timer
function resetTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    timeLeft = modes[currentMode].minutes * 60;
    updateDisplay();
    updateProgress();
}

// Play alert sound
function playAlert() {
    const audio = new Audio('data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YU9vT18=');
    audio.play().catch(e => console.log('Audio play failed:', e));
}

// Set active mode
function setActiveMode() {
    modeOptions.forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.querySelector(`.mode-option[data-mode="${currentMode}"]`);
    if (activeBtn) activeBtn.classList.add('active');
    modeIndicator.textContent = currentMode.toUpperCase();
}

// Initialize
function init() {
    updateDisplay();
    updateProgress();
    updateSessions();
    setActiveMode();

    // Event Listeners
    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);

    modeOptions.forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.mode;
            currentMode = mode;
            timeLeft = modes[mode].minutes * 60;
            resetTimer();
            setActiveMode();
        });
    });
}

// Start app
init();
import { steps } from './steps.js';
import { audioController } from './AudioController.js';

class AppState {
  constructor() {
    this.screens = ['welcome', 'calibration', 'exercise', 'final'];
    this.currentScreen = 'welcome';
    
    // Загрузка настроек из localStorage или значения по умолчанию
    this.lang = localStorage.getItem('eye_gym_lang') || 'ru';
    this.sound = localStorage.getItem('eye_gym_sound') !== 'false';
    this.dotSize = localStorage.getItem('eye_gym_dotSize') || 'medium'; // small, medium, large
    this.dotSpeed = localStorage.getItem('eye_gym_dotSpeed') || 'normal'; // normal, slow
    this.dotColor = localStorage.getItem('eye_gym_dotColor') || 'green'; // green, yellow, cyan

    // Состояние тренировки
    this.currentStepIndex = 0;
    this.isPaused = false;
    this.stepTimeElapsed = 0; // в миллисекундах
    this.stepTimeRemaining = 0; // в секундах
    
    // Состояние фазы пальминга (финал)
    this.palmingTimeRemaining = 20;

    // Таймеры
    this.intervalId = null;
    this.lastTime = 0;
    
    // Колбеки для UI-обновлений
    this.onScreenChange = null;
    this.onStepChange = null;
    this.onTick = null;
  }

  setPreference(key, value) {
    this[key] = value;
    localStorage.setItem(`eye_gym_${key}`, value);

    if (key === 'sound') {
      audioController.setEnabled(value === true || value === 'true');
    }
  }

  changeScreen(screen) {
    this.currentScreen = screen;
    this.isPaused = false;
    this.stopTimer();

    if (screen === 'welcome') {
      this.currentStepIndex = 0;
      this.stepTimeElapsed = 0;
    } else if (screen === 'exercise') {
      this.currentStepIndex = 0;
      this.stepTimeElapsed = 0;
      this.startStep(0);
    } else if (screen === 'final') {
      this.palmingTimeRemaining = 20;
      audioController.playGong();
      this.startPalmingTimer();
    }

    if (this.onScreenChange) this.onScreenChange(screen);
  }

  startStep(index) {
    this.currentStepIndex = index;
    const step = steps[index];
    this.stepTimeElapsed = 0;
    this.stepTimeRemaining = step.duration;
    this.isPaused = false;

    // Активируем аудио-контроллер перед воспроизведением первого сигнала
    audioController.setEnabled(this.sound);
    audioController.playChime();

    if (this.onStepChange) this.onStepChange(step);
    this.startTimer();
  }

  startTimer() {
    this.stopTimer();
    this.lastTime = performance.now();
    this.intervalId = requestAnimationFrame(this.tick.bind(this));
  }

  stopTimer() {
    if (this.intervalId) {
      cancelAnimationFrame(this.intervalId);
      this.intervalId = null;
    }
  }

  togglePause() {
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.stopTimer();
    } else {
      this.startTimer();
    }
  }

  skipStep() {
    this.stopTimer();
    const nextIndex = this.currentStepIndex + 1;
    if (nextIndex < steps.length) {
      this.startStep(nextIndex);
    } else {
      this.changeScreen('final');
    }
  }

  tick(now) {
    if (this.isPaused) return;

    const delta = now - this.lastTime;
    this.lastTime = now;

    this.stepTimeElapsed += delta;

    const step = steps[this.currentStepIndex];
    const totalStepMs = step.duration * 1000;

    // Обновляем оставшиеся секунды
    const remaining = Math.max(0, Math.ceil((totalStepMs - this.stepTimeElapsed) / 1000));
    if (remaining !== this.stepTimeRemaining) {
      this.stepTimeRemaining = remaining;
    }

    if (this.onTick) this.onTick();

    // Проверяем завершение шага
    if (this.stepTimeElapsed >= totalStepMs) {
      this.skipStep();
    } else {
      this.intervalId = requestAnimationFrame(this.tick.bind(this));
    }
  }

  startPalmingTimer() {
    const runPalmingTick = () => {
      if (this.currentScreen !== 'final') return;
      if (this.palmingTimeRemaining > 0) {
        this.palmingTimeRemaining--;
        if (this.onTick) this.onTick();
        setTimeout(runPalmingTick, 1000);
      }
    };
    setTimeout(runPalmingTick, 1000);
  }

  getTotalProgress() {
    let completedDuration = 0;
    for (let i = 0; i < this.currentStepIndex; i++) {
      completedDuration += steps[i].duration;
    }
    const currentStep = steps[this.currentStepIndex];
    const elapsedSec = currentStep ? Math.min(currentStep.duration, this.stepTimeElapsed / 1000) : 0;
    const totalDuration = steps.reduce((sum, s) => sum + s.duration, 0);
    return (completedDuration + elapsedSec) / totalDuration;
  }
}

export const appState = new AppState();

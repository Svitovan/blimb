import { steps } from './steps.js';
import { isValidPreference, loadPreference } from './settings.js';

const CUMULATIVE_DURATIONS = steps.reduce(
  (durations, step) => [...durations, durations[durations.length - 1] + step.duration],
  [0]
);
const TOTAL_DURATION = CUMULATIVE_DURATIONS[steps.length];

class AppState {
  constructor() {
    this.screens = ['welcome', 'calibration', 'exercise', 'final'];
    this.currentScreen = 'welcome';
    
    // Загрузка настроек из localStorage или значения по умолчанию
    this.lang = loadPreference('lang');
    this.sound = loadPreference('sound');
    this.dotSize = loadPreference('dotSize');
    this.dotSpeed = loadPreference('dotSpeed');
    this.dotColor = loadPreference('dotColor');

    // Состояние тренировки
    this.currentStepIndex = 0;
    this.isPaused = false;
    this.stepTimeElapsed = 0; // в миллисекундах
    this.stepTimeRemaining = 0; // в секундах
    
    // Состояние фазы пальминга (финал)
    this.palmingTimeRemaining = 20;

    // Таймеры
    this.animationFrameId = null;
    this.palmingTimeoutId = null;
    this.lastTime = 0;
    this.tick = this.tick.bind(this);
    
    // Колбеки для обновления UI и внешних эффектов
    this.onScreenChange = null;
    this.onStepChange = null;
    this.onPreferenceChange = null;
    this.onChime = null;
    this.onGong = null;
    this.onTick = null;
  }

  setPreference(key, value) {
    if (!isValidPreference(key, value)) {
      throw new TypeError(`Invalid value for preference "${key}"`);
    }

    this[key] = value;
    try {
      globalThis.localStorage.setItem(`eye_gym_${key}`, String(value));
    } catch {
      // Keep the preference for this session if storage is unavailable.
    }

    if (this.onPreferenceChange) this.onPreferenceChange(key, value);
  }

  changeScreen(screen) {
    this.currentScreen = screen;
    this.isPaused = false;
    this.stopTimer();
    if (this.palmingTimeoutId !== null) {
      clearTimeout(this.palmingTimeoutId);
      this.palmingTimeoutId = null;
    }

    if (screen === 'welcome') {
      this.currentStepIndex = 0;
      this.stepTimeElapsed = 0;
    } else if (screen === 'exercise') {
      this.currentStepIndex = 0;
      this.stepTimeElapsed = 0;
      this.startStep(0);
    } else if (screen === 'final') {
      this.palmingTimeRemaining = 20;
      if (this.onGong) this.onGong();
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

    if (this.onChime) this.onChime();
    if (this.onStepChange) this.onStepChange(step);
    this.startTimer();
  }

  startTimer() {
    this.stopTimer();
    this.lastTime = performance.now();
    this.animationFrameId = requestAnimationFrame(this.tick);
  }

  stopTimer() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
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
      this.animationFrameId = requestAnimationFrame(this.tick);
    }
  }

  startPalmingTimer() {
    const runPalmingTick = () => {
      this.palmingTimeoutId = null;
      if (this.currentScreen !== 'final' || this.palmingTimeRemaining <= 0) return;

      this.palmingTimeRemaining--;
      if (this.onTick) this.onTick();

      if (this.palmingTimeRemaining > 0) {
        this.palmingTimeoutId = setTimeout(runPalmingTick, 1000);
      }
    };

    this.palmingTimeoutId = setTimeout(runPalmingTick, 1000);
  }

  getTotalProgress() {
    const completedDuration = CUMULATIVE_DURATIONS[this.currentStepIndex] ?? TOTAL_DURATION;
    const currentStep = steps[this.currentStepIndex];
    const elapsedSec = currentStep ? Math.min(currentStep.duration, this.stepTimeElapsed / 1000) : 0;
    return (completedDuration + elapsedSec) / TOTAL_DURATION;
  }
}

export const appState = new AppState();

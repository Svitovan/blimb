import './style.css';
import { appState } from './js/AppState.js';
import CanvasRenderer from './js/CanvasRenderer.js';
import { translations, translatePage } from './js/i18n.js';
import { steps } from './js/steps.js';

// Инициализация при полной загрузке DOM
document.addEventListener('DOMContentLoaded', () => {
  // DOM Элементы
  const screens = {
    welcome: document.getElementById('screen-welcome'),
    calibration: document.getElementById('screen-calibration'),
    exercise: document.getElementById('screen-exercise'),
    final: document.getElementById('screen-final')
  };

  // Элементы настроек
  const soundBtn = document.getElementById('btn-toggle-sound');
  const soundText = document.getElementById('sound-state-text');
  const langBtn = document.getElementById('lang-toggle-btn');
  
  // Кнопки переходов
  const btnStart = document.getElementById('btn-start');
  const btnCalibrationReady = document.getElementById('btn-calibration-ready');
  const btnRestart = document.getElementById('btn-restart');

  // Кнопки управления в процессе упражнений
  const btnPause = document.getElementById('btn-exercise-pause');
  const btnSkip = document.getElementById('btn-exercise-skip');
  const btnExit = document.getElementById('btn-exercise-exit');

  // Текстовые поля и оверлеи
  const stepNumberText = document.getElementById('step-number-text');
  const stepTitleText = document.getElementById('step-title-text');
  const stepDescText = document.getElementById('step-desc-text');
  const stepTimerText = document.getElementById('step-timer-text');
  const totalProgressBar = document.getElementById('total-progress-bar');
  const palmingCountdown = document.getElementById('palming-countdown');

  // Инициализация отрисовщиков Canvas
  let calibrationRenderer = null;
  let exerciseRenderer = null;

  const calCanvas = document.getElementById('calibration-canvas');
  const exeCanvas = document.getElementById('exercise-canvas');

  if (calCanvas) calibrationRenderer = new CanvasRenderer(calCanvas);
  if (exeCanvas) exerciseRenderer = new CanvasRenderer(exeCanvas);

  /* -------------------------------------------------------------
   * Функции обновления интерфейса
   * ------------------------------------------------------------- */
  function updateLanguageUI() {
    translatePage(appState.lang);
    
    // Подсветка активного языка на кнопке
    const ruSpan = document.getElementById('lang-ru');
    const enSpan = document.getElementById('lang-en');
    if (appState.lang === 'ru') {
      ruSpan.classList.add('active');
      enSpan.classList.remove('active');
    } else {
      ruSpan.classList.remove('active');
      enSpan.classList.add('active');
    }

    // Если тренировка активна, обновляем тексты текущего шага
    if (appState.currentScreen === 'exercise') {
      updateStepTexts();
    }
  }

  function updateStepTexts() {
    const step = steps[appState.currentStepIndex];
    if (!step) return;

    const totalSteps = steps.length;
    const isRu = appState.lang === 'ru';
    
    // Отрисовка номера шага
    stepNumberText.textContent = isRu 
      ? `Шаг ${step.id} из ${totalSteps}` 
      : `Step ${step.id} of ${totalSteps}`;

    // Заголовок и пояснения шага
    stepTitleText.textContent = isRu 
      ? translations.ru[step.titleKey] 
      : translations.en[step.titleKey];

    stepDescText.textContent = isRu 
      ? translations.ru[step.descKey] 
      : translations.en[step.descKey];
  }

  function updatePauseButtonUI() {
    if (appState.isPaused) {
      btnPause.setAttribute('data-i18n', 'btnResume');
    } else {
      btnPause.setAttribute('data-i18n', 'btnPause');
    }
    translatePage(appState.lang, btnPause);
  }

  function applyStateToSettingsUI() {
    // Звуковой переключатель
    if (appState.sound) {
      soundBtn.classList.add('active');
      soundText.setAttribute('data-i18n', 'soundOn');
    } else {
      soundBtn.classList.remove('active');
      soundText.setAttribute('data-i18n', 'soundOff');
    }
    translatePage(appState.lang, soundBtn);

    // Сегментные кнопки выбора размера
    document.querySelectorAll('#control-dot-size .seg-btn').forEach(btn => {
      if (btn.getAttribute('data-val') === appState.dotSize) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Сегментные кнопки выбора скорости
    document.querySelectorAll('#control-dot-speed .seg-btn').forEach(btn => {
      if (btn.getAttribute('data-val') === appState.dotSpeed) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Сегментные кнопки выбора цвета
    document.querySelectorAll('#control-dot-color .color-dot').forEach(btn => {
      if (btn.getAttribute('data-val') === appState.dotColor) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    
    updateLanguageUI();
  }

  /* -------------------------------------------------------------
   * Колбеки управления жизненным циклом AppState
   * ------------------------------------------------------------- */
  appState.onScreenChange = (screen) => {
    // Переключаем активный экран в DOM
    Object.keys(screens).forEach(key => {
      if (screens[key]) {
        screens[key].classList.remove('active');
      }
    });
    
    if (screens[screen]) {
      screens[screen].classList.add('active');
    }

    // Ресайзим канвас при переходе на экраны отрисовки
    if (screen === 'calibration' && calibrationRenderer) {
      calibrationRenderer.resize();
    } else if (screen === 'exercise') {
      if (exerciseRenderer) exerciseRenderer.resize();
      updateStepTexts();
      updatePauseButtonUI();
    }
  };

  appState.onStepChange = (step) => {
    updateStepTexts();
  };

  appState.onTick = () => {
    if (appState.currentScreen === 'exercise') {
      const remaining = appState.stepTimeRemaining;
      stepTimerText.textContent = remaining < 10 ? `0${remaining}` : remaining;
      
      // Обновление общего прогресс-бара
      const progress = appState.getTotalProgress();
      totalProgressBar.style.width = `${progress * 100}%`;
    } else if (appState.currentScreen === 'final') {
      palmingCountdown.textContent = appState.palmingTimeRemaining;
    }
  };

  /* -------------------------------------------------------------
   * Слушатели событий
   * ------------------------------------------------------------- */
  // Переключение языка
  langBtn.addEventListener('click', () => {
    const nextLang = appState.lang === 'ru' ? 'en' : 'ru';
    appState.setPreference('lang', nextLang);
    updateLanguageUI();
  });

  // Переключение звука
  soundBtn.addEventListener('click', () => {
    appState.setPreference('sound', !appState.sound);
    applyStateToSettingsUI();
  });

  // Настройка размера точки
  document.querySelectorAll('#control-dot-size .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.setPreference('dotSize', btn.getAttribute('data-val'));
      applyStateToSettingsUI();
    });
  });

  // Настройка скорости точки
  document.querySelectorAll('#control-dot-speed .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.setPreference('dotSpeed', btn.getAttribute('data-val'));
      applyStateToSettingsUI();
    });
  });

  // Настройка цвета точки
  document.querySelectorAll('#control-dot-color .color-dot').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.setPreference('dotColor', btn.getAttribute('data-val'));
      applyStateToSettingsUI();
    });
  });

  // Запуск калибровки
  btnStart.addEventListener('click', () => {
    appState.changeScreen('calibration');
  });

  // Запуск упражнения
  btnCalibrationReady.addEventListener('click', () => {
    appState.changeScreen('exercise');
  });

  // Управление во время упражнения
  btnPause.addEventListener('click', () => {
    appState.togglePause();
    updatePauseButtonUI();
  });

  btnSkip.addEventListener('click', () => {
    appState.skipStep();
  });

  btnExit.addEventListener('click', () => {
    appState.changeScreen('welcome');
  });

  // Перезапуск с финала
  btnRestart.addEventListener('click', () => {
    appState.changeScreen('welcome');
  });

  // Обработка клавиши Пробел (Пауза/Старт) и Esc (Выход)
  window.addEventListener('keydown', (e) => {
    if (appState.currentScreen === 'exercise') {
      if (e.code === 'Space') {
        e.preventDefault();
        appState.togglePause();
        updatePauseButtonUI();
      } else if (e.code === 'Escape') {
        appState.changeScreen('welcome');
      }
    }
  });

  /* -------------------------------------------------------------
   * Запуск главного цикла рендеринга и инициализации настроек
   * ------------------------------------------------------------- */
  function renderLoop() {
    if (appState.currentScreen === 'calibration' && calibrationRenderer) {
      calibrationRenderer.draw(appState);
    } else if (appState.currentScreen === 'exercise' && exerciseRenderer) {
      exerciseRenderer.draw(appState);
    }
    requestAnimationFrame(renderLoop);
  }

  // Применяем стартовые настройки и запускаем цикл
  applyStateToSettingsUI();
  requestAnimationFrame(renderLoop);
});

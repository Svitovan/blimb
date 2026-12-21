export const translations = {
  ru: {
    title: "Гимнастика для глаз",
    subtitle: "Снимите напряжение и укрепите зрение за 4 минуты",
    langLabel: "Язык / Language",
    soundLabel: "Звуковое сопровождение",
    soundOn: "Вкл",
    soundOff: "Выкл",
    sizeLabel: "Размер точки",
    sizeSmall: "Маленький",
    sizeMedium: "Средний",
    sizeLarge: "Большой",
    speedLabel: "Скорость движения",
    speedNormal: "Нормальная",
    speedSlow: "Замедленная",
    colorLabel: "Цвет точки",
    colorGreen: "Зеленый",
    colorYellow: "Желтый",
    colorCyan: "Бирюзовый",
    btnStart: "Начать гимнастику",
    btnNext: "Далее",
    btnPause: "Пауза",
    btnResume: "Продолжить",
    btnSkip: "Пропустить шаг",
    btnExit: "Выйти",
    btnRestart: "Начать заново",
    
    calibrationTitle: "Подготовка",
    calibrationText: "Сядьте ровно на расстоянии 50–70 см от экрана. Зафиксируйте голову — двигаться должны только ваши глаза. Обратите внимание на рамку ниже: точка будет двигаться в этих границах. Если рамка слишком большая, отрегулируйте масштаб страницы (Ctrl- / Ctrl+).",
    calibrationReady: "Я готов, начать",

    finalTitle: "Отличная работа!",
    finalSubtitle: "Комплекс упражнений успешно завершен.",
    palmingTitle: "Техника Пальминга",
    palmingText: "Разотрите ладони друг о друга, чтобы они стали теплыми. Приложите их к закрытым глазам так, чтобы полностью заблокировать свет, но не давить на глазные яблоки. Побудьте в этом состоянии тепла и темноты до окончания таймера.",
    palmingTimer: "Осталось времени расслабления:",
    sec: "сек.",
    
    // Step names & instructions
    step1_title: "1. Подготовительный этап (Релаксация)",
    step1_desc: "Расслабьтесь. Закройте глаза до сигнала.",
    step2_title: "2. Вертикальные движения («Вверх — Вниз»)",
    step2_desc: "Следите за точкой глазами. В крайних точках задержите взгляд на секунду.",
    step3_title: "3. Фаза разгрузки («Блинк»)",
    step3_desc: "Помигайте глазами быстро и легко, без напряжения.",
    step4_title: "4. Горизонтальные движения («Влево — Вправо»)",
    step4_desc: "Сопровождайте точку взглядом до упора влево и вправо.",
    step5_title: "5. Повторная разгрузка (Моргание)",
    step5_desc: "Быстро и легко моргайте для восстановления слезной пленки.",
    step6_title: "6. Диагональные траектории («Буква Х»)",
    step6_desc: "Следите за точкой, доводя взгляд до углов экрана. Траектория изменится по сигналу.",
    step7_title: "7. Круговые вращения («Циферблат»)",
    step7_desc: "Двигайте глазами по идеальной окружности. Направление изменится по сигналу.",
    step8_title: "8. Заключительное расслабление (Пальминг)",
    step8_desc: "Закройте глаза. Приложите теплые ладони к глазам.",
  },
  en: {
    title: "Eye Gymnastics",
    subtitle: "Relieve eye strain and strengthen vision in 4 minutes",
    langLabel: "Language / Язык",
    soundLabel: "Sound effects",
    soundOn: "On",
    soundOff: "Off",
    sizeLabel: "Dot size",
    sizeSmall: "Small",
    sizeMedium: "Medium",
    sizeLarge: "Large",
    speedLabel: "Movement speed",
    speedNormal: "Normal",
    speedSlow: "Slow",
    colorLabel: "Dot color",
    colorGreen: "Green",
    colorYellow: "Yellow",
    colorCyan: "Cyan",
    btnStart: "Start Gymnastics",
    btnNext: "Next",
    btnPause: "Pause",
    btnResume: "Resume",
    btnSkip: "Skip step",
    btnExit: "Exit",
    btnRestart: "Start Over",

    calibrationTitle: "Preparation",
    calibrationText: "Sit straight, about 50–70 cm away from the screen. Keep your head completely still — only move your eyes. Look at the frame below: the dot will move within these boundaries. If the frame is too large, adjust the page zoom (Ctrl- / Ctrl+).",
    calibrationReady: "I am ready, start",

    finalTitle: "Great Job!",
    finalSubtitle: "The exercise routine is successfully completed.",
    palmingTitle: "Palming Technique",
    palmingText: "Rub your palms together until they feel warm. Place them over your closed eyes to completely block out light without pressing on the eyeballs. Stay in this state of warmth and darkness until the timer runs out.",
    palmingTimer: "Relaxation time remaining:",
    sec: "sec.",

    // Step names & instructions
    step1_title: "1. Preparation (Relaxation)",
    step1_desc: "Relax. Close your eyes until the signal.",
    step2_title: "2. Vertical Movements (Up — Down)",
    step2_desc: "Follow the dot with your eyes. Hold your gaze for a second at the extreme points.",
    step3_title: "3. Relief Phase (Blinking)",
    step3_desc: "Blink rapidly and lightly, without tension.",
    step4_title: "4. Horizontal Movements (Left — Right)",
    step4_desc: "Follow the dot with your eyes all the way left and right.",
    step5_title: "5. Repeated Relief (Blinking)",
    step5_desc: "Blink rapidly and lightly to restore the tear film.",
    step6_title: "6. Diagonal Trajectories (Letter X)",
    step6_desc: "Follow the dot to the corners of the screen. The direction changes at the signal.",
    step7_title: "7. Circular Rotations (Clock face)",
    step7_desc: "Move your eyes in a perfect circle. The direction changes at the signal.",
    step8_title: "8. Final Relaxation (Palming)",
    step8_desc: "Close your eyes. Place warm palms over them.",
  }
};

export function getTranslation(lang, key) {
  return translations[lang]?.[key] ?? translations.ru[key] ?? key;
}

export function translatePage(lang, container = document) {
  const elements = container.querySelectorAll("[data-i18n]");
  elements.forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const value = getTranslation(lang, key);

    if (el.tagName === "INPUT" && el.hasAttribute("placeholder")) {
      el.placeholder = value;
    } else {
      el.textContent = value;
    }
  });
}

import { steps } from './steps.js';
import { audioController } from './AudioController.js';

class CanvasRenderer {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    
    this.width = 0;
    this.height = 0;
    this.margin = 60; // Отступы от краев
    
    this.dotRadiusMap = {
      small: 8,
      medium: 14,
      large: 22
    };

    this.colorMap = {
      green: { base: '#34d399', glow: 'rgba(52, 211, 153, 0.5)' },
      yellow: { base: '#fbbf24', glow: 'rgba(251, 191, 36, 0.5)' },
      cyan: { base: '#22d3ee', glow: 'rgba(34, 211, 238, 0.5)' }
    };

    // Отслеживание смены направлений внутри шага
    this.lastStepIndex = -1;
    this.playedMidStepChime = false;

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    
    this.width = rect.width;
    this.height = rect.height;
    
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    
    this.ctx.scale(dpr, dpr);
    
    // Адаптивные отступы под мобильные устройства
    if (this.width < 500) {
      this.margin = 35;
    } else {
      this.margin = 60;
    }
  }

  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  draw(state) {
    this.clear();
    
    const step = steps[state.currentStepIndex];
    if (!step) return;

    if (this.lastStepIndex !== state.currentStepIndex) {
      this.lastStepIndex = state.currentStepIndex;
      this.playedMidStepChime = false;
    }

    const t = state.stepTimeElapsed / 1000; // в секундах
    const speed = state.dotSpeed === 'slow' ? 0.6 : 1.0;
    const t_adj = t * speed;

    const size = this.dotRadiusMap[state.dotSize] || 14;
    const colors = this.colorMap[state.dotColor] || this.colorMap.green;

    // В режиме калибровки рисуем рамку-ориентир и точку по центру
    if (state.currentScreen === 'calibration') {
      this.drawBoundaryGuide();
      this.drawOrb(this.width / 2, this.height / 2, size, colors.base, colors.glow);
      return;
    }

    if (state.currentScreen !== 'exercise') return;

    let x = this.width / 2;
    let y = this.height / 2;
    let shouldDraw = true;

    const xMin = this.margin;
    const xMax = this.width - this.margin;
    const yMin = this.margin;
    const yMax = this.height - this.margin;

    const rx = (xMax - xMin) / 2;
    const ry = (yMax - yMin) / 2;
    const xCenter = this.width / 2;
    const yCenter = this.height / 2;

    switch (step.type) {
      case 'static':
        shouldDraw = false;
        break;

      case 'vertical': {
        // Вертикаль с паузами 1 сек. Полный цикл = 8 сек
        const period = 8;
        const p = t_adj % period;
        if (p < 3) {
          const factor = p / 3;
          const eased = (1 - Math.cos(factor * Math.PI)) / 2;
          y = yMin + eased * (yMax - yMin);
        } else if (p < 4) {
          y = yMax;
        } else if (p < 7) {
          const factor = (p - 4) / 3;
          const eased = (1 - Math.cos(factor * Math.PI)) / 2;
          y = yMax - eased * (yMax - yMin);
        } else {
          y = yMin;
        }
        break;
      }

      case 'blink': {
        // Пульсация точки и волна в центре
        const pulse = Math.sin(t * Math.PI * 1.5);
        const pulseSize = size * (1 + 0.15 * pulse);
        const opacity = 0.2 + 0.15 * pulse;
        
        this.drawPulseRing(xCenter, yCenter, size * 2.5, colors.base, opacity);
        this.drawOrb(xCenter, yCenter, pulseSize, colors.base, colors.glow);
        shouldDraw = false;
        break;
      }

      case 'horizontal': {
        // Горизонталь с паузами 1 сек. Полный цикл = 8 сек
        const period = 8;
        const p = t_adj % period;
        if (p < 3) {
          const factor = p / 3;
          const eased = (1 - Math.cos(factor * Math.PI)) / 2;
          x = xMin + eased * (xMax - xMin);
        } else if (p < 4) {
          x = xMax;
        } else if (p < 7) {
          const factor = (p - 4) / 3;
          const eased = (1 - Math.cos(factor * Math.PI)) / 2;
          x = xMax - eased * (xMax - xMin);
        } else {
          x = xMin;
        }
        y = yCenter;
        break;
      }

      case 'diagonal': {
        // Диагонали: первая половина времени из Лево-Верх в Право-Низ, вторая — из Право-Верх в Лево-Низ
        const halfDuration = step.duration / 2; // 17.5 сек
        const isFirstHalf = t < halfDuration;

        if (!isFirstHalf && !this.playedMidStepChime) {
          audioController.playChime();
          this.playedMidStepChime = true;
        }

        const period = 6; // Цикл 6 секунд (2.5 сек движение, 0.5 сек пауза)
        const p = t_adj % period;
        let eased = 0;

        if (p < 2.5) {
          const factor = p / 2.5;
          eased = (1 - Math.cos(factor * Math.PI)) / 2;
        } else if (p < 3) {
          eased = 1;
        } else if (p < 5.5) {
          const factor = (p - 3) / 2.5;
          eased = 1 - (1 - Math.cos(factor * Math.PI)) / 2;
        } else {
          eased = 0;
        }

        if (isFirstHalf) {
          x = xMin + eased * (xMax - xMin);
          y = yMin + eased * (yMax - yMin);
        } else {
          x = xMax - eased * (xMax - xMin);
          y = yMin + eased * (yMax - yMin);
        }
        break;
      }

      case 'circle': {
        // Круг: первая половина по часовой стрелке, вторая — против
        const halfDuration = step.duration / 2; // 22.5 сек
        const isFirstHalf = t < halfDuration;

        if (!isFirstHalf && !this.playedMidStepChime) {
          audioController.playChime();
          this.playedMidStepChime = true;
        }

        const period = 8; // 8 секунд на полный оборот
        const angle = (2 * Math.PI * t_adj) / period;

        if (isFirstHalf) {
          x = xCenter + rx * Math.cos(angle - Math.PI / 2);
          y = yCenter + ry * Math.sin(angle - Math.PI / 2);
        } else {
          x = xCenter + rx * Math.cos(-angle - Math.PI / 2);
          y = yCenter + ry * Math.sin(-angle - Math.PI / 2);
        }
        break;
      }

      case 'final':
        shouldDraw = false;
        break;
    }

    if (shouldDraw) {
      this.drawOrb(x, y, size, colors.base, colors.glow);
    }
  }

  drawOrb(x, y, radius, baseColor, glowColor) {
    this.ctx.save();
    
    // Эффект светящегося объемного шара
    const grad = this.ctx.createRadialGradient(
      x - radius * 0.15, 
      y - radius * 0.15, 
      radius * 0.1, 
      x, 
      y, 
      radius * 2.5
    );
    
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.12, baseColor);
    grad.addColorStop(0.45, glowColor);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    this.ctx.fillStyle = grad;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius * 2.5, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.restore();
  }

  drawPulseRing(x, y, maxRadius, color, opacity) {
    this.ctx.save();
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 2;
    this.ctx.globalAlpha = opacity;
    this.ctx.beginPath();
    this.ctx.arc(x, y, maxRadius, 0, Math.PI * 2);
    this.ctx.stroke();
    this.ctx.restore();
  }

  drawBoundaryGuide() {
    this.ctx.save();
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    this.ctx.lineWidth = 1;
    this.ctx.setLineDash([5, 5]);
    
    // Отрисовка рамки калибровки
    this.ctx.strokeRect(
      this.margin, 
      this.margin, 
      this.width - 2 * this.margin, 
      this.height - 2 * this.margin
    );

    // Отрисовка центрального перекрестия
    const xc = this.width / 2;
    const yc = this.height / 2;
    this.ctx.beginPath();
    this.ctx.moveTo(xc - 15, yc);
    this.ctx.lineTo(xc + 15, yc);
    this.ctx.moveTo(xc, yc - 15);
    this.ctx.lineTo(xc, yc + 15);
    this.ctx.stroke();

    this.ctx.restore();
  }
}

export default CanvasRenderer;

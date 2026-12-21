import { steps } from './steps.js';
import { DOT_COLORS, DOT_RADIUS_BY_SIZE } from './settings.js';
import { getMotionPosition } from './motion.js';

class CanvasRenderer {
  constructor(canvasElement, onMidpoint = null) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    this.onMidpoint = onMidpoint;
    
    this.width = 0;
    this.height = 0;
    this.margin = 60; // Отступы от краев
    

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
    
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    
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

    const size = DOT_RADIUS_BY_SIZE[state.dotSize] || DOT_RADIUS_BY_SIZE.medium;
    const colors = DOT_COLORS[state.dotColor] || DOT_COLORS.green;

    // В режиме калибровки рисуем рамку-ориентир и точку по центру
    if (state.currentScreen === 'calibration') {
      this.drawBoundaryGuide();
      this.drawOrb(this.width / 2, this.height / 2, size, colors.base, colors.glow);
      return;
    }

    if (state.currentScreen !== 'exercise') return;

    let shouldDraw = true;
    let position = null;
    const xCenter = this.width / 2;
    const yCenter = this.height / 2;
    const bounds = {
      xMin: this.margin,
      xMax: this.width - this.margin,
      yMin: this.margin,
      yMax: this.height - this.margin
    };

    if (step.type === 'static' || step.type === 'final') {
      shouldDraw = false;
    } else if (step.type === 'blink') {
      const pulse = Math.sin(t * Math.PI * 1.5);
      const pulseSize = size * (1 + 0.15 * pulse);
      const opacity = 0.2 + 0.15 * pulse;

      this.drawPulseRing(xCenter, yCenter, size * 2.5, colors.base, opacity);
      this.drawOrb(xCenter, yCenter, pulseSize, colors.base, colors.glow);
      shouldDraw = false;
    } else {
      position = getMotionPosition(step.type, {
        elapsedSeconds: t,
        animatedSeconds: t_adj,
        duration: step.duration,
        bounds
      });

      if (!position) {
        shouldDraw = false;
      } else if (position.afterMidpoint && !this.playedMidStepChime) {
        if (this.onMidpoint) this.onMidpoint();
        this.playedMidStepChime = true;
      }
    }

    if (shouldDraw && position) {
      this.drawOrb(position.x, position.y, size, colors.base, colors.glow);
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

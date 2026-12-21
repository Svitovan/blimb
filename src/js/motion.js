function easeInOutSine(progress) {
  return (1 - Math.cos(progress * Math.PI)) / 2;
}

export function getMotionPosition(type, { elapsedSeconds, animatedSeconds, duration, bounds }) {
  const { xMin, xMax, yMin, yMax } = bounds;
  const xCenter = (xMin + xMax) / 2;
  const yCenter = (yMin + yMax) / 2;

  switch (type) {
    case 'vertical': {
      const phase = animatedSeconds % 8;
      let y;

      if (phase < 3) {
        y = yMin + easeInOutSine(phase / 3) * (yMax - yMin);
      } else if (phase < 4) {
        y = yMax;
      } else if (phase < 7) {
        y = yMax - easeInOutSine((phase - 4) / 3) * (yMax - yMin);
      } else {
        y = yMin;
      }

      return { x: xCenter, y };
    }

    case 'horizontal': {
      const phase = animatedSeconds % 8;
      let x;

      if (phase < 3) {
        x = xMin + easeInOutSine(phase / 3) * (xMax - xMin);
      } else if (phase < 4) {
        x = xMax;
      } else if (phase < 7) {
        x = xMax - easeInOutSine((phase - 4) / 3) * (xMax - xMin);
      } else {
        x = xMin;
      }

      return { x, y: yCenter };
    }

    case 'diagonal': {
      const isFirstHalf = elapsedSeconds < duration / 2;
      const phase = animatedSeconds % 6;
      let progress;

      if (phase < 2.5) {
        progress = easeInOutSine(phase / 2.5);
      } else if (phase < 3) {
        progress = 1;
      } else if (phase < 5.5) {
        progress = 1 - easeInOutSine((phase - 3) / 2.5);
      } else {
        progress = 0;
      }

      const xProgress = isFirstHalf ? progress : 1 - progress;
      return {
        x: xMin + xProgress * (xMax - xMin),
        y: yMin + progress * (yMax - yMin),
        afterMidpoint: !isFirstHalf
      };
    }

    case 'circle': {
      const isFirstHalf = elapsedSeconds < duration / 2;
      const radiusX = (xMax - xMin) / 2;
      const radiusY = (yMax - yMin) / 2;
      const angle = (2 * Math.PI * animatedSeconds) / 8;
      const direction = isFirstHalf ? 1 : -1;

      return {
        x: xCenter + radiusX * Math.cos(direction * angle - Math.PI / 2),
        y: yCenter + radiusY * Math.sin(direction * angle - Math.PI / 2),
        afterMidpoint: !isFirstHalf
      };
    }

    default:
      return null;
  }
}

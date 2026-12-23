import { Text } from 'pixi.js';
import { settings } from '../settings';

export function createLabel(text, fontSize) {
  return new Text({
    text,
    anchor: 0.5,
    style: {
      fontFamily: settings.texts.font,
      fontSize,
      fontWeight: '900',
      fill: settings.colors.text,
      stroke: { color: settings.colors.textOutline, width: fontSize / 7, join: 'round' },
    },
  });
}

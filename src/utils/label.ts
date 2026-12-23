import { Text } from 'pixi.js';
import { config } from '../config';

export function createLabel(text: string, fontSize: number): Text {
  return new Text({
    text,
    anchor: 0.5,
    style: {
      fontFamily: config.texts.font,
      fontSize,
      fontWeight: '900',
      fill: config.colors.text,
      stroke: { color: config.colors.textOutline, width: fontSize / 7, join: 'round' },
    },
  });
}

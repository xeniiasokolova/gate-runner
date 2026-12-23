import { sound } from '../core/sound';

const SPEAKER = '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"></path>';
const WAVES = '<path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"></path>';
const CROSS = '<path d="M16.5 9.5l5 5M21.5 9.5l-5 5"></path>';

/**
 * The button is an HTML element above the canvas,
 * so a tap on it never starts the game or moves the crowd.
 */
export function setupSoundButton(button) {
  const draw = () => {
    button.innerHTML = `<svg viewBox="0 0 24 24">${SPEAKER}${sound.muted ? CROSS : WAVES}</svg>`;
    button.setAttribute('aria-label', sound.muted ? 'Turn sound on' : 'Turn sound off');
  };

  button.addEventListener('click', () => {
    sound.setMuted(!sound.muted);
    draw();
  });
  draw();
}

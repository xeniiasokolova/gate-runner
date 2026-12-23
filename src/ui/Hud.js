import logoImage from '../../assets/images/logo.webp';
import { settings } from '../settings';
import { sound } from '../core/sound';
import { version } from '../core/version';
import { setupSoundButton } from './soundButton';

/**
 * Logo, sound and "play now" buttons in the corners of the screen.
 * They are HTML elements above the canvas, so a tap on them never moves the crowd.
 */
export class Hud {
  constructor(onPlay) {
    this.logo = document.querySelector('#logo');
    this.playButton = document.querySelector('#play');

    this.logo.src = logoImage;
    this.logo.alt = settings.texts.title;

    const { ctaButton, ctaButtonEdge } = settings.colors;
    this.playButton.textContent = settings.texts.cta;
    this.playButton.style.fontFamily = settings.texts.font;
    this.playButton.style.setProperty('--cta', ctaButton);
    this.playButton.style.setProperty('--cta-edge', ctaButtonEdge);
    this.playButton.addEventListener('click', () => {
      sound.play('click');
      onPlay();
    });

    setupSoundButton(document.querySelector('#sound'));
  }

  /** The packshot has its own logo and button, only the sound button stays there. */
  setGameMode(isGame) {
    this.logo.hidden = !isGame;
    this.playButton.hidden = !isGame || !version.playButton;
  }
}

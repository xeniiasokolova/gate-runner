import logoImage from '../../assets/images/logo.webp';
import { settings } from '../settings';
import { sound } from '../core/sound';
import { version } from '../core/version';
import { setupSoundButton } from './soundButton';

/**
 * Logo with the "play now" button under it and the sound button.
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

  /** Before the first tap: ad networks do not let it open the store. */
  showStart() {
    this.logo.hidden = false;
    this.playButton.hidden = true;
  }

  showGame() {
    this.playButton.hidden = !version.playButton;
  }

  /** The packshot has its own logo and button, only the sound button stays there. */
  showPackshot() {
    this.logo.hidden = true;
    this.playButton.hidden = true;
  }
}

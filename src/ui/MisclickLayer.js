/** Invisible layer: the first tap anywhere on the screen calls onTap. */
export class MisclickLayer {
  constructor() {
    this.element = document.querySelector('#misclick');
    this.element.addEventListener('click', () => this.tap());
  }

  get active() {
    return !this.element.hidden;
  }

  show(onTap) {
    this.onTap = onTap;
    this.element.hidden = false;
  }

  tap() {
    this.element.hidden = true;
    this.onTap();
  }
}

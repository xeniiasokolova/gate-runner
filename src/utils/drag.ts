import type { Container } from 'pixi.js';

type DragHandlers = {
  onPress: () => void;
  /** Horizontal distance since the previous event, in logical units. */
  onDrag: (deltaX: number) => void;
};

/** The movement is relative, so the finger can start anywhere on the screen. */
export function setupDrag(canvas: HTMLCanvasElement, root: Container, handlers: DragHandlers): void {
  let activePointer: number | null = null;
  let lastX = 0;

  canvas.addEventListener('pointerdown', (event) => {
    // Ignore extra fingers while one is already dragging.
    if (activePointer !== null) return;
    activePointer = event.pointerId;
    lastX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
    handlers.onPress();
  });

  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerId !== activePointer) return;
    handlers.onDrag((event.clientX - lastX) / root.scale.x);
    lastX = event.clientX;
  });

  const release = (event: PointerEvent) => {
    if (event.pointerId === activePointer) activePointer = null;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
}

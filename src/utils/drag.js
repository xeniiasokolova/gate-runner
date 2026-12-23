/** The movement is relative, so the finger can start anywhere on the screen. */
export function setupDrag(canvas, root, handlers) {
  let activePointer = null;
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

  const release = (event) => {
    if (event.pointerId === activePointer) activePointer = null;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
}

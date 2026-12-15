import type { InputState } from './engine';

/** Keyboard (arrows / A-D) + pointer/touch steering. */
export function attachInput(canvas: HTMLCanvasElement, logicalWidth: number): InputState {
  const input: InputState = { left: false, right: false, pointerX: null };
  const set = (e: KeyboardEvent, down: boolean) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') input.left = down;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') input.right = down;
  };
  window.addEventListener('keydown', (e) => {
    set(e, true);
    input.pointerX = null;
  });
  window.addEventListener('keyup', (e) => set(e, false));

  const toLogical = (clientX: number) => {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * logicalWidth;
  };
  canvas.addEventListener('pointerdown', (e) => (input.pointerX = toLogical(e.clientX)));
  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons > 0 || e.pointerType === 'touch') input.pointerX = toLogical(e.clientX);
  });
  canvas.addEventListener('pointerup', () => (input.pointerX = null));
  canvas.addEventListener('pointerleave', () => (input.pointerX = null));
  return input;
}

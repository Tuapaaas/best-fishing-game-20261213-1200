// Keyboard + mouse, unified into one small state object the world reads.
// "action" is Space or the mouse button — hold to charge/reel, tap to hook.
// Pressed edges are collected per frame and cleared by the main loop.

export function createInput(canvas, toLogical) {
  const input = {
    held: false,          // action currently down
    pressed: false,       // action went down this frame
    released: false,      // action went up this frame
    mouse: { x: 640, y: 400, down: false, clicked: false },
    keys: new Set(),      // keys pressed this frame (lowercase)
    anyKey: false,
  };

  const setHeld = (down) => {
    if (down && !input.held) input.pressed = true;
    if (!down && input.held) input.released = true;
    input.held = down;
  };

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    if (!e.repeat) {
      input.keys.add(k === ' ' ? 'space' : k);
      input.anyKey = true;
    }
    if (k === ' ') setHeld(true);
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === ' ') setHeld(false);
  });

  canvas.addEventListener('pointermove', (e) => {
    const p = toLogical(e.clientX, e.clientY);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toLogical(e.clientX, e.clientY);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.down = true;
    input.mouse.clicked = true;
    input.anyKey = true;
    setHeld(true);
  });
  window.addEventListener('pointerup', () => {
    input.mouse.down = false;
    if (!input.keys.has('space')) setHeld(false);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  input.endFrame = () => {
    input.pressed = false;
    input.released = false;
    input.mouse.clicked = false;
    input.keys.clear();
    input.anyKey = false;
  };
  return input;
}

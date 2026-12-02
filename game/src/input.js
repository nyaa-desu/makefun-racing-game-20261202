// Keyboard and mouse: arrows/WASD to drive, Shift to drift, Space for nitro, P to pause,
// Enter/Space/click to confirm. The renderer asks for click targets (track cards, buttons),
// so the mouse works on the title and results screens too.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ShiftLeft: 'drift', ShiftRight: 'drift',
  Space: 'nitro',
  Enter: 'confirm',
  KeyP: 'pause',
  Escape: 'pause',
};

export function createInput(canvas) {
  const held = new Set();
  const queue = [];
  let click = null;

  function onKeyDown(event) {
    const action = KEYMAP[event.code];
    if (action === undefined) return;
    if (action === 'nitro' || action === 'confirm' || action === 'pause') event.preventDefault();
    if (!event.repeat) {
      held.add(action);
      if (action === 'confirm') queue.push(ACTION_CONFIRM);
      if (action === 'pause') queue.push(ACTION_PAUSE);
    }
  }

  function onKeyUp(event) {
    const action = KEYMAP[event.code];
    if (action !== undefined) held.delete(action);
  }

  function onMouse(event) {
    const rect = canvas.getBoundingClientRect();
    click = {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
    queue.push(ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouse);

  /** This frame's driving input, from whatever keys are held. */
  function drive() {
    return {
      throttle: held.has('up') ? 1 : 0,
      brake: held.has('down'),
      steer: (held.has('left') ? -1 : 0) + (held.has('right') ? 1 : 0),
      drift: held.has('drift'),
      nitro: held.has('nitro'),
    };
  }

  /** Actions pressed since the last call (confirm, pause), as a bitmask. */
  function takeActions() {
    let mask = 0;
    while (queue.length > 0) mask |= queue.shift();
    return mask;
  }

  /** Whether a driving key is held right now ('up', 'down', 'left', 'right', 'drift', 'nitro'). */
  function isHeld(action) {
    return held.has(action);
  }

  /** The last mouse click in canvas pixels, or null; consumed on read. */
  function takeClick() {
    const c = click;
    click = null;
    return c;
  }

  return { drive, takeActions, takeClick, isHeld };
}

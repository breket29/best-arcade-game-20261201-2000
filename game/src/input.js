// Keyboard and mouse input. Arrows/WASD steer, Space fires, P pauses,
// M mutes, Enter/Space/click confirms. The ship also eases toward the
// mouse when the mouse has moved recently, so both controls feel alive.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_FIRE = 4;
export const ACTION_MUTE = 8;

const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'fire',
  Enter: 'confirm',
  KeyP: 'pause',
  Escape: 'pause',
  KeyM: 'mute',
};

export function createInput(canvas) {
  const held = { left: false, right: false, up: false, down: false, fire: false };
  let queued = 0;
  let mouseX = null;
  let mouseY = null;
  let mouseFresh = 0;
  let clicked = false;

  function onKeyDown(event) {
    const name = KEYMAP[event.code];
    if (name === undefined) return;
    event.preventDefault();
    if (event.repeat) return;
    if (name === 'confirm') queued |= ACTION_CONFIRM;
    else if (name === 'pause') queued |= ACTION_PAUSE;
    else if (name === 'mute') queued |= ACTION_MUTE;
    else if (name === 'fire') {
      held.fire = true;
      queued |= ACTION_FIRE;
      // Space also confirms: it starts the game from the title and
      // restarts it from game over (in play it only fires).
      queued |= ACTION_CONFIRM;
    } else held[name] = true;
  }

  function onKeyUp(event) {
    const name = KEYMAP[event.code];
    if (name === undefined) return;
    if (name === 'fire') held.fire = false;
    else if (held[name] !== undefined) held[name] = false;
  }

  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    mouseFresh = 0.6;
  }

  function onMouseDown(event) {
    onMouseMove(event);
    clicked = true;
    queued |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);

  return {
    // Normalised steering vector from the held keys, or null when idle.
    direction() {
      const x = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      const y = (held.down ? 1 : 0) - (held.up ? 1 : 0);
      if (x === 0 && y === 0) return null;
      const len = Math.hypot(x, y);
      return { x: x / len, y: y / len };
    },
    firing() {
      return held.fire;
    },
    // Where the mouse wants the ship, while the mouse is fresh; null otherwise.
    mouseTarget(dt) {
      mouseFresh = Math.max(0, mouseFresh - dt);
      if (mouseX === null || mouseFresh <= 0) return null;
      return { x: mouseX, y: mouseY };
    },
    wasClicked() {
      const was = clicked;
      clicked = false;
      return was;
    },
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
  };
}

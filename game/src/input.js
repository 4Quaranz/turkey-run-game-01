// Gobble Run — keyboard and mouse input. One job: turn keys and pointer
// actions into the game's three verbs (jump, duck, confirm) and report
// clicks on named screen buttons, nothing else.
export function createInput(canvas) {
  const input = {
    jumpQueued: false, // consumed once by the next game tick
    duckHeld: false,
    pauseQueued: false,
    restartQueued: false,
    confirmQueued: false,
    muteQueued: false,
    pointerX: 0,
    pointerY: 0,
    pointerDown: false,
    clicked: null, // { x, y } of the last click, consumed by the screens
  };

  const jumpKeys = new Set(['Space', 'ArrowUp', 'KeyW']);
  const duckKeys = new Set(['ArrowDown', 'KeyS']);

  function onKeyDown(event) {
    if (jumpKeys.has(event.code)) {
      input.jumpQueued = true;
      event.preventDefault();
    } else if (duckKeys.has(event.code)) {
      input.duckHeld = true;
      event.preventDefault();
    } else if (event.code === 'KeyP') {
      input.pauseQueued = true;
    } else if (event.code === 'KeyR') {
      input.restartQueued = true;
    } else if (event.code === 'Enter') {
      input.confirmQueued = true;
    } else if (event.code === 'KeyM') {
      input.muteQueued = true;
    }
  }

  function onKeyUp(event) {
    if (duckKeys.has(event.code)) input.duckHeld = false;
  }

  function trackPointer(event) {
    const rect = canvas.getBoundingClientRect();
    input.pointerX = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.pointerY = (event.clientY - rect.top) * (canvas.height / rect.height);
  }

  function onPointerDown(event) {
    trackPointer(event);
    input.pointerDown = true;
    // Clicking the field jumps; holding the pointer down ducks.
    input.jumpQueued = true;
    input.clicked = { x: input.pointerX, y: input.pointerY };
  }

  function onPointerUp() {
    input.pointerDown = false;
  }

  function onPointerMove(event) {
    trackPointer(event);
    // Sliding the pointer to the bottom of the screen ducks.
    input.duckHeld = input.pointerDown && input.pointerY > canvas.height - 90;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointermove', onPointerMove);

  input.consumeJump = () => {
    const queued = input.jumpQueued;
    input.jumpQueued = false;
    return queued;
  };
  input.consumeClick = () => {
    const click = input.clicked;
    input.clicked = null;
    return click;
  };
  input.consume = (name) => {
    const key = `${name}Queued`;
    const queued = input[key];
    input[key] = false;
    return queued;
  };
  return input;
}

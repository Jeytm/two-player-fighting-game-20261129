// Ember Clash — input.js
// One job: keyboard and mouse state. The game loop asks this module what
// each player is holding and what was just pressed; it never moves a
// fighter itself. Mouse clicks are reported as canvas coordinates so the
// menus (buttons, fighter cards) can answer them.

export function createInput(canvas) {
  const held = new Set(); // codes currently down
  const pressed = new Set(); // codes pressed since the last consume()
  const clicks = []; // {x, y} canvas-space clicks since the last consume()
  let anyKey = false;
  let mousePos = { x: -1, y: -1 }; // last mouse position, canvas space

  function toCanvas(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    // Keep the page from scrolling on arrows / space while fighting.
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    held.add(event.code);
    anyKey = true;
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });
  window.addEventListener('blur', () => {
    held.clear();
  });
  canvas.addEventListener('mousedown', (event) => {
    clicks.push(toCanvas(event.clientX, event.clientY));
  });
  canvas.addEventListener('mousemove', (event) => {
    mousePos = toCanvas(event.clientX, event.clientY);
  });

  return {
    isHeld(code) {
      return held.has(code);
    },
    // True once for the frame the key went down; consumed by the loop.
    wasPressed(code) {
      return pressed.has(code);
    },
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    mousePos() {
      return mousePos;
    },
    takeAnyKey() {
      const had = anyKey;
      anyKey = false;
      return had;
    },
    endFrame() {
      pressed.clear();
    },
  };
}

// A point-in-rect test for menu buttons, shared by main.js and render.js.
export function insideRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

// Small, shared wrapper for standard browser gamepads (Xbox / PlayStation / generic USB).
const GamepadSupport = {
  pad(scene) {
    const phaserPad = scene.input.gamepad && scene.input.gamepad.getPad(0);
    if (phaserPad) return phaserPad;
    // Fallback for pads connected after the game has loaded.
    return navigator.getGamepads ? Array.from(navigator.getGamepads()).find(Boolean) : null;
  },
  button(pad, index) { return !!(pad && pad.buttons[index] && pad.buttons[index].pressed); },
  axis(pad, index) {
    if (!pad || !pad.axes[index]) return 0;
    const axis = pad.axes[index];
    return typeof axis.getValue === 'function' ? axis.getValue() : Number(axis) || 0;
  },
  left(pad) { return this.button(pad, 14) || this.axis(pad, 0) < -0.45; },
  right(pad) { return this.button(pad, 15) || this.axis(pad, 0) > 0.45; },
  up(pad) { return this.button(pad, 12) || this.axis(pad, 1) < -0.45; },
  down(pad) { return this.button(pad, 13) || this.axis(pad, 1) > 0.45; },
  just(scene, name, down) {
    scene._gamepadEdges = scene._gamepadEdges || {};
    const previous = !!scene._gamepadEdges[name]; scene._gamepadEdges[name] = down;
    return down && !previous;
  },
};

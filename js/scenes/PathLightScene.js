class PathLightScene extends Phaser.Scene {
  constructor() { super('PathLightScene'); }

  preload() {
    const base = 'sprites/new_pablo/PNG/PNG%20Sequences/';
    for (let i = 0; i < 18; i++) {
      const n = String(i).padStart(3, '0');
      this.load.image(`pl-pablo-idle-${n}`, `${base}Idle%20Blinking/0_Valkyrie_Idle%20Blinking_${n}.png`);
    }
    for (let i = 0; i < 24; i++) {
      const n = String(i).padStart(3, '0');
      this.load.image(`pl-pablo-walk-${n}`, `${base}Walking/0_Valkyrie_Walking_${n}.png`);
    }
  }

  create() {
    this._state = 'choosing'; this._attempt = 0; this._pathWidth = 49; this._speed = 155; this._difficulty = null;
    this._lightActive = false; this._lightCharge = false;
    this._initialRevealDuration = 2500; this._abilityStartDuration = 1600;
    this._abilityDecayPerFall = 220; this._abilityMinimumDuration = 600;
    if (!this.anims.exists('pl-pablo-idle')) this.anims.create({ key: 'pl-pablo-idle', frames: Array.from({ length: 18 }, (_, i) => ({ key: `pl-pablo-idle-${String(i).padStart(3, '0')}` })), frameRate: 10, repeat: -1 });
    if (!this.anims.exists('pl-pablo-walk')) this.anims.create({ key: 'pl-pablo-walk', frames: Array.from({ length: 24 }, (_, i) => ({ key: `pl-pablo-walk-${String(i).padStart(3, '0')}` })), frameRate: 12, repeat: -1 });
    this._buildBackground(); this._buildHud(); this._buildCompletionPanel(); this._buildEscape();
    this._cursors = this.input.keyboard.createCursorKeys();
    this._keys = this.input.keyboard.addKeys({ W: Phaser.Input.Keyboard.KeyCodes.W, A: Phaser.Input.Keyboard.KeyCodes.A, S: Phaser.Input.Keyboard.KeyCodes.S, D: Phaser.Input.Keyboard.KeyCodes.D, L: Phaser.Input.Keyboard.KeyCodes.L });
    this._buildDifficultySelect();
    this.cameras.main.fadeIn(400, 0, 0, 0);
  }

  _buildBackground() {
    const g = this.add.graphics();
    g.fillStyle(0x060815, 1).fillRect(0, 0, 800, 600).fillStyle(0x10152d, 1);
    for (let i = 0; i < 70; i++) g.fillCircle(Phaser.Math.Between(0, 800), Phaser.Math.Between(0, 600), Phaser.Math.FloatBetween(0.4, 1.3));
    g.lineStyle(1, 0x303960, 0.45).strokeRoundedRect(58, 92, 684, 446, 12);
  }

  _buildHud() {
    this.add.text(400, 22, 'LÁMPARA A MIS PIES', { fontSize: '18px', fontFamily: 'Georgia, serif', fontStyle: 'bold', color: '#dcc573', letterSpacing: 2 }).setOrigin(0.5);
    this._instruction = this.add.text(400, 50, '', { fontSize: '13px', fontFamily: 'Georgia, serif', color: '#a7acc7', fontStyle: 'italic' }).setOrigin(0.5);
    this._attemptText = this.add.text(76, 105, '', { fontSize: '11px', fontFamily: 'Georgia, serif', color: '#66709c', letterSpacing: 1 }).setDepth(20);
    const record = GameRecords.get('path-light');
    this._recordText = this.add.text(724, 105, `RÉCORD: ${record == null ? '—' : `${record} intento${record === 1 ? '' : 's'}`}`, { fontSize: '11px', fontFamily: 'Georgia, serif', color: '#aebcdd' }).setOrigin(1, 0).setDepth(20);
    this._feedback = this.add.text(400, 560, '', { fontSize: '14px', fontFamily: 'Georgia, serif', color: '#dfb06b', fontStyle: 'bold' }).setOrigin(0.5).setAlpha(0).setDepth(20);
    this._lightButton = this.add.text(630, 560, '✦ ILUMINAR', { fontSize: '12px', fontFamily: 'Georgia, serif', fontStyle: 'bold', color: '#ffe58d', stroke: '#172235', strokeThickness: 3 }).setOrigin(0.5).setDepth(21).setInteractive({ useHandCursor: true });
    this._lightButton.on('pointerdown', () => this._useLight());
    this.add.text(400, 582, 'PLAY: stick/cruceta mover · ✕ iluminar', { fontSize: '11px', fontFamily: 'Georgia, serif', color: '#a7b9df' }).setOrigin(0.5).setDepth(21);
  }

  _buildDifficultySelect() {
    const c = this.add.container(0, 0).setDepth(40);
    c.add(this.add.graphics().fillStyle(0x000000, 0.72).fillRect(0, 0, 800, 600));
    c.add(this.add.graphics().fillStyle(0x0b1024, 1).fillRoundedRect(145, 155, 510, 270, 16).lineStyle(1, 0x655d9e, 1).strokeRoundedRect(145, 155, 510, 270, 16));
    c.add(this.add.text(400, 190, 'CAMINO DE LUZ', { fontSize: '22px', fontFamily: 'Georgia, serif', fontStyle: 'bold', color: '#dfcd7b', letterSpacing: 2 }).setOrigin(0.5));
    c.add(this.add.text(400, 222, 'Memoriza el camino iluminado. Cuando se apague, síguelo.\nPresiona ✦ ILUMINAR (o ✕) para encender la lámpara de nuevo.', { fontSize: '13px', fontFamily: 'Georgia, serif', color: '#c0c8e0', align: 'center', lineSpacing: 5 }).setOrigin(0.5));
    this._difficultyZones = []; this._difficultyOptions = []; this._gamepadDifficulty = 0;
    this._diffFocusGfx = this.add.graphics().setDepth(43);
    [
      { id: 'easy', x: 275, title: 'FÁCIL', body: 'El mismo camino\nse conserva al caer.', fill: 0x173c2b, border: 0x58a878 },
      { id: 'hard', x: 525, title: 'DIFÍCIL', body: 'Cada caída genera\nun camino nuevo.', fill: 0x3c1b27, border: 0xc36b80 },
    ].forEach(option => {
      const b = this.add.graphics().setDepth(41).fillStyle(option.fill, 1).fillRoundedRect(option.x - 105, 270, 210, 105, 10).lineStyle(1, option.border, 1).strokeRoundedRect(option.x - 105, 270, 210, 105, 10);
      const title = this.add.text(option.x, 296, option.title, { fontSize: '18px', fontFamily: 'Georgia, serif', fontStyle: 'bold', color: '#f0df9a' }).setOrigin(0.5).setDepth(42);
      const body = this.add.text(option.x, 339, option.body, { fontSize: '13px', fontFamily: 'Georgia, serif', color: '#c0c8df', align: 'center', lineSpacing: 4 }).setOrigin(0.5).setDepth(42);
      const zone = this.add.zone(option.x, 322, 210, 105).setInteractive({ useHandCursor: true }).setDepth(43);
      zone.on('pointerover', () => b.setAlpha(0.82));
      zone.on('pointerout', () => b.setAlpha(1));
      zone.on('pointerdown', () => this._chooseDifficulty(option.id));
      this._difficultyZones.push(zone); this._difficultyOptions.push({ option, b, title }); c.add([b, title, body]);
    });
    this._difficultyPanel = c;
    c.add(this.add.text(400, 397, 'PLAY: cruceta ←/→ elegir · ✕ u OPTIONS confirmar', { fontSize: '11px', fontFamily: 'Georgia, serif', color: '#b9c8e8' }).setOrigin(0.5));
    this._focusDifficulty();
  }

  _chooseDifficulty(difficulty) {
    if (this._difficulty) return;
    this._difficulty = difficulty;
    // The controller focus outline is not a child of the panel container, so it
    // must be removed explicitly. Otherwise it remains over the entire game.
    if (this._diffFocusGfx) { this._diffFocusGfx.destroy(); this._diffFocusGfx = null; }
    this._difficultyZones.forEach(zone => zone.destroy());
    this._difficultyZones = []; this._difficultyOptions = [];
    if (this._difficultyPanel) { this._difficultyPanel.destroy(true); this._difficultyPanel = null; }
    this._startAttempt();
  }

  _focusDifficulty() {
    this._difficultyOptions.forEach((item, index) => {
      const selected = index === this._gamepadDifficulty;
      item.b.setAlpha(selected ? 1 : 0.55); item.title.setColor(selected ? '#fff0a7' : '#f0df9a');
    });
    if (this._diffFocusGfx) {
      this._diffFocusGfx.clear();
      const ox = this._difficultyOptions[this._gamepadDifficulty].option.x;
      this._diffFocusGfx.lineStyle(7, 0xffd700, 0.2).strokeRoundedRect(ox - 105, 270, 210, 105, 10);
      this._diffFocusGfx.lineStyle(2, 0xffd700, 0.9).strokeRoundedRect(ox - 105, 270, 210, 105, 10);
    }
  }

  _generateRoute() {
    const ys = [6];
    for (let i = 0; i < 4; i++) {
      const forbidden = [ys[ys.length - 1]];
      if (i === 3) forbidden.push(1);
      ys.push(Phaser.Utils.Array.GetRandom([1, 2, 3, 4, 5, 6, 7].filter(y => !forbidden.includes(y))));
    }
    ys.push(1);
    const xs = [0, 2, 4, 6, 8, 10];
    this._route = [{ x: xs[0], y: ys[0] }];
    for (let i = 1; i < xs.length; i++) this._route.push({ x: xs[i], y: ys[i - 1] }, { x: xs[i], y: ys[i] });
    this._route = this._route.map(p => ({ x: 100 + p.x * 60, y: 105 + p.y * 52 }));
  }

  _startAttempt() {
    this._attempt++; this._state = 'revealing'; this._lightActive = false; this._lightCharge = true;
    this._lightButton.setColor('#ffe58d').setInteractive({ useHandCursor: true });
    if (this._difficulty === 'hard' || !this._route) this._generateRoute();
    [this._pathGfx, this._goal, this._pablo, this._darkness, this._lightMask].forEach(o => { if (o) o.destroy(); });
    this._pathGfx = this.add.graphics(); this._drawPath(true);
    const start = this._route[0], end = this._route[this._route.length - 1];
    this._drawPresence(end.x, end.y);
    this._pablo = this.add.sprite(start.x, start.y - 10, 'pl-pablo-idle-000').setScale(0.1).setDepth(12).play('pl-pablo-idle');
    this._createDarkness(); this._darkness.setVisible(false);
    this._instruction.setText('Observa el camino. La luz se apagará pronto…').setColor('#d9c679');
    this._attemptText.setText(`${this._difficulty === 'easy' ? 'FÁCIL' : 'DIFÍCIL'} · INTENTO ${this._attempt}`);
    this.time.delayedCall(this._initialRevealDuration, () => {
      if (this._state !== 'revealing') return;
      this._state = 'playing'; this._drawPath(false); this._darkness.setVisible(true);
      this._instruction.setText('WASD o flechas · Sigue la ruta que recuerdes').setColor('#8991b4');
    });
  }

  _drawPath(revealed) {
    // After the memorization phase the route is entirely hidden; only Pedro's light remains.
    if (!revealed) {
      this._pathGfx.clear();
      return;
    }
    const c = 0xe4c654, a = 1;
    this._pathGfx.clear().lineStyle(this._pathWidth + 8, revealed ? 0x8d7421 : 0x111827, revealed ? 0.28 : 0.75);
    for (let i = 1; i < this._route.length; i++) this._pathGfx.lineBetween(this._route[i - 1].x, this._route[i - 1].y, this._route[i].x, this._route[i].y);
    this._pathGfx.lineStyle(this._pathWidth, c, a);
    for (let i = 1; i < this._route.length; i++) this._pathGfx.lineBetween(this._route[i - 1].x, this._route[i - 1].y, this._route[i].x, this._route[i].y);
    this._pathGfx.fillStyle(revealed ? 0xffeea0 : 0x394564, a);
    this._route.forEach(p => this._pathGfx.fillCircle(p.x, p.y, this._pathWidth / 2));
  }

  _drawPresence(x, y) {
    const g = this.add.graphics().setDepth(5);
    for (let r = 42; r >= 10; r -= 8) g.fillStyle(0xffe99a, 0.04 + (42 - r) * 0.006).fillCircle(x, y, r);
    g.fillStyle(0xfff8d2, 0.92).fillCircle(x, y, 11).fillStyle(0xffffff, 1).fillCircle(x, y, 5);
    this._goal = g;
  }

  _createDarkness() {
    this._darkness = this.add.graphics().setDepth(9).fillStyle(0x000000, 0.93).fillRect(0, 76, 800, 524);
    this._lightMask = this.make.graphics({ x: 0, y: 0, add: false }).fillStyle(0xffffff).fillCircle(this._pablo.x, this._pablo.y, 76);
    const mask = this._lightMask.createGeometryMask();
    mask.invertAlpha = true;
    this._darkness.setMask(mask);
  }

  _updateLight() { this._lightMask.clear().fillStyle(0xffffff).fillCircle(this._pablo.x, this._pablo.y, 76); }

  _useLight() {
    if (this._state !== 'playing' || !this._lightCharge || this._lightActive) return;
    this._lightCharge = false; this._lightActive = true;
    const duration = Math.max(this._abilityMinimumDuration, this._abilityStartDuration - (this._attempt - 1) * this._abilityDecayPerFall);
    this._darkness.setVisible(false); this._drawPath(true);
    this._instruction.setText(`Camino iluminado: ${(duration / 1000).toFixed(1)} s`).setColor('#ffe58d');
    this._lightButton.setColor('#61728b').disableInteractive();
    this.time.delayedCall(duration, () => {
      if (this._state !== 'playing') return;
      this._lightActive = false; this._darkness.setVisible(true); this._drawPath(false);
      this._instruction.setText('Sigue el camino; recuperarás luz tras una caída').setColor('#8991b4');
    });
  }

  _isOnPath(x, y) {
    const r = this._pathWidth / 2 + 2;
    for (let i = 1; i < this._route.length; i++) {
      const a = this._route[i - 1], b = this._route[i], dx = b.x - a.x, dy = b.y - a.y;
      const t = Phaser.Math.Clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
      if (Phaser.Math.Distance.Between(x, y, a.x + dx * t, a.y + dy * t) <= r) return true;
    }
    return false;
  }

  update(time, delta) {
    const pad = GamepadSupport.pad(this);
    if (this._abandonModal) {
      if (GamepadSupport.just(this, 'ab-yes', GamepadSupport.button(pad, 0))) { closeAbandonConfirm(this); this._returnToMenu(); }
      if (GamepadSupport.just(this, 'ab-no', GamepadSupport.button(pad, 1))) closeAbandonConfirm(this);
      return;
    }
    if (this._state === 'playing' && GamepadSupport.just(this, 'ab-open', GamepadSupport.button(pad, 1))) {
      showAbandonConfirm(this, '¿Abandonar y volver al menú?', () => this._returnToMenu());
      return;
    }
    if (this._state === 'choosing') {
      if (GamepadSupport.just(this, 'path-choice-left', GamepadSupport.left(pad))) { this._gamepadDifficulty = 0; this._focusDifficulty(); }
      if (GamepadSupport.just(this, 'path-choice-right', GamepadSupport.right(pad))) { this._gamepadDifficulty = 1; this._focusDifficulty(); }
      if (GamepadSupport.just(this, 'path-choice-confirm', GamepadSupport.button(pad, 0) || GamepadSupport.button(pad, 9))) this._chooseDifficulty(this._difficultyOptions[this._gamepadDifficulty].option.id);
      return;
    }
    if (this._state === 'won') {
      if (GamepadSupport.just(this, 'path-end', GamepadSupport.button(pad, 0) || GamepadSupport.button(pad, 9))) this._returnToMenu();
      return;
    }
    if (this._state !== 'playing') return;
    if (Phaser.Input.Keyboard.JustDown(this._keys.L) || GamepadSupport.just(this, 'path-light', GamepadSupport.button(pad, 0))) this._useLight();
    let dx = 0, dy = 0;
    if (this._cursors.left.isDown || this._keys.A.isDown || GamepadSupport.left(pad)) dx--; if (this._cursors.right.isDown || this._keys.D.isDown || GamepadSupport.right(pad)) dx++;
    if (this._cursors.up.isDown || this._keys.W.isDown || GamepadSupport.up(pad)) dy--; if (this._cursors.down.isDown || this._keys.S.isDown || GamepadSupport.down(pad)) dy++;
    if (!this._lightActive && (dx || dy)) {
      const l = Math.hypot(dx, dy);
      this._pablo.x += dx / l * this._speed * delta / 1000;
      this._pablo.y += dy / l * this._speed * delta / 1000;
      this._pablo.setFlipX(dx < 0);
      if (this._pablo.anims.currentAnim.key !== 'pl-pablo-walk') this._pablo.play('pl-pablo-walk');
    } else if (this._pablo.anims.currentAnim.key !== 'pl-pablo-idle') {
      this._pablo.play('pl-pablo-idle');
    }
    this._updateLight();
    if (!this._isOnPath(this._pablo.x, this._pablo.y + 10)) return this._fail();
    const end = this._route[this._route.length - 1];
    if (Phaser.Math.Distance.Between(this._pablo.x, this._pablo.y, end.x, end.y) < 28) this._win();
  }

  _fail() {
    if (this._state !== 'playing') return;
    this._state = 'failed'; this.cameras.main.shake(180, 0.01);
    this._feedback.setText('La oscuridad te hizo perder el camino…').setColor('#d56b6b').setAlpha(1);
    this.time.delayedCall(950, () => { this._feedback.setAlpha(0); this._startAttempt(); });
  }

  _buildCompletionPanel() {
    const c = this.add.container(0, 0).setDepth(30).setVisible(false);
    c.add(this.add.graphics().fillStyle(0x000000, 0.76).fillRect(0, 0, 800, 600));
    c.add(this.add.graphics().fillStyle(0x0b1024, 1).fillRoundedRect(150, 135, 500, 330, 16).lineStyle(1, 0x655d9e, 1).strokeRoundedRect(150, 135, 500, 330, 16));
    c.add(this.add.text(400, 181, 'DESAFÍO COMPLETADO', { fontSize: '22px', fontFamily: 'Georgia, serif', fontStyle: 'bold', color: '#dfcd7b', letterSpacing: 2 }).setOrigin(0.5));
    c.add(this.add.text(400, 258, 'Salmos 119:105', { fontSize: '20px', fontFamily: 'Georgia, serif', color: '#7fd383' }).setOrigin(0.5));
    c.add(this.add.text(400, 314, '“Lámpara es a mis pies tu palabra,\ny lumbrera a mi camino.”', { fontSize: '15px', fontFamily: 'Georgia, serif', fontStyle: 'italic', color: '#aeb6d6', align: 'center', lineSpacing: 7 }).setOrigin(0.5));
    c.add(this.add.graphics().fillStyle(0x18285d, 1).fillRoundedRect(270, 385, 260, 44, 9).lineStyle(1, 0x5271cc, 1).strokeRoundedRect(270, 385, 260, 44, 9));
    c.add(this.add.text(400, 407, 'VOLVER AL MENÚ  →', { fontSize: '14px', fontFamily: 'Georgia, serif', color: '#b9caff' }).setOrigin(0.5));
    this._completionZone = this.add.zone(400, 407, 260, 44).setInteractive({ useHandCursor: true }).setDepth(31).setActive(false);
    this._completionZone.on('pointerdown', () => this._returnToMenu()); this._completionPanel = c;
    this._completionFocusGfx = this.add.graphics().setDepth(32).setVisible(false);
    this._completionFocusGfx.lineStyle(7, 0xffd700, 0.22).strokeRoundedRect(270, 385, 260, 44, 9);
    this._completionFocusGfx.lineStyle(2, 0xffd700, 0.9).strokeRoundedRect(270, 385, 260, 44, 9);
  }

  _win() {
    if (this._state !== 'playing') return;
    this._state = 'won'; if (GameData.playMode !== 'casual') GameData.MINIGAMES[0].completed = true; const fresh = GameRecords.low('path-light', this._attempt); this._recordText.setText(`RÉCORD: ${GameRecords.get('path-light')} intento${GameRecords.get('path-light') === 1 ? '' : 's'}`); this._darkness.setVisible(false); this._drawPath(true);
    this.cameras.main.flash(550, 255, 242, 180); this._completionPanel.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: this._completionPanel, alpha: 1, duration: 450 }); this._completionZone.setActive(true);
    if (this._completionFocusGfx) this._completionFocusGfx.setVisible(true);
  }

  _buildEscape() {
    const t = this.add.text(784, 584, '← Abandonar', { fontSize: '12px', fontFamily: 'Georgia, serif', color: '#555d83' }).setOrigin(1, 1).setDepth(20).setInteractive({ useHandCursor: true });
    t.on('pointerdown', () => this._returnToMenu());
  }

  _returnToMenu() {
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.time.delayedCall(300, () => { this.scene.stop(); this.scene.resume(GameData.returnScene || 'MenuScene'); });
  }
}

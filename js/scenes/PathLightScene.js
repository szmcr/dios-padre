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
    this._state = 'choosing'; this._attempt = 0; this._pathWidth = 44; this._speed = 155; this._difficulty = null;
    if (!this.anims.exists('pl-pablo-idle')) this.anims.create({ key: 'pl-pablo-idle', frames: Array.from({ length: 18 }, (_, i) => ({ key: `pl-pablo-idle-${String(i).padStart(3, '0')}` })), frameRate: 10, repeat: -1 });
    if (!this.anims.exists('pl-pablo-walk')) this.anims.create({ key: 'pl-pablo-walk', frames: Array.from({ length: 24 }, (_, i) => ({ key: `pl-pablo-walk-${String(i).padStart(3, '0')}` })), frameRate: 12, repeat: -1 });
    this._buildBackground(); this._buildHud(); this._buildCompletionPanel(); this._buildEscape();
    this._cursors = this.input.keyboard.createCursorKeys();
    this._keys = this.input.keyboard.addKeys({ W: Phaser.Input.Keyboard.KeyCodes.W, A: Phaser.Input.Keyboard.KeyCodes.A, S: Phaser.Input.Keyboard.KeyCodes.S, D: Phaser.Input.Keyboard.KeyCodes.D });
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
    this._feedback = this.add.text(400, 560, '', { fontSize: '14px', fontFamily: 'Georgia, serif', color: '#dfb06b', fontStyle: 'bold' }).setOrigin(0.5).setAlpha(0).setDepth(20);
  }

  _buildDifficultySelect() {
    const c = this.add.container(0, 0).setDepth(40);
    c.add(this.add.graphics().fillStyle(0x000000, 0.72).fillRect(0, 0, 800, 600));
    c.add(this.add.graphics().fillStyle(0x0b1024, 1).fillRoundedRect(145, 155, 510, 270, 16).lineStyle(1, 0x655d9e, 1).strokeRoundedRect(145, 155, 510, 270, 16));
    c.add(this.add.text(400, 200, 'ELIGE LA DIFICULTAD', { fontSize: '20px', fontFamily: 'Georgia, serif', fontStyle: 'bold', color: '#dfcd7b', letterSpacing: 2 }).setOrigin(0.5));
    c.add(this.add.text(400, 231, 'La ruta se mostrará antes de comenzar.', { fontSize: '13px', fontFamily: 'Georgia, serif', fontStyle: 'italic', color: '#9da8c8' }).setOrigin(0.5));
    this._difficultyZones = [];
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
      this._difficultyZones.push(zone); c.add([b, title, body]);
    });
    this._difficultyPanel = c;
  }

  _chooseDifficulty(difficulty) {
    if (this._difficulty) return;
    this._difficulty = difficulty;
    this._difficultyPanel.destroy(); this._difficultyZones.forEach(zone => zone.destroy());
    this._startAttempt();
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
    this._attempt++; this._state = 'revealing';
    if (this._difficulty === 'hard' || !this._route) this._generateRoute();
    [this._pathGfx, this._goal, this._pablo, this._darkness, this._lightMask].forEach(o => { if (o) o.destroy(); });
    this._pathGfx = this.add.graphics(); this._drawPath(true);
    const start = this._route[0], end = this._route[this._route.length - 1];
    this._drawPresence(end.x, end.y);
    this._pablo = this.add.sprite(start.x, start.y - 10, 'pl-pablo-idle-000').setScale(0.1).setDepth(12).play('pl-pablo-idle');
    this._createDarkness(); this._darkness.setVisible(false);
    this._instruction.setText('Observa el camino. La luz se apagará pronto…').setColor('#d9c679');
    this._attemptText.setText(`${this._difficulty === 'easy' ? 'FÁCIL' : 'DIFÍCIL'} · INTENTO ${this._attempt}`);
    this.time.delayedCall(2500, () => {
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

  _isOnPath(x, y) {
    const r = this._pathWidth / 2 - 8;
    for (let i = 1; i < this._route.length; i++) {
      const a = this._route[i - 1], b = this._route[i], dx = b.x - a.x, dy = b.y - a.y;
      const t = Phaser.Math.Clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
      if (Phaser.Math.Distance.Between(x, y, a.x + dx * t, a.y + dy * t) <= r) return true;
    }
    return false;
  }

  update(time, delta) {
    if (this._state !== 'playing') return;
    let dx = 0, dy = 0;
    if (this._cursors.left.isDown || this._keys.A.isDown) dx--; if (this._cursors.right.isDown || this._keys.D.isDown) dx++;
    if (this._cursors.up.isDown || this._keys.W.isDown) dy--; if (this._cursors.down.isDown || this._keys.S.isDown) dy++;
    if (dx || dy) {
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
  }

  _win() {
    if (this._state !== 'playing') return;
    this._state = 'won'; GameData.MINIGAMES[0].completed = true; this._darkness.setVisible(false); this._drawPath(true);
    this.cameras.main.flash(550, 255, 242, 180); this._completionPanel.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: this._completionPanel, alpha: 1, duration: 450 }); this._completionZone.setActive(true);
  }

  _buildEscape() {
    const t = this.add.text(784, 584, '← Abandonar', { fontSize: '12px', fontFamily: 'Georgia, serif', color: '#555d83' }).setOrigin(1, 1).setDepth(20).setInteractive({ useHandCursor: true });
    t.on('pointerdown', () => this._returnToMenu());
  }

  _returnToMenu() {
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.time.delayedCall(300, () => { this.scene.stop(); this.scene.resume('MenuScene'); });
  }
}

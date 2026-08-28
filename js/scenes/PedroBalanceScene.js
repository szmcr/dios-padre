class PedroBalanceScene extends Phaser.Scene {
  constructor() { super('PedroBalanceScene'); }

  // ── Asset loading ─────────────────────────────────────────────────

  preload() {
    // Background — m8 (dark rocky mountain, atmospheric)
    this.load.image('pb-sky',  'sprites/craftpix-net-773023-free-mountain-backgrounds-pixel-art/m8/1_1.png');
    this.load.image('pb-far',  'sprites/craftpix-net-773023-free-mountain-backgrounds-pixel-art/m8/2.png');
    this.load.image('pb-near', 'sprites/craftpix-net-773023-free-mountain-backgrounds-pixel-art/m8/3.png');

    // Platform assets
    this.load.image('pb-stone', 'sprites/pedro_minigame/base-stability.png');
    this.load.image('pb-pad',   'sprites/pedro_minigame/base-pad.png');

    // Pedro idle animation — 30 frames (700×700 each)
    const expressions = [
      { key: 'idle', folder: 'Idle', name: 'Idle' },
      { key: 'blink', folder: 'Idle%20Blinking', name: 'Idle%20Blinking' },
      { key: 'chagrin', folder: 'Chagrin', name: 'Chagrin' },
      { key: 'joy', folder: 'Joy', name: 'Joy' },
    ];
    expressions.forEach(expression => {
      for (let i = 0; i < 30; i++) {
        const n = String(i).padStart(3, '0');
        this.load.image(
          `pb-pedro-${expression.key}-${n}`,
          `sprites/pedro_minigame/pedro/PNG/PNG%20Sequences/${expression.folder}/0_Blacksmith_${expression.name}_${n}.png`
        );
      }
    });
  }

  // ── Scene setup ───────────────────────────────────────────────────

  create() {
    const W = 800, H = 600;

    this._fillLevel  = 0.5;   // 0–1: edge of the filling bar
    this._zoneCenter = 0.5;   // 0–1: center of the moving target zone
    this._zoneVel    = 1;     // direction: +1 right / -1 left
    this._zoneSpeed  = 0.13;  // base speed (fraction of bar per second)
    this._zoneWidth  = 0.22;  // width of zone as fraction of bar
    this._danger     = 0;     // 0–1: fills when edge is outside zone
    this._balance    = 0;     // visual only — drives Pedro tilt
    this._timer      = 0;
    this._falls      = 0;
    this._TARGET     = 12000; // 12 s
    this._state      = 'playing';

    // Register Pedro animation (guard against duplicate key on scene restart)
    [
      { key: 'idle', frameRate: 10, repeat: -1 },
      { key: 'blink', frameRate: 18, repeat: 0 },
      { key: 'chagrin', frameRate: 13, repeat: -1 },
      { key: 'joy', frameRate: 13, repeat: -1 },
    ].forEach(animation => {
      const key = `pb-${animation.key}`;
      if (this.anims.exists(key)) return;
      this.anims.create({
        key,
        frames: Array.from({ length: 30 }, (_, i) => ({ key: `pb-pedro-${animation.key}-${String(i).padStart(3, '0')}` })),
        frameRate: animation.frameRate,
        repeat: animation.repeat,
      });
    });

    this._buildBackground(W, H);
    this._buildPlatform(W, H);
    this._buildHUD(W, H);
    this._buildFeedback(W, H);
    this._buildWinPanel(W, H);
    this._buildEscape(W, H);
    this._setupInput();
    this._expressionEvent = this.time.addEvent({
      delay: 6200,
      loop: true,
      callback: () => this._playBlink(),
    });

    this.cameras.main.fadeIn(400, 0, 0, 0);
    this._refreshHUD();
  }

  // ── Background ────────────────────────────────────────────────────

  _buildBackground(W, H) {
    const sc = W / 576; // scale images to fill screen width (576→800)

    // Sky
    this.add.image(W / 2, H / 2, 'pb-sky')
      .setDisplaySize(W, H)
      .setTint(0x1e1c3a);

    // Stars (scattered in upper half)
    const stars = this.add.graphics();
    for (let i = 0; i < 90; i++) {
      stars.fillStyle(0xffffff, Phaser.Math.FloatBetween(0.1, 0.7));
      stars.fillCircle(
        Phaser.Math.Between(0, W),
        Phaser.Math.Between(0, H * 0.6),
        Phaser.Math.FloatBetween(0.4, 1.5)
      );
    }

    // Far mountain silhouettes
    this.add.image(W / 2, H, 'pb-far')
      .setOrigin(0.5, 1)
      .setScale(sc)
      .setTint(0x16142e);

    // Near rocky formation
    this.add.image(W / 2, H, 'pb-near')
      .setOrigin(0.5, 1)
      .setScale(sc)
      .setTint(0x0e0c1e);

    // Subtle dark gradient at very bottom (ground)
    const ground = this.add.graphics();
    ground.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0, 0, 0.5, 0.5);
    ground.fillRect(0, H - 80, W, 80);
  }

  // ── Platform: stone base + rotating log + Pedro ───────────────────

  _buildPlatform(W, H) {
    // ── Stone base (fixed, doesn't rotate) ──
    // base-stability.png is 376×277; display at 0.52 scale → 195×144
    const stoneScale = 0.52;
    this._stone = this.add.image(W / 2, H - 20, 'pb-stone')
      .setScale(stoneScale)
      .setOrigin(0.5, 1);  // anchor at bottom-center

    // Stone top is at: H-20 - 277*stoneScale = 580 - 144 = 436
    // Stone dome apex roughly 30% from top of image = 436 + 144*0.30 = 479
    // We pivot slightly above stone apex so log looks "resting" on it
    const pivotY = H - 20 - (277 * stoneScale * 0.78); // ~467 → adjust below
    // Actual: 580 - 144*0.78 = 580 - 112 = 468
    const pivotX = W / 2;

    this._pivotY = pivotY; // store for reset
    // ── Rotating container: log + Pedro ──
    this._pivot = this.add.container(pivotX, pivotY);

    // Log (base-pad.png 827×133); display at 0.38 scale → 314×50
    // Origin in container: bottom-center at (0,0) → center at (0, -25)
    const padScale = 0.38;
    const padH = 133 * padScale; // ≈ 50
    this._padImg = this.add.image(0, -padH / 2, 'pb-pad').setScale(padScale);
    this._pivot.add(this._padImg);

    // Pedro sprite (700×700 frames); display at 0.22 scale → 154×154
    // Character body occupies ~75% of frame height → 115px; feet at ~88% → 135px
    // feet offset from center: 135 - 77 = +58px below center
    // Place feet on top of log (y = -padH = -50): center_y = -50 - 58 = -108
    const pedroScale = 0.22;
    this._pedro = this.add.sprite(0, -106, 'pb-pedro-idle-000').setScale(pedroScale);
    this._pedro.play('pb-idle');
    this._pivot.add(this._pedro);
  }

  // ── HUD ───────────────────────────────────────────────────────────

  _buildHUD(W, H) {
    this.add.text(W / 2, 18, 'MANTÉN EL EQUILIBRIO — 12 SEGUNDOS', {
      fontSize: '13px', fontFamily: 'Georgia, serif',
      color: '#605870', fontStyle: 'bold', letterSpacing: 2,
    }).setOrigin(0.5);
    this.add.text(W / 2, 38, 'Mantén ✕ o ESPACIO · borde dentro de la zona dorada', {
      fontSize: '12px', fontFamily: 'Georgia, serif', color: '#484068',
    }).setOrigin(0.5);

    // ── Zone / fill bar ──
    const bx = W / 2, bw = 440, bh = 22, br = 11;
    this._barBX = bx - bw / 2;
    this._barBW = bw;
    this._barBY = 57;
    this._barBH = bh;

    // Static container (drawn behind dynamic content)
    const bg = this.add.graphics();
    bg.fillStyle(0x060410, 1).fillRoundedRect(this._barBX, this._barBY, bw, bh, br);

    // Dynamic: fill bar, zone, edge marker — drawn each frame
    this._zoneFillGfx = this.add.graphics();

    // Static border on top so it always shows cleanly
    const border = this.add.graphics();
    border.lineStyle(1, 0x302860, 0.9).strokeRoundedRect(this._barBX, this._barBY, bw, bh, br);

    // ── Danger bar ──
    const dy = 92, dw = 340, dh = 10;
    this._dangerBX = W / 2 - dw / 2;
    this._dangerBW = dw;
    this._dangerBY = dy - dh / 2;
    this._dangerBH = dh;
    const dangerBg = this.add.graphics();
    dangerBg.fillStyle(0x060410, 1).fillRoundedRect(this._dangerBX, this._dangerBY, dw, dh, 5);
    dangerBg.lineStyle(1, 0x2a1d60, 0.7).strokeRoundedRect(this._dangerBX, this._dangerBY, dw, dh, 5);
    this._dangerBarGfx = this.add.graphics();
    this.add.text(this._dangerBX - 6, dy, 'PELIGRO', {
      fontSize: '9px', fontFamily: 'Georgia, serif', color: '#5a3030', letterSpacing: 1,
    }).setOrigin(1, 0.5);

    // ── Timer bar ──
    const ty = 115;
    const timerBg = this.add.graphics();
    timerBg.fillStyle(0x060410, 1).fillRoundedRect(bx - 180, ty - 7, 360, 14, 7);
    timerBg.lineStyle(1, 0x2a1d60, 0.7).strokeRoundedRect(bx - 180, ty - 7, 360, 14, 7);
    this._timerBar   = this.add.graphics();
    this._timerBX    = bx - 178;
    this._timerBY    = ty - 5;
    this._timerBMaxW = 356;

    this.add.text(W / 2, H - 24, 'PLAY: mantén ✕ para llenar la barra', {
      fontSize: '11px', fontFamily: 'Georgia, serif', color: '#938ab2',
    }).setOrigin(0.5);
    const record = GameRecords.get('pedro-balance');
    this.add.text(W - 16, 20, `RÉCORD: ${record == null ? '—' : `${record} caída${record === 1 ? '' : 's'}`}`, {
      fontSize: '11px', fontFamily: 'Georgia, serif', color: '#a9a0c8',
    }).setOrigin(1, 0);
  }

  _refreshHUD() {
    // ── Zone / fill bar ──
    this._zoneFillGfx.clear();
    const bx = this._barBX, by = this._barBY, bw = this._barBW, bh = this._barBH;
    const half = this._zoneWidth / 2;
    const inZone = this._fillLevel >= this._zoneCenter - half && this._fillLevel <= this._zoneCenter + half;

    // Fill bar (left → edge)
    const fillW = this._fillLevel * bw;
    this._zoneFillGfx.fillStyle(inZone ? 0x4488cc : 0x335577, 0.85).fillRect(bx, by, fillW, bh);

    // Zone (golden moving window)
    const zoneX = bx + (this._zoneCenter - half) * bw;
    const zoneW = this._zoneWidth * bw;
    const zoneCol = inZone ? 0x88cc44 : 0xcc9922;
    this._zoneFillGfx.fillStyle(zoneCol, 0.32).fillRect(zoneX, by, zoneW, bh);
    this._zoneFillGfx.lineStyle(2, zoneCol, 0.95).strokeRect(zoneX, by, zoneW, bh);

    // Edge marker (bright tick at fill level)
    const edgeX = bx + fillW;
    this._zoneFillGfx.fillStyle(inZone ? 0xffffff : 0xff5050, 1).fillRect(edgeX - 2, by, 4, bh);

    // ── Danger bar ──
    this._dangerBarGfx.clear();
    if (this._danger > 0) {
      const dc = this._danger > 0.65 ? 0xd84040 : this._danger > 0.35 ? 0xd88030 : 0xd8b820;
      this._dangerBarGfx.fillStyle(dc, 1).fillRoundedRect(
        this._dangerBX, this._dangerBY, this._dangerBW * this._danger, this._dangerBH, 5
      );
    }

    // ── Timer bar (green → amber) ──
    this._timerBar.clear();
    const p = Math.min(this._timer / this._TARGET, 1);
    if (p > 0) {
      const r = Math.floor(p > 0.5 ? 200 : p * 2 * 200);
      const g = Math.floor(p > 0.5 ? 200 - (p - 0.5) * 2 * 60 : 200);
      this._timerBar.fillStyle((r << 16) | (g << 8) | 0x28, 1);
      this._timerBar.fillRoundedRect(this._timerBX, this._timerBY, Math.floor(this._timerBMaxW * p), 10, 5);
    }

    // Pedro tint
    if (this._pedro) this._pedro.setTint(this._danger > 0.55 ? 0xff8080 : 0xffffff);
  }

  // ── Feedback text ─────────────────────────────────────────────────

  _buildFeedback(W, H) {
    this._fallTitle = this.add.text(W / 2, H / 2 - 14, '¡Pedro cayó!', {
      fontSize: '34px',
      fontFamily: 'Georgia, serif',
      color: '#dd3333',
      fontStyle: 'bold',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5).setAlpha(0).setDepth(25);

    this._fallSub = this.add.text(W / 2, H / 2 + 28, 'Volviendo a intentar…', {
      fontSize: '15px',
      fontFamily: 'Georgia, serif',
      color: '#884444',
    }).setOrigin(0.5).setAlpha(0).setDepth(25);
  }

  // ── Win panel ─────────────────────────────────────────────────────

  _buildWinPanel(W, H) {
    const c = this.add.container(0, 0).setDepth(30).setVisible(false);

    const ov = this.add.graphics();
    ov.fillStyle(0x000000, 0.75);
    ov.fillRect(0, 0, W, H);
    c.add(ov);

    const px = 150, py = 120, pw = 500, ph = 360;
    const panel = this.add.graphics();
    panel.fillStyle(0x080d20, 0.98);
    panel.fillRoundedRect(px, py, pw, ph, 16);
    panel.lineStyle(1, 0x304090, 1);
    panel.strokeRoundedRect(px, py, pw, ph, 16);
    c.add(panel);

    const accent = this.add.graphics();
    accent.lineStyle(2, 0xc8a840, 0.6);
    accent.lineBetween(px + 40, py + 64, px + pw - 40, py + 64);
    c.add(accent);

    c.add(this.add.text(W / 2, py + 36, 'DESAFÍO COMPLETADO', {
      fontSize: '22px', fontFamily: 'Georgia, serif',
      color: '#d0c080', fontStyle: 'bold', letterSpacing: 2,
    }).setOrigin(0.5));

    c.add(this.add.text(W / 2, py + 148, '✓', {
      fontSize: '100px', fontFamily: 'Georgia, serif',
      color: '#50c050', fontStyle: 'bold',
    }).setOrigin(0.5));

    c.add(this.add.text(W / 2, py + 242, '"Todo el que oye estas palabras mías\ny las pone en práctica, es como\nun hombre prudente que edificó\nsu casa sobre la roca."  —Mateo 7:24', {
      fontSize: '14px', fontFamily: 'Georgia, serif',
      color: '#8090c0', fontStyle: 'italic',
      align: 'center', wordWrap: { width: pw - 60 }, lineSpacing: 5,
    }).setOrigin(0.5));

    // Continue button
    const bx = W / 2, by = py + ph - 36;
    const btnGfx = this.add.graphics();
    const draw = (h) => {
      btnGfx.clear();
      btnGfx.fillStyle(h ? 0x203080 : 0x111840, 1);
      btnGfx.fillRoundedRect(bx - 120, by - 20, 240, 40, 8);
      btnGfx.lineStyle(1, h ? 0x6080e0 : 0x304090, 1);
      btnGfx.strokeRoundedRect(bx - 120, by - 20, 240, 40, 8);
    };
    draw(false);
    c.add(btnGfx);
    c.add(this.add.text(bx, by, 'VOLVER A LA ESTACIÓN  →', {
      fontSize: '14px', fontFamily: 'Georgia, serif', color: '#8090d0',
    }).setOrigin(0.5));

    const zone = this.add.zone(bx, by, 200, 40)
      .setInteractive({ useHandCursor: true }).setDepth(31);
    zone.on('pointerover', () => draw(true));
    zone.on('pointerout',  () => draw(false));
    zone.on('pointerdown', () => this._returnToMenu());

    this._winPanel = c;
    this._winZone  = zone;
    this._winZone.setActive(false);
    this._winFocusGfx = this.add.graphics().setDepth(32).setVisible(false);
    this._winFocusGfx.lineStyle(7, 0xffd700, 0.22).strokeRoundedRect(bx - 120, by - 20, 240, 40, 8);
    this._winFocusGfx.lineStyle(2, 0xffd700, 0.9).strokeRoundedRect(bx - 120, by - 20, 240, 40, 8);
  }

  // ── Escape link ───────────────────────────────────────────────────

  _buildEscape(W, H) {
    const t = this.add.text(W - 16, H - 14, '← Abandonar', {
      fontSize: '12px', fontFamily: 'Georgia, serif', color: '#30284a',
    }).setOrigin(1, 1).setInteractive({ useHandCursor: true });
    t.on('pointerover', () => t.setColor('#7060c0'));
    t.on('pointerout',  () => t.setColor('#30284a'));
    t.on('pointerdown', () => this._returnToMenu());
  }

  // ── Input ─────────────────────────────────────────────────────────

  _setupInput() {
    this._keys = this.input.keyboard.addKeys({
      SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE,
      Z:     Phaser.Input.Keyboard.KeyCodes.Z,
      X:     Phaser.Input.Keyboard.KeyCodes.X,
    });
  }

  _playBlink() {
    if (this._state !== 'playing' || !this._pedro) return;
    this._pedro.play('pb-blink');
    this._pedro.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      if (this._state === 'playing') this._pedro.play('pb-idle');
    });
  }

  // ── Game loop: harder physics ─────────────────────────────────────

  update(time, delta) {
    const pad = GamepadSupport.pad(this);
    if (this._abandonModal) {
      if (GamepadSupport.just(this, 'ab-yes', GamepadSupport.button(pad, 0))) { closeAbandonConfirm(this); this._returnToMenu(); }
      if (GamepadSupport.just(this, 'ab-no', GamepadSupport.button(pad, 1))) closeAbandonConfirm(this);
      return;
    }
    if (this._state === 'won') {
      if (GamepadSupport.just(this, 'win-confirm', GamepadSupport.button(pad, 0) || GamepadSupport.button(pad, 9))) this._returnToMenu();
      return;
    }
    if (this._state === 'playing' && GamepadSupport.just(this, 'ab-open', GamepadSupport.button(pad, 1))) {
      showAbandonConfirm(this, '¿Abandonar y volver al menú?', () => this._returnToMenu());
      return;
    }
    if (this._state !== 'playing') return;

    const dt = delta / 1000;
    const holdFill = this._keys.SPACE.isDown || this._keys.Z.isDown || this._keys.X.isDown
                  || GamepadSupport.button(pad, 0);

    // ── Fill / drain ──
    if (holdFill) {
      this._fillLevel = Math.min(1, this._fillLevel + 0.50 * dt);
    } else {
      this._fillLevel = Math.max(0, this._fillLevel - 0.42 * dt);
    }

    // ── Move zone ──
    const progress = Math.min(this._timer / this._TARGET, 1);
    const speed = this._zoneSpeed * (1 + progress * 0.8); // gets faster as time passes
    this._zoneCenter += this._zoneVel * speed * dt;
    const half = this._zoneWidth / 2;
    if (this._zoneCenter + half >= 0.96) {
      this._zoneVel = -1;
      this._zoneCenter = 0.96 - half;
      this._zoneSpeed = Phaser.Math.FloatBetween(0.10, 0.20);
    } else if (this._zoneCenter - half <= 0.04) {
      this._zoneVel = 1;
      this._zoneCenter = 0.04 + half;
      this._zoneSpeed = Phaser.Math.FloatBetween(0.10, 0.20);
    }

    // ── Danger: fills when edge is out of zone ──
    const inZone = this._fillLevel >= this._zoneCenter - half && this._fillLevel <= this._zoneCenter + half;
    if (inZone) {
      this._danger = Math.max(0, this._danger - 0.28 * dt);
    } else {
      this._danger = Math.min(1, this._danger + (0.42 + progress * 0.35) * dt);
    }

    // ── Visual: Pedro tilts toward which side the edge is off ──
    this._balance = Phaser.Math.Clamp((this._fillLevel - this._zoneCenter) * 3.0, -1, 1);
    this._pivot.setAngle(this._balance * 30);

    this._refreshHUD();

    // Fall?
    if (this._danger >= 1) {
      this._triggerFall();
      return;
    }

    // Win?
    this._timer += delta;
    if (this._timer >= this._TARGET) {
      this._triggerWin();
    }
  }

  // ── Fall ──────────────────────────────────────────────────────────

  _triggerFall() {
    if (this._state !== 'playing') return;
    this._state = 'falling';
    this._falls++;

    const dir = this._balance > 0 ? 1 : -1;
    this.cameras.main.shake(300, 0.014);

    this.tweens.add({
      targets: this._pivot,
      angle: dir * 100,
      y: 750,
      duration: 650,
      ease: 'Quad.easeIn',
    });

    this._pedro.setTint(0xff4444);
    this._pedro.play('pb-chagrin');

    this._fallTitle.setAlpha(0).setVisible(true);
    this._fallSub.setAlpha(0).setVisible(true);
    this.tweens.add({ targets: [this._fallTitle, this._fallSub], alpha: 1, duration: 250, delay: 120 });

    this.time.delayedCall(1700, () => this._resetRound());
  }

  _resetRound() {
    this._fillLevel  = 0.5;
    this._zoneCenter = Phaser.Math.FloatBetween(0.28, 0.72);
    this._zoneVel    = Math.random() > 0.5 ? 1 : -1;
    this._zoneSpeed  = 0.13;
    this._danger     = 0;
    this._balance    = 0;
    this._timer      = 0;
    this._state      = 'playing';

    // Reset pivot
    this._pivot.setPosition(400, this._pivotY);
    this._pivot.setAngle(0);

    this._pedro.setTint(0xffffff);
    this._pedro.play('pb-idle');

    this._refreshHUD();
    this.tweens.add({ targets: [this._fallTitle, this._fallSub], alpha: 0, duration: 300 });
  }

  // ── Win ───────────────────────────────────────────────────────────

  _triggerWin() {
    if (this._state !== 'playing') return;
    this._state = 'won';

    if (GameData.playMode !== 'casual') GameData.MINIGAMES[1].completed = true;
    GameRecords.low('pedro-balance', this._falls);
    this._pedro.clearTint();
    this._pedro.play('pb-joy');

    this.cameras.main.flash(700, 255, 245, 180, false);
    this._winPanel.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: this._winPanel, alpha: 1, duration: 600 });
    this._winZone.setActive(true);
    if (this._winFocusGfx) this._winFocusGfx.setVisible(true);
  }

  // ── Return ────────────────────────────────────────────────────────

  _returnToMenu() {
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.time.delayedCall(350, () => {
      this.scene.stop();
      this.scene.resume(GameData.returnScene || 'MenuScene');
    });
  }
}

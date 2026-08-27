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

    this._balance = 0;
    this._vel     = 0;
    this._timer   = 0;
    this._TARGET  = 12000;  // 12 s
    this._state   = 'playing';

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
    this._buildHUD(W);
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

  _buildHUD(W) {
    // Title
    this.add.text(W / 2, 20, 'MANTÉN EL EQUILIBRIO — 12 SEGUNDOS', {
      fontSize: '13px',
      fontFamily: 'Georgia, serif',
      color: '#605870',
      fontStyle: 'bold',
      letterSpacing: 2,
    }).setOrigin(0.5);

    this.add.text(W / 2, 42, '◄ ← / A / W       D / S / → ►', {
      fontSize: '13px',
      fontFamily: 'Georgia, serif',
      color: '#484068',
    }).setOrigin(0.5);

    // ── Balance track ──
    const bx = W / 2, by = 68, bw = 300, bh = 16, br = 8;
    const track = this.add.graphics();
    track.fillStyle(0x060410, 1);
    track.fillRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, br);

    // Danger zones (outer 15% each side)
    const dw = bw * 0.15;
    track.fillStyle(0x600808, 0.7);
    track.fillRoundedRect(bx - bw / 2, by - bh / 2, dw, bh, { tl: br, tr: 0, bl: br, br: 0 });
    track.fillRoundedRect(bx + bw / 2 - dw, by - bh / 2, dw, bh, { tl: 0, tr: br, bl: 0, br: br });

    // Safe-zone center marker
    track.fillStyle(0x28186a, 0.4);
    track.fillRect(bx - 12, by - bh / 2, 24, bh);

    track.lineStyle(1, 0x302860, 0.8);
    track.strokeRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, br);

    this._balanceDot = this.add.graphics();
    this._balTrackX  = bx;
    this._balTrackR  = bw / 2 - 8; // dot travel radius

    // ── Timer bar ──
    const ty = 93;
    const timerBg = this.add.graphics();
    timerBg.fillStyle(0x060410, 1);
    timerBg.fillRoundedRect(bx - 180, ty - 7, 360, 14, 7);
    timerBg.lineStyle(1, 0x2a1d60, 0.7);
    timerBg.strokeRoundedRect(bx - 180, ty - 7, 360, 14, 7);

    this._timerBar  = this.add.graphics();
    this._timerBX   = bx - 178;
    this._timerBY   = ty - 5;
    this._timerBMaxW = 356;
  }

  _refreshHUD() {
    const W = 800;

    // Balance dot
    this._balanceDot.clear();
    const dotX   = this._balTrackX + this._balance * this._balTrackR;
    const danger  = Math.abs(this._balance) > 0.70;
    const dotCol  = danger ? 0xff4040 : 0x60b8ff;
    this._balanceDot.fillStyle(dotCol, 0.25);
    this._balanceDot.fillCircle(dotX, 68, 12);
    this._balanceDot.fillStyle(dotCol, 1);
    this._balanceDot.fillCircle(dotX, 68, 7);

    // Timer bar (green → amber as it fills)
    this._timerBar.clear();
    const p = Math.min(this._timer / this._TARGET, 1);
    if (p > 0) {
      const r = Math.floor(p > 0.5 ? 200 : p * 2 * 200);
      const g = Math.floor(p > 0.5 ? 200 - (p - 0.5) * 2 * 60 : 200);
      this._timerBar.fillStyle((r << 16) | (g << 8) | 0x28, 1);
      this._timerBar.fillRoundedRect(this._timerBX, this._timerBY, Math.floor(this._timerBMaxW * p), 10, 5);
    }

    // Character tint: white when safe, red-orange when near edge
    if (this._pedro) {
      const danger2 = Math.abs(this._balance) > 0.68;
      this._pedro.setTint(danger2 ? 0xff8080 : 0xffffff);
    }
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
    this._cursors = this.input.keyboard.createCursorKeys();
    this._keys    = this.input.keyboard.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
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
    if (this._state !== 'playing') return;

    const dt   = delta / 1000;
    const left  = this._cursors.left.isDown  || this._keys.A.isDown || this._keys.W.isDown;
    const right = this._cursors.right.isDown || this._keys.D.isDown || this._keys.S.isDown;

    // Player correction
    if (left)  this._vel -= 3.2 * dt;
    if (right) this._vel += 3.2 * dt;

    // ── Tipping force: unstable equilibrium (key mechanic) ──
    // The more tilted, the faster it falls further — doing nothing = fall
    const diff = 1 + (this._timer / this._TARGET) * 0.9;
    this._vel += this._balance * 2.4 * dt * diff;

    // Random perturbation
    this._vel += (Math.random() - 0.5) * 4.5 * dt * diff;

    // Occasional wind gust
    if (Math.random() < 0.035) {
      this._vel += (Math.random() > 0.5 ? 1 : -1) * Phaser.Math.FloatBetween(0.35, 0.65);
    }

    // Minimal damping — balance doesn't self-correct
    this._vel *= (1 - 1.4 * dt);
    this._vel  = Phaser.Math.Clamp(this._vel, -1.4, 1.4);

    // Update balance
    this._balance = Phaser.Math.Clamp(this._balance + this._vel * dt, -1, 1);

    // ── Visual: rotate pivot ──
    this._pivot.setAngle(this._balance * 32);
    this._refreshHUD();

    // Fall?
    if (Math.abs(this._balance) >= 0.78) {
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
    this._balance = 0;
    this._vel     = 0;
    this._timer   = 0;
    this._state   = 'playing';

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

    GameData.MINIGAMES[1].completed = true;
    this._pedro.clearTint();
    this._pedro.play('pb-joy');

    this.cameras.main.flash(700, 255, 245, 180, false);
    this._winPanel.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: this._winPanel, alpha: 1, duration: 600 });
    this._winZone.setActive(true);
  }

  // ── Return ────────────────────────────────────────────────────────

  _returnToMenu() {
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.time.delayedCall(350, () => {
      this.scene.stop();
      this.scene.resume('MenuScene');
    });
  }
}

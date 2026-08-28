class SearchSheepScene extends Phaser.Scene {
  constructor() { super('SearchSheepScene'); }

  init(data) { this._skipName = !!(data && data.skipName); }

  preload() {
    this.load.spritesheet('ss-shepherd', 'sprites/search-sheep/shepard-sprite-sheet.png', { frameWidth: 340, frameHeight: 580 });
    this.load.image('ss-shepherd-idle', 'sprites/search-sheep/shepard-idle.png');
    this.load.image('ss-sheep', 'sprites/search-sheep/sheep.png');
    this.load.image('ss-tree', 'sprites/search-sheep/platformer-assets/PNG/Objects/trees1_1.png');
    this.load.image('ss-rock', 'sprites/search-sheep/platformer-assets/PNG/Objects/rocks1_1.png');
    this.load.image('ss-bush', 'sprites/search-sheep/platformer-assets/PNG/Objects/pink_bush1.png');
    const attackPath = 'sprites/search-sheep/magic-sprite-effects/1%20Magic/';
    this.load.spritesheet('ss-attack-fire', `${attackPath}ataque-fuego.png`, { frameWidth: 72, frameHeight: 72 });
    this.load.spritesheet('ss-attack-gas', `${attackPath}ataque-gas.png`, { frameWidth: 72, frameHeight: 72 });
    this.load.spritesheet('ss-attack-magic', `${attackPath}ataque-magico.png`, { frameWidth: 72, frameHeight: 72 });
    this.load.spritesheet('ss-attack-earth', `${attackPath}ataque-tierra.png`, { frameWidth: 72, frameHeight: 72 });
    this.load.spritesheet('ss-attack-poison', `${attackPath}ataque-veneno.png`, { frameWidth: 72, frameHeight: 72 });
    for (let i = 0; i < 12; i++) {
      const n = String(i).padStart(3, '0');
      this.load.image(`ss-wraith-${n}`, `sprites/search-sheep/enemies/PNG/Wraith_01/PNG%20Sequences/Walking/Wraith_01_Moving%20Forward_${n}.png`);
    }
  }

  create() {
    this._W = 800; this._H = 600; this._WORLD_W = 3600;
    this._phase = 'name'; this._sheepName = this.registry.get('lostSheepName') || '';
    this._hp = 3; this._maxHp = 4; this._extraHp = false; this._invulnUntil = 0; this._shieldUntil = 0; this._enemies = []; this._ropes = []; this._projectiles = []; this._heartPickups = []; this._shieldPickups = []; this._onRope = null;
    this._checkpoint = { x: 120, y: 420 }; this._jumpHoldUntil = 0;
    this._layout = this._createRunLayout();
    this.physics.world.gravity.y = 850;
    if (this._skipName) { this._startLevel(); } else { this._buildNameScreen(); }
  }

  _buildNameScreen() {
    const g = this.add.graphics().fillStyle(0x071126, 1).fillRect(0, 0, 800, 600);
    g.fillStyle(0x1b3158, 0.6).fillTriangle(0, 420, 260, 150, 510, 420).fillStyle(0x10243f, 0.8).fillTriangle(280, 420, 560, 110, 800, 420);
    this.add.image(150, 470, 'ss-shepherd-idle').setScale(0.18).setAlpha(0.78);
    // The complete flock makes the missing sheep immediately understandable.
    [[40, 520], [82, 492], [122, 530], [210, 516], [248, 485], [286, 530], [326, 500], [366, 532], [58, 555], [102, 552], [230, 550], [270, 557], [312, 550], [352, 560], [392, 535]]
      .forEach(([x, y]) => this.add.image(x, y, 'ss-sheep').setScale(0.13).setAlpha(0.94));
    this.add.text(440, 155, 'LA OVEJA PERDIDA', { fontFamily: 'Georgia, serif', fontSize: '29px', fontStyle: 'bold', color: '#f1d77e', letterSpacing: 2 }).setOrigin(0.5);
    this.add.text(440, 198, 'El rebaño está reunido, pero falta una oveja.', { fontFamily: 'Georgia, serif', fontSize: '14px', color: '#c3d2ef' }).setOrigin(0.5);
    this.add.text(440, 232, '¿Cómo te llamas?', { fontFamily: 'Georgia, serif', fontSize: '20px', color: '#d7e3ff' }).setOrigin(0.5);
    // Controller selector — above the input field so the player sees the letter before it lands
    this._controllerChars = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split(''); this._controllerCharIndex = 0;
    this.add.text(440, 258, 'Control: ←/→ letra · ✕ agregar · ○ borrar · OPTIONS confirmar', { fontFamily: 'Georgia, serif', fontSize: '11px', color: '#aebddb' }).setOrigin(0.5);
    this._controllerLetter = this.add.text(440, 290, 'A', { fontFamily: 'Georgia, serif', fontSize: '28px', fontStyle: 'bold', color: '#fff4bf' }).setOrigin(0.5);
    // Input field below the letter selector
    this.add.graphics().lineStyle(2, 0x829ee5, 1).strokeRoundedRect(270, 315, 340, 52, 10);
    this._nameValue = this.add.text(440, 341, this._sheepName || 'Escribe su nombre', { fontFamily: 'Georgia, serif', fontSize: '19px', color: this._sheepName ? '#fff4bf' : '#7f91b8' }).setOrigin(0.5);
    this.add.text(440, 383, 'Teclado: escribe y presiona Enter', { fontFamily: 'Georgia, serif', fontSize: '12px', color: '#aebddb' }).setOrigin(0.5);
    const start = this.add.graphics().fillStyle(0x254d91, 1).fillRoundedRect(330, 408, 220, 46, 9).lineStyle(1, 0xb8d0ff, 1).strokeRoundedRect(330, 408, 220, 46, 9);
    this.add.text(440, 431, 'COMENZAR', { fontFamily: 'Georgia, serif', fontSize: '16px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
    const zone = this.add.zone(440, 431, 220, 46).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => start.setAlpha(0.8)); zone.on('pointerout', () => start.setAlpha(1)); zone.on('pointerdown', () => this._confirmName());
    this._nameKeyHandler = event => {
      if (this._phase !== 'name') return;
      if (event.keyCode === Phaser.Input.Keyboard.KeyCodes.ENTER) return this._confirmName();
      if (event.keyCode === Phaser.Input.Keyboard.KeyCodes.BACKSPACE) this._sheepName = this._sheepName.slice(0, -1);
      else if (event.key && event.key.length === 1 && this._sheepName.length < 18) this._sheepName += event.key;
      this._nameValue.setText(this._sheepName || 'Escribe su nombre').setColor(this._sheepName ? '#fff4bf' : '#7f91b8');
    };
    this.input.keyboard.on('keydown', this._nameKeyHandler);
    this.cameras.main.fadeIn(300, 0, 0, 0);
  }

  _confirmName() {
    if (this._phase !== 'name') return;
    this._sheepName = this._sheepName.trim() || 'Esperanza';
    this.registry.set('lostSheepName', this._sheepName);
    this.input.keyboard.off('keydown', this._nameKeyHandler);
    this.children.removeAll(true);
    this._startLevel();
  }

  _startLevel() {
    this._phase = 'cinematic'; this._buildTextures(); this._buildValley(); this._buildTerrain(); this._buildDecorations();
    this._buildRopes(); this._buildPlayer(); this._buildHeartPickups(); this._buildShieldPickups(); this._buildSheep(); this._buildEnemies(); this._buildHud(); this._setupInput(); this._buildPanels();
    this._showHitboxes = false;
    this._hitboxGfx = null;
    // Platforms are one-way: they catch the shepherd while falling, but never
    // block the climb through their underside.
    this.physics.add.collider(this._player, this._platforms, null, this._canLandOnPlatform, this);
    this.physics.add.collider(this._player, this._ceilings);
    this.physics.add.collider(this._sheep, this._platforms);
    this._enemies.forEach(enemy => {
      this.physics.add.collider(enemy.sprite, this._platforms);
      this.physics.add.overlap(this._player, enemy.sprite, () => {
        if (enemy.dead) return;
        const p = this._player;
        if (p.body.velocity.y > 30 && p.body.bottom <= enemy.sprite.body.top + 22) {
          this._killEnemy(enemy);
          p.setVelocityY(-290);
        } else {
          this._takeDamage(enemy.sprite);
        }
      }, null, this);
    });
    this.physics.add.overlap(this._player, this._sheep, () => this._win(), null, this);
    this.physics.world.setBounds(0, 0, this._WORLD_W, 690); this.cameras.main.setBounds(0, 0, this._WORLD_W, 600);
    this.cameras.main.startFollow(this._player, true, 0.11, 0.08).setDeadzone(180, 80);
    this._playOpeningCinematic();
  }

  _createRunLayout() {
    const choose = list => Phaser.Utils.Array.GetRandom(list);
    // Procedural rules: the route always has a bridge, a two-step ascent, two
    // rope-only shelves and a final jump whose height stays within reach.
    const route = choose([
      { firstBridgeY: 414, stepping: [{ x: 1510, y: 462, w: 110 }, { x: 1640, y: 404, w: 100 }], bridgeTwoY: 414 },
      { firstBridgeY: 438, stepping: [{ x: 1510, y: 440, w: 90 }, { x: 1628, y: 382, w: 116 }], bridgeTwoY: 438 },
      { firstBridgeY: 454, stepping: [{ x: 1500, y: 458, w: 105 }, { x: 1635, y: 394, w: 105 }], bridgeTwoY: 454 },
    ]);
    const shelfY = choose([272, 290, 308]); // unreachable without its rope
    const upperY = choose([220, 240, 258]); // unreachable without its rope
    return {
      ...route,
      shelfY,
      upperY,
      finalY: upperY - choose([70, 80]),
      decorShift: Phaser.Math.Between(-32, 32),
    };
  }

  _buildTextures() {
    if (this.textures.exists('ss-water')) return;
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x1a78aa, 1).fillRect(0, 0, 96, 32).lineStyle(2, 0x7ed8ec, 0.5);
    g.lineBetween(0, 10, 34, 6).lineBetween(46, 25, 80, 20).lineBetween(70, 8, 96, 12); g.generateTexture('ss-water', 96, 32); g.clear();
    g.fillStyle(0xe95763, 1).fillCircle(9, 9, 8).fillCircle(21, 9, 8).fillTriangle(2, 12, 28, 12, 15, 28);
    g.lineStyle(2, 0xffc0c5, 0.9).strokeCircle(9, 9, 8).strokeCircle(21, 9, 8); g.generateTexture('ss-heart-pickup', 30, 30); g.clear();
    g.fillStyle(0x4ab8ff, 1).fillTriangle(4, 4, 26, 4, 25, 19).fillTriangle(4, 4, 25, 19, 15, 29).fillTriangle(4, 4, 15, 29, 5, 19);
    g.lineStyle(2, 0xd7f5ff, 0.95).strokeTriangle(4, 4, 26, 4, 15, 29); g.generateTexture('ss-shield-pickup', 30, 30); g.destroy();
  }

  _buildValley() {
    const sky = this.add.graphics().setScrollFactor(0.18);
    sky.fillGradientStyle(0x7ac2df, 0x7ac2df, 0xe5ba7e, 0xe5ba7e, 1).fillRect(0, 0, this._WORLD_W, 600);
    const mountains = this.add.graphics().setScrollFactor(0.35);
    for (let x = -100; x < this._WORLD_W + 350; x += 420) {
      mountains.fillStyle(0x355c65, 0.85).fillTriangle(x, 500, x + 210, Phaser.Math.Between(165, 270), x + 440, 500);
      mountains.fillStyle(0x244954, 0.65).fillTriangle(x + 150, 500, x + 390, Phaser.Math.Between(220, 320), x + 620, 500);
    }
    const clouds = this.add.graphics().setScrollFactor(0.14).fillStyle(0xffffff, 0.14);
    for (let x = 100; x < this._WORLD_W; x += 520) clouds.fillCircle(x, 112, 38).fillCircle(x + 45, 100, 48).fillCircle(x + 96, 116, 30);
    this._water = this.add.tileSprite(680, 520, 360, 128, 'ss-water').setOrigin(0, 0).setDepth(1);
    this._water2 = this.add.tileSprite(2410, 520, 290, 128, 'ss-water').setOrigin(0, 0).setDepth(1);
  }

  _buildTerrain() {
    const l = this._layout;
    this._platforms = this.physics.add.staticGroup();
    this._ceilings = this.physics.add.staticGroup();
    const terrain = this.add.graphics().setDepth(2);
    const add = (x, y, width, height = 56, kind = 'ground') => {
      const color = kind === 'bridge' ? 0x845633 : kind === 'stone' ? 0x586575 : 0x4b7c43;
      terrain.fillStyle(color, 1).fillRoundedRect(x, y, width, height, 5);
      terrain.fillStyle(kind === 'bridge' ? 0xb47a45 : 0x7eae56, 1).fillRoundedRect(x, y, width, 12, 4);
      terrain.lineStyle(2, 0x263d2e, 0.7).strokeRoundedRect(x, y, width, height, 5);
      const body = this.add.rectangle(x + width / 2, y + height / 2, width, height).setVisible(false);
      this.physics.add.existing(body, true); this._platforms.add(body); return body;
    };
    add(0, 520, 680, 90); add(1020, 520, 490, 90); add(1760, 520, 650, 90); add(2700, 520, 900, 90);
    add(720, l.firstBridgeY, 250, 24, 'bridge'); l.stepping.forEach(step => add(step.x, step.y, step.w, 24, 'stone'));
    // The two upper shelves are deliberately out of jump range: use the ropes.
    add(1980, l.shelfY, 290, 42); add(2270, l.shelfY + 102, 105, 24, 'stone'); add(2450, l.bridgeTwoY, 200, 24, 'bridge');
    add(2850, 430, 210, 42); add(3070, l.upperY, 270, 44); add(3330, l.finalY, 240, 48);
    terrain.fillStyle(0x1f2d38, 1).fillRoundedRect(2930, 450, 150, 70, 32).fillStyle(0x111b26, 1).fillRoundedRect(2960, 475, 90, 45, 20);
    // A low cave passage makes crouching meaningful before the second rope.
    terrain.fillStyle(0x33434a, 1).fillRoundedRect(2940, 438, 125, 24, 8).lineStyle(2, 0x1b2930, 1).strokeRoundedRect(2940, 438, 125, 24, 8);
    const caveRoof = this.add.rectangle(3002, 450, 125, 24).setVisible(false);
    this.physics.add.existing(caveRoof, true); this._ceilings.add(caveRoof);
  }

  _buildDecorations() {
    const shift = this._layout.decorShift;
    const trees = [150, 420, 1120, 1360, 1850, 2180, 2780, 3180, 3470].map(x => x + Phaser.Math.Between(-45, 45));
    const rocks = [300, 590, 1060, 1450, 1880, 2350, 2740, 3020].map(x => x + Phaser.Math.Between(-30, 30));
    trees.forEach(x => this.add.image(x, 520, 'ss-tree').setOrigin(0.5, 1).setScale(0.92).setDepth(3));
    rocks.forEach(x => this.add.image(x, 522, 'ss-rock').setOrigin(0.5, 1).setScale(0.82).setDepth(3));
    [230, 500, 1180, 2020, 2800, 3220, 3310].forEach(x => this.add.image(x + shift, 526, 'ss-bush').setOrigin(0.5, 1).setScale(0.9).setDepth(3));
    const signs = this.add.graphics().setDepth(4).lineStyle(2, 0x704b2d, 1);
    signs.lineBetween(1120, 516, 1120, 475).strokeRect(1095, 455, 52, 25).lineBetween(2810, 516, 2810, 475).strokeRect(2785, 455, 52, 25);
    this.add.text(1121, 468, 'RÍO', { fontSize: '9px', color: '#f6e6bd' }).setOrigin(0.5).setDepth(5);
  }

  _buildRopes() {
    const l = this._layout;
    const draw = this.add.graphics().setDepth(5).lineStyle(3, 0xcaa66b, 1);
    const add = (x, top, bottom) => { draw.lineBetween(x, top, x, bottom); for (let y = top + 12; y < bottom; y += 16) draw.lineBetween(x - 6, y, x + 6, y); this._ropes.push({ x, top, bottom }); };
    add(2025, l.shelfY - 32, 516); add(3090, l.upperY - 32, 516);
  }

  _buildPlayer() {
    this._player = this.physics.add.sprite(120, 430, 'ss-shepherd', 0).setScale(0.14).setDepth(8).setCollideWorldBounds(true);
    this._player.body.setSize(190, 480, true);
    if (!this.anims.exists('ss-walk')) this.anims.create({ key: 'ss-walk', frames: this.anims.generateFrameNumbers('ss-shepherd', { start: 0, end: 4 }), frameRate: 9, repeat: -1 });
  }

  _playOpeningCinematic() {
    const p = this._player;
    // Keep the gameplay body simple and visible from the first frame.
    p.setVisible(true).setActive(true).setAlpha(1).setScale(0.14).setPosition(120, 430);
    p.body.enable = true; p.body.allowGravity = true; p.body.reset(120, 430); p.setVelocity(0, 0).setFrame(0);
    this._phase = 'playing'; this._runStartedAt = this.time.now;
    this.time.delayedCall(350, () => {
      if (this._phase !== 'playing') return;
      const bubble = this.add.graphics().setDepth(20).fillStyle(0xfff8dd, 0.96).fillRoundedRect(76, 300, 255, 60, 14).lineStyle(2, 0x6c5738, 1).strokeRoundedRect(76, 300, 255, 60, 14);
      bubble.fillStyle(0xfff8dd, 0.96).fillTriangle(130, 360, 148, 360, 137, 379);
      const words = this.add.text(203, 330, `¿Dónde está ${this._sheepName}?`, { fontFamily: 'Georgia, serif', fontSize: '17px', color: '#2b3547', align: 'center', wordWrap: { width: 230 } }).setOrigin(0.5).setDepth(21);
      this.time.delayedCall(1900, () => { bubble.destroy(); words.destroy(); });
    });
  }

  _buildSheep() {
    const floorY = this._layout.finalY;
    this._sheep = this.physics.add.sprite(3450, floorY, 'ss-sheep').setOrigin(0.5, 1).setScale(0.24).setDepth(7).setImmovable(true);
    this._sheep.body.allowGravity = false;
    this.add.text(3450, floorY - this._sheep.displayHeight - 14, this._sheepName, { fontFamily: 'Georgia, serif', fontSize: '16px', fontStyle: 'bold', color: '#fff3b2', stroke: '#213042', strokeThickness: 3 }).setOrigin(0.5).setDepth(8);
  }

  _buildHeartPickups() {
    const l = this._layout;
    const candidates = [
      { x: 590, y: 480 }, { x: 845, y: l.firstBridgeY - 20 }, { x: 1170, y: 480 },
      { x: 1560, y: l.stepping[0].y - 20 }, { x: 2040, y: l.shelfY - 22 },
      { x: 2320, y: l.shelfY + 82 }, { x: 2540, y: l.bridgeTwoY - 20 },
      { x: 2810, y: 480 }, { x: 3150, y: l.upperY - 22 },
    ];
    // Hearts are a rare aid, not a repeated resource on every attempt.
    const roll = Math.random();
    const count = roll < 0.30 ? 1 : 0;
    Phaser.Utils.Array.Shuffle(candidates).slice(0, count).forEach(point => {
      const heart = this.physics.add.staticImage(point.x, point.y, 'ss-heart-pickup').setScale(0.78).setDepth(10).refreshBody();
      this.physics.add.overlap(this._player, heart, () => this._collectHeart(heart), null, this);
      this.tweens.add({ targets: heart, y: heart.y - 7, duration: 750, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this._heartPickups.push(heart);
    });
  }

  _collectHeart(heart) {
    if (!heart.active) return;
    heart.disableBody(true, true); if (this._hp < 3) this._hp++; else if (!this._extraHp) { this._extraHp = true; this._hp = 4; } this._drawHearts();
    this.cameras.main.flash(100, 255, 120, 130);
  }

  _buildShieldPickups() {
    const l = this._layout;
    // A shield appears in roughly one of every five runs, on a reachable route.
    if (Math.random() >= 0.12) return;
    const point = Phaser.Utils.Array.GetRandom([
      { x: 920, y: l.firstBridgeY - 20 }, { x: 2040, y: l.shelfY - 22 },
      { x: 2540, y: l.bridgeTwoY - 20 }, { x: 3150, y: l.upperY - 22 },
    ]);
    const shield = this.physics.add.staticImage(point.x, point.y, 'ss-shield-pickup').setScale(0.9).setDepth(10).refreshBody();
    this.physics.add.overlap(this._player, shield, () => this._collectShield(shield), null, this);
    this.tweens.add({ targets: shield, angle: 360, duration: 1800, repeat: -1, ease: 'Linear' }); this._shieldPickups.push(shield);
  }

  _collectShield(shield) {
    if (!shield.active) return;
    shield.disableBody(true, true); this._shieldUntil = this.time.now + 7000;
    this.cameras.main.flash(130, 90, 190, 255);
  }

  _buildEnemies() {
    if (!this.anims.exists('ss-wraith-walk')) this.anims.create({ key: 'ss-wraith-walk', frames: Array.from({ length: 12 }, (_, i) => ({ key: `ss-wraith-${String(i).padStart(3, '0')}` })), frameRate: 9, repeat: -1 });
    const l = this._layout;
    [
      { x: 420, y: 430, a: 280, b: 580 }, { x: 820, y: 350, a: 750, b: 925 },
      { x: 1240, y: 430, a: 1090, b: 1430 }, { x: 1600, y: l.stepping[1].y - 70, a: 1530, b: 1710 },
      { x: 2060, y: l.shelfY - 60, a: 1995, b: 2220 }, { x: 2310, y: l.shelfY + 26, a: 2280, b: 2350 },
      { x: 2790, y: 430, a: 2730, b: 2830 }, { x: 2930, y: 350, a: 2870, b: 3020 },
      { x: 3200, y: l.upperY - 70, a: 3100, b: 3280 },
    ].forEach(def => {
      const sprite = this.physics.add.sprite(def.x, def.y, 'ss-wraith-000').setScale(0.12).setDepth(7).play('ss-wraith-walk');
      sprite.body.setSize(280, 300, true); sprite.setVelocityX(70);
      this._enemies.push({ sprite, ...def, dir: 1, nextAttack: this.time.now + Phaser.Math.Between(1900, 3700) });
    });
    const effects = { fire: 4, gas: 8, magic: 8, earth: 8, poison: 6 };
    Object.entries(effects).forEach(([name, frames]) => {
      const key = `ss-${name}-cast`;
      if (!this.anims.exists(key)) this.anims.create({ key, frames: this.anims.generateFrameNumbers(`ss-attack-${name}`, { start: 0, end: frames - 1 }), frameRate: 16, repeat: -1 });
    });
  }

  _buildHud() {
    this._heartGfx = this.add.graphics().setScrollFactor(0).setDepth(30); this._drawHearts();
    this.add.text(400, 18, `Busca a ${this._sheepName}, la oveja perdida`, { fontFamily: 'Georgia, serif', fontSize: '15px', color: '#f2dda0', stroke: '#172235', strokeThickness: 3 }).setOrigin(0.5).setScrollFactor(0).setDepth(30);
    this.add.text(16, 584, 'A/D o ←/→ mover · W/S o ↑/↓ cuerda · S/↓ agachar · W/↑/Espacio saltar', { fontFamily: 'Georgia, serif', fontSize: '11px', color: '#d5dcf0' }).setScrollFactor(0).setDepth(30);
    this._shieldText = this.add.text(778, 22, '', { fontFamily: 'Georgia, serif', fontSize: '12px', color: '#b8e8ff' }).setOrigin(1, 0).setScrollFactor(0).setDepth(30);
    const record = GameRecords.get('search-sheep');
    this.add.text(778, 42, `RÉCORD: ${record == null ? '—' : `${record.toFixed(1)} s`}`, { fontFamily: 'Georgia, serif', fontSize: '12px', color: '#b8e8ff' }).setOrigin(1, 0).setScrollFactor(0).setDepth(30);
    const leave = this.add.text(784, 584, '← Abandonar', { fontFamily: 'Georgia, serif', fontSize: '12px', color: '#d5dcf0' }).setOrigin(1, 1).setScrollFactor(0).setDepth(30).setInteractive({ useHandCursor: true });
    leave.on('pointerdown', () => this._returnToMenu());
    this.add.text(400, 562, 'PLAY: stick/cruceta mover · ✕ saltar · ○ borrar nombre · OPTIONS confirmar', { fontFamily: 'Georgia, serif', fontSize: '11px', color: '#d5dcf0' }).setOrigin(0.5).setScrollFactor(0).setDepth(30);
  }

  _drawHearts() { this._heartGfx.clear(); const visibleHearts = 3 + (this._extraHp ? 1 : 0); for (let i = 0; i < visibleHearts; i++) this._heartGfx.fillStyle(i < this._hp ? 0xe65d5d : 0x40506b, 1).fillCircle(22 + i * 27, 22, 10).lineStyle(1, 0xffaaaa, 0.8).strokeCircle(22 + i * 27, 22, 10); }
  _setupInput() { this._cursors = this.input.keyboard.createCursorKeys(); this._keys = this.input.keyboard.addKeys({ A: 65, D: 68, W: 87, S: 83 }); }

  _canLandOnPlatform(player, platform) {
    return player.body.velocity.y >= 0 && player.body.bottom <= platform.body.top + 18;
  }

  _setCrouch(crouching) {
    if (this._crouching === crouching) return;
    this._crouching = crouching;
    if (crouching) {
      const fullHeight = this._player.displayHeight;
      this._player.setScale(0.16, 0.105);
      this._player.y += (fullHeight - this._player.displayHeight) / 2;
      // Keep the body's bottom fixed instead of re-centering it in mid-air.
      this._player.body.setSize(190, 330, false).setOffset(75, 200);
    } else {
      const crouchedHeight = this._player.displayHeight;
      this._player.setScale(0.14, 0.14);
      this._player.y -= (this._player.displayHeight - crouchedHeight) / 2;
      this._player.body.setSize(190, 480, false).setOffset(75, 50);
    }
  }

  _buildPanels() {
    this._winPanel = this._panel(`${this._sheepName.toUpperCase()} ENCONTRADA`, `Encontraste a ${this._sheepName}.\n\n“No es la voluntad de vuestro Padre\nque se pierda uno de estos pequeños.”\n\nMateo 18:12–14`, '#f1d77e', 'VOLVER AL MENÚ', () => this._returnToMenu());
    this._deathPanel = this._panel('INTÉNTALO DE NUEVO', 'La oveja aún necesita que vuelvas a buscarla.', '#ed8585', 'REINTENTAR', () => this.scene.restart({ skipName: true }));
  }

  _launchAttack(enemy) {
    const source = enemy.sprite;
    if (enemy.dead || !source.active || this._phase !== 'playing') return;
    enemy.windingUp = false;
    const types = ['fire', 'gas', 'magic', 'earth', 'poison'];
    const type = types[(enemy.attackIndex || 0) % types.length];
    enemy.attackIndex = (enemy.attackIndex || 0) + 1;
    const projectile = this.physics.add.sprite(source.x, source.y - 12, `ss-attack-${type}`).setScale(1.08).setDepth(12).play(`ss-${type}-cast`);
    projectile.body.allowGravity = false;
    // The effects have transparent padding; collide with their visible center, not the square frame.
    const hitRadius = { fire: 8, gas: 20, magic: 16, earth: 10, poison: 13 }[type];
    const frameCenter = 36;
    projectile.body.setCircle(hitRadius, frameCenter - hitRadius, frameCenter - hitRadius);
    const dx = this._player.x - source.x, dy = this._player.y - source.y;
    const length = Math.max(1, Math.hypot(dx, dy));
    projectile.setVelocity(dx / length * 310, dy / length * 310).setFlipX(dx < 0);
    projectile.expiresAt = this.time.now + 2600;
    this.physics.add.overlap(this._player, projectile, () => {
      if (projectile.active) { this._takeDamage(projectile); projectile.destroy(); }
    });
    this._projectiles.push(projectile);
  }

  _telegraphAttack(enemy) {
    const source = enemy.sprite;
    enemy.windingUp = true;
    enemy.resumeVelocityX = source.body.velocity.x;
    source.setVelocityX(0).setTint(0xffb84f);
    enemy.chargeTween = this.tweens.add({ targets: source, scaleX: 0.145, scaleY: 0.145, duration: 280, yoyo: true, repeat: 1, ease: 'Sine.inOut' });
    this.time.delayedCall(460, () => {
      if (enemy.dead || !source.active) return;
      source.clearTint().setScale(0.12).setVelocityX(enemy.resumeVelocityX || 70);
      enemy.chargeTween = null;
      this._launchAttack(enemy);
    });
  }

  _killEnemy(enemy) {
    enemy.dead = true;
    if (enemy.chargeTween) enemy.chargeTween.stop();
    enemy.sprite.setVelocity(0, 0);
    enemy.sprite.body.enable = false;
    this.tweens.add({
      targets: enemy.sprite, y: enemy.sprite.y - 28, alpha: 0,
      scaleY: 0.04, duration: 320, ease: 'Sine.out',
      onComplete: () => { if (enemy.sprite.active) enemy.sprite.destroy(); }
    });
    this.cameras.main.flash(100, 255, 240, 120);
  }

  _panel(title, body, color, label, action) {
    const c = this.add.container(0, 0).setScrollFactor(0).setDepth(50).setVisible(false);
    c.add(this.add.graphics().fillStyle(0x000000, 0.76).fillRect(0, 0, 800, 600));
    c.add(this.add.graphics().fillStyle(0x101b31, 1).fillRoundedRect(150, 155, 500, 290, 16).lineStyle(2, 0x7188be, 1).strokeRoundedRect(150, 155, 500, 290, 16));
    c.add(this.add.text(400, 210, title, { fontFamily: 'Georgia, serif', fontSize: '25px', fontStyle: 'bold', color }).setOrigin(0.5));
    c.add(this.add.text(400, 290, body, { fontFamily: 'Georgia, serif', fontSize: '16px', color: '#d5def2', align: 'center', lineSpacing: 7 }).setOrigin(0.5));
    c.add(this.add.graphics().fillStyle(0x294e91, 1).fillRoundedRect(280, 370, 240, 42, 8)); c.add(this.add.text(400, 391, label, { fontFamily: 'Georgia, serif', fontSize: '14px', color: '#ffffff' }).setOrigin(0.5));
    const focusGfx = this.add.graphics().setScrollFactor(0);
    focusGfx.lineStyle(7, 0xffd700, 0.22).strokeRoundedRect(280, 370, 240, 42, 8);
    focusGfx.lineStyle(2, 0xffd700, 0.9).strokeRoundedRect(280, 370, 240, 42, 8);
    c.add(focusGfx);
    const zone = this.add.zone(400, 391, 240, 42).setScrollFactor(0).setDepth(51).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', action); zone.disableInteractive(); c._buttonZone = zone; return c;
  }

  update(time) {
    const pad = GamepadSupport.pad(this);
    if (this._abandonModal) {
      if (GamepadSupport.just(this, 'ab-yes', GamepadSupport.button(pad, 0))) { closeAbandonConfirm(this); this._returnToMenu(); }
      if (GamepadSupport.just(this, 'ab-no', GamepadSupport.button(pad, 1))) closeAbandonConfirm(this);
      return;
    }
    if (this._phase === 'playing' && GamepadSupport.just(this, 'ab-open', GamepadSupport.button(pad, 1))) {
      showAbandonConfirm(this, '¿Abandonar y volver al menú?', () => this._returnToMenu());
      return;
    }
    if (this._phase === 'name') {
      if (GamepadSupport.just(this, 'name-left', GamepadSupport.left(pad))) this._controllerCharIndex = (this._controllerCharIndex + this._controllerChars.length - 1) % this._controllerChars.length;
      if (GamepadSupport.just(this, 'name-right', GamepadSupport.right(pad))) this._controllerCharIndex = (this._controllerCharIndex + 1) % this._controllerChars.length;
      if (this._controllerLetter) this._controllerLetter.setText(this._controllerChars[this._controllerCharIndex]);
      if (GamepadSupport.just(this, 'name-add', GamepadSupport.button(pad, 0)) && this._sheepName.length < 18) { this._sheepName += this._controllerChars[this._controllerCharIndex]; this._nameValue.setText(this._sheepName).setColor('#fff4bf'); }
      if (GamepadSupport.just(this, 'name-back', GamepadSupport.button(pad, 1))) { this._sheepName = this._sheepName.slice(0, -1); this._nameValue.setText(this._sheepName || 'Escribe su nombre').setColor(this._sheepName ? '#fff4bf' : '#7f91b8'); }
      if (GamepadSupport.just(this, 'name-start', GamepadSupport.button(pad, 9))) this._confirmName();
      return;
    }
    if (this._phase === 'dead') {
      if (GamepadSupport.just(this, 'dead-retry', GamepadSupport.button(pad, 0) || GamepadSupport.button(pad, 9))) this.scene.restart({ skipName: true });
      return;
    }
    if (this._phase === 'won') {
      if (GamepadSupport.just(this, 'won-menu', GamepadSupport.button(pad, 0) || GamepadSupport.button(pad, 9))) this._returnToMenu();
      return;
    }
    if (this._phase !== 'playing') return;
    const p = this._player, body = p.body, left = this._cursors.left.isDown || this._keys.A.isDown || GamepadSupport.left(pad), right = this._cursors.right.isDown || this._keys.D.isDown || GamepadSupport.right(pad);
    const up = this._cursors.up.isDown || this._keys.W.isDown || GamepadSupport.up(pad), down = this._cursors.down.isDown || this._keys.S.isDown || GamepadSupport.down(pad);
    const rope = this._ropes.find(r => Math.abs(p.x - r.x) < 24 && p.y > r.top - 16 && p.y < r.bottom + 16);
    if (rope && (up || down || this._onRope)) {
      this._setCrouch(false);
      this._onRope = rope; body.allowGravity = false; body.setAccelerationY(0); p.setVelocityX(0); p.setVelocityY(up ? -155 : down ? 155 : 0); p.x = Phaser.Math.Linear(p.x, rope.x, 0.22);
      if ((!up && !down) || p.y <= rope.top - 4 || p.y >= rope.bottom + 4) { this._onRope = null; body.allowGravity = true; }
    } else {
      this._onRope = null; body.allowGravity = true;
      const crouch = down && (body.blocked.down || body.touching.down || body.onFloor());
      this._setCrouch(crouch);
      const speed = crouch ? 125 : 230;
      if (left) { p.setVelocityX(-speed); p.setFlipX(true); } else if (right) { p.setVelocityX(speed); p.setFlipX(false); } else p.setVelocityX(0);
      const jump = Phaser.Input.Keyboard.JustDown(this._cursors.up) || Phaser.Input.Keyboard.JustDown(this._cursors.space) || Phaser.Input.Keyboard.JustDown(this._keys.W) || GamepadSupport.just(this, 'sheep-jump', GamepadSupport.button(pad, 0));
      const jumpHeld = up || this._cursors.space.isDown || GamepadSupport.button(pad, 0);
      // Hollow-Knight-style variable jump: a tap hops low, holding the key
      // briefly counters gravity and reaches the full platforming height.
      if (jump && body.blocked.down && !crouch) {
        p.setVelocityY(-310); this._jumpHoldUntil = time + 165;
        this.tweens.add({ targets: p, scaleX: 0.17, scaleY: 0.12, duration: 75, yoyo: true });
      }
      if (body.velocity.y < 0 && jumpHeld && time < this._jumpHoldUntil) body.setAccelerationY(-1120);
      else body.setAccelerationY(0);
    }
    if (body.blocked.down && (left || right)) p.play('ss-walk', true); else if (body.blocked.down) { p.stop(); p.setFrame(0); }
    const camView = this.cameras.main.worldView;
    this._enemies.forEach(e => {
      if (e.dead) return;
      if (e.sprite.x <= e.a) { e.sprite.setVelocityX(70); e.sprite.setFlipX(false); }
      if (e.sprite.x >= e.b) { e.sprite.setVelocityX(-70); e.sprite.setFlipX(true); }
      const inCamView = e.sprite.x >= camView.x - 80 && e.sprite.x <= camView.right + 80;
      const closeEnough = inCamView && Math.abs(e.sprite.x - p.x) < 520 && Math.abs(e.sprite.y - p.y) < 210;
      if (closeEnough && !e.windingUp && this.time.now >= e.nextAttack) {
        this._telegraphAttack(e); e.nextAttack = this.time.now + Phaser.Math.Between(3100, 5000);
      }
    });
    this._projectiles = this._projectiles.filter(projectile => {
      if (!projectile.active || this.time.now >= projectile.expiresAt || projectile.x < 0 || projectile.x > this._WORLD_W || projectile.y < 0 || projectile.y > 640) {
        if (projectile.active) projectile.destroy();
        return false;
      }
      return true;
    });
    this._drawHitboxes();
    if (p.x > 1050) this._checkpoint = { x: 1060, y: 420 }; if (p.x > 1780) this._checkpoint = { x: 1800, y: 430 }; if (p.x > 2720) this._checkpoint = { x: 2740, y: 430 };
    if (p.y > 640) { this._takeDamage(); this._respawn(); }
    this._water.tilePositionX += 0.7; this._water2.tilePositionX += 0.7;
    if (this._shieldText) this._shieldText.setText(this.time.now < this._shieldUntil ? `ESCUDO ${Math.ceil((this._shieldUntil - this.time.now) / 1000)} s` : '');
  }

  _respawn() { this._player.setPosition(this._checkpoint.x, this._checkpoint.y).setVelocity(0, 0); }
  _drawHitboxes() {
    if (!this._hitboxGfx) return;
    this._hitboxGfx.clear();
    if (!this._showHitboxes) return;
    const playerBody = this._player && this._player.body;
    if (playerBody) this._hitboxGfx.lineStyle(2, 0x55eaff, 0.95).strokeRect(playerBody.x, playerBody.y, playerBody.width, playerBody.height);
    this._projectiles.forEach(projectile => {
      if (!projectile.active || !projectile.body) return;
      const body = projectile.body;
      if (body.isCircle) this._hitboxGfx.lineStyle(2, 0xff5f69, 0.95).strokeCircle(body.center.x, body.center.y, body.radius);
      else this._hitboxGfx.lineStyle(2, 0xff5f69, 0.95).strokeRect(body.x, body.y, body.width, body.height);
    });
  }
  _takeDamage(from) {
    if (this.time.now < this._invulnUntil || this._phase !== 'playing') return;
    if (this.time.now < this._shieldUntil) { this.cameras.main.flash(80, 100, 205, 255); return; }
    this._hp--; if (this._extraHp && this._hp <= 3) this._extraHp = false; this._invulnUntil = this.time.now + 1400; this._drawHearts(); this.cameras.main.shake(160, 0.009);
    if (from) this._player.setVelocity(this._player.x < from.x ? -210 : 210, -280);
    this.tweens.add({ targets: this._player, alpha: 0.25, duration: 90, yoyo: true, repeat: 6, onComplete: () => this._player.setAlpha(1) });
    if (this._hp <= 0) {
      this._phase = 'dead';
      this._projectiles.forEach(projectile => { if (projectile.active) projectile.destroy(); }); this._projectiles = [];
      const p = this._player;
      p.setVelocity(0, 0); p.body.allowGravity = false;
      const light = this.add.circle(p.x, p.y, 20, 0xfff3b0, 0.9).setDepth(18);
      this.tweens.add({ targets: light, scale: 5, alpha: 0, duration: 900, ease: 'Sine.out', onComplete: () => light.destroy() });
      this.tweens.add({
        targets: p, y: p.y - 210, alpha: 0, scaleX: 0.19, scaleY: 0.19, duration: 900, ease: 'Sine.in',
        onComplete: () => {
          p.setVisible(false); p.body.enable = false;
          this._deathPanel.setVisible(true).setAlpha(0); this._deathPanel._buttonZone.setInteractive({ useHandCursor: true });
          this.tweens.add({ targets: this._deathPanel, alpha: 1, duration: 350 });
        },
      });
    }
  }
  _win() { if (this._phase !== 'playing') return; this._phase = 'won'; const seconds = (this.time.now - this._runStartedAt) / 1000; GameRecords.low('search-sheep', seconds); if (GameData.playMode !== 'casual') GameData.MINIGAMES[3].completed = true; this._player.setVelocity(0, 0); this.cameras.main.flash(500, 255, 244, 150); this._winPanel.setVisible(true).setAlpha(0); this._winPanel._buttonZone.setInteractive({ useHandCursor: true }); this.tweens.add({ targets: this._winPanel, alpha: 1, duration: 450 }); }
  _returnToMenu() { this.cameras.main.fadeOut(300, 0, 0, 0); this.time.delayedCall(300, () => { this.scene.stop(); this.scene.resume(GameData.returnScene || 'MenuScene'); }); }
}

// Juego 5 — Mateo 6:25–34. Balance values live here for easy playtesting.
const BIRDS_FLOWERS_CONFIG = {
  duration: 50,
  birdTarget: 30,
  flowerTarget: 30,
  birdSpawn: { initialInterval: 1150, minimumInterval: 520, acceleration: 0.975 },
  flowerSpawn: { initialInterval: 1050, minimumInterval: 560, acceleration: 0.978 },
  flowerVisibleFor: 3600,
};

class BirdsFlowersScene extends Phaser.Scene {
  constructor() { super('BirdsFlowersScene'); }

  preload() {
    const root = 'sprites/birds-and-flowers/';
    // The supplied flying-birds sheet contains profile-facing flight frames.
    if (!this.textures.exists('bf-bird-side')) this.load.spritesheet('bf-bird-side', `${root}birds/flighing-birds.png`, { frameWidth: 32, frameHeight: 32 });
    if (!this.textures.exists('bf-seed-pointer')) this.load.image('bf-seed-pointer', `${root}pointers/seeds.png`);
    if (!this.textures.exists('bf-brush-pointer')) this.load.image('bf-brush-pointer', `${root}pointers/brush.png`);
    this._flowerNames = ['Cosmo', 'Daffodil', 'Daisy', 'Lily', 'Orchid', 'Pansy', 'Poppy', 'Rose', 'Sunflower', 'Tulip'];
    this._flowerNames.forEach(name => {
      if (!this.textures.exists(`bf-plain-${name}`)) this.load.image(`bf-plain-${name}`, `${root}Flowers/Flowers_Separated/Flowers_Without_Outline/${name}.png`);
      if (!this.textures.exists(`bf-color-${name}`)) this.load.image(`bf-color-${name}`, `${root}Flowers/Flowers_Separated/Flowers_With_Ouline/${name}OUTLINED.png`);
    });
  }

  create() {
    this._W = 800; this._H = 600;
    this._createAnimation();
    this._buildWorld();
    this._resetState();
    this._buildHud();
    this._buildIntro();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._stopGameplay());
  }

  _createAnimation() {
    if (!this.anims.exists('bf-bird-fly')) this.anims.create({ key: 'bf-bird-fly', frames: this.anims.generateFrameNumbers('bf-bird-side', { start: 12, end: 17 }), frameRate: 12, repeat: -1 });
  }

  _buildWorld() {
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x62b9e8, 0x62b9e8, 0xd9f4f4, 0xd9f4f4, 1).fillRect(0, 0, this._W, this._H);
    const clouds = this.add.graphics().setDepth(1).fillStyle(0xffffff, 0.38);
    [[100, 100], [330, 155], [640, 84]].forEach(([x, y]) => clouds.fillCircle(x, y, 27).fillCircle(x + 32, y - 9, 34).fillCircle(x + 66, y, 23));
    const hills = this.add.graphics().setDepth(2);
    hills.fillStyle(0x80bf73, 1).fillTriangle(0, 440, 225, 255, 450, 440).fillTriangle(310, 440, 560, 235, 800, 440);
    hills.fillStyle(0x559252, 1).fillTriangle(0, 468, 195, 330, 420, 468).fillTriangle(360, 468, 670, 310, 800, 468);
    hills.fillStyle(0x74ae4c, 1).fillRect(0, 420, this._W, 180);
    hills.fillStyle(0x8b5b39, 1).fillRect(0, 526, this._W, 74);
    hills.fillStyle(0xb27a4a, 1).fillRect(0, 526, this._W, 9);
  }

  _resetState() {
    this._playing = false; this._ended = false; this._birdsFed = 0; this._flowersPainted = 0;
    this._birds = []; this._flowers = []; this._events = []; this._elapsed = 0;
    this._birdInterval = BIRDS_FLOWERS_CONFIG.birdSpawn.initialInterval;
    this._flowerInterval = BIRDS_FLOWERS_CONFIG.flowerSpawn.initialInterval;
    this._nextBirdAt = 0; this._nextFlowerAt = 0;
    this._gamepadPointer = { x: 400, y: 300 };
  }

  _buildHud() {
    const panel = this.add.graphics().setDepth(20).fillStyle(0x142940, 0.86).fillRoundedRect(14, 12, 772, 51, 12).lineStyle(2, 0xe4c568, 0.8).strokeRoundedRect(14, 12, 772, 51, 12);
    this._timeText = this.add.text(34, 37, 'Tiempo: 45', { fontFamily: 'Georgia, serif', fontSize: '21px', fontStyle: 'bold', color: '#fff4bb' }).setOrigin(0, 0.5).setDepth(21);
    this._birdText = this.add.text(300, 37, '', { fontFamily: 'Georgia, serif', fontSize: '18px', color: '#ffffff' }).setOrigin(0.5).setDepth(21);
    this._flowerText = this.add.text(590, 37, '', { fontFamily: 'Georgia, serif', fontSize: '18px', color: '#ffffff' }).setOrigin(0.5).setDepth(21);
    this._recordText = this.add.text(786, 72, `RÉCORD: ${GameRecords.get('birds-flowers') || 0}`, { fontFamily: 'Georgia, serif', fontSize: '12px', color: '#fff4bb', stroke: '#365939', strokeThickness: 2 }).setOrigin(1, 0).setDepth(21);
    const leave = this.add.text(786, 586, '← Abandonar', { fontFamily: 'Georgia, serif', fontSize: '12px', color: '#f5f2dc', stroke: '#4d3826', strokeThickness: 2 }).setOrigin(1, 1).setDepth(22).setInteractive({ useHandCursor: true });
    leave.on('pointerdown', () => this._returnToMenu());
    this.add.text(400, 580, 'PLAY: stick/cruceta mueve el puntero · ✕ activar', { fontFamily: 'Georgia, serif', fontSize: '11px', color: '#f7ffe0', stroke: '#365939', strokeThickness: 2 }).setOrigin(0.5).setDepth(22);
    this._updateHud();
    this._gamepadPointerSprite = this.add.image(400, 300, 'bf-seed-pointer').setScale(0.25).setDepth(25).setVisible(false);
  }

  _buildIntro() {
    this._intro = this.add.container(0, 0).setDepth(40);
    this._intro.add(this.add.graphics().fillStyle(0x071325, 0.76).fillRect(0, 0, this._W, this._H));
    this._intro.add(this.add.text(400, 170, 'AVES Y FLORES', { fontFamily: 'Georgia, serif', fontSize: '34px', fontStyle: 'bold', color: '#ffe891', stroke: '#203756', strokeThickness: 5 }).setOrigin(0.5));
    this._intro.add(this.add.text(400, 232, 'En el cielo: apunta y haz clic a las aves para alimentarlas.\nEn el suelo: apunta y haz clic a las flores para colorearlas.', { fontFamily: 'Georgia, serif', fontSize: '16px', color: '#eef7ff', align: 'center', lineSpacing: 7 }).setOrigin(0.5));
    this._intro.add(this.add.text(400, 308, 'Meta: 30 aves alimentadas · 30 flores coloreadas\nTienes 50 segundos.', { fontFamily: 'Georgia, serif', fontSize: '17px', color: '#cbdcf5', align: 'center', lineSpacing: 8 }).setOrigin(0.5));
    const button = this.add.rectangle(400, 390, 220, 52, 0x2d7a4d).setStrokeStyle(2, 0xcce989).setInteractive({ useHandCursor: true });
    const label = this.add.text(400, 390, 'COMENZAR', { fontFamily: 'Georgia, serif', fontSize: '19px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
    button.on('pointerover', () => button.setFillStyle(0x409a60)); button.on('pointerout', () => button.setFillStyle(0x2d7a4d));
    button.on('pointerdown', () => this._beginGame());
    this._intro.add([button, label]);
  }

  _startGame() {
    this._playing = true; this._startedAt = this.time.now; this._nextBirdAt = this.time.now + 250; this._nextFlowerAt = this.time.now + 600;
    this._spawnTicker = this.time.addEvent({ delay: 100, loop: true, callback: this._tickSpawns, callbackScope: this });
    this._events.push(this._spawnTicker);
    // Global flower click handler: bypasses Phaser z-order so overlapping flowers are always reachable.
    // Finds all flowers whose bounding box contains the click, then picks the closest center.
    this._flowerClickHandler = (pointer) => {
      if (!this._playing) return;
      const px = pointer.x, py = pointer.y;
      const hit = this._flowers.filter(f => {
        if (!f.active || f.painted) return false;
        const w = f.displayWidth, h = f.displayHeight;
        return px >= f.x - w / 2 && px <= f.x + w / 2 && py >= f.y - h && py <= f.y;
      });
      if (!hit.length) return;
      hit.sort((a, b) =>
        Phaser.Math.Distance.Between(a.x, a.y - a.displayHeight / 2, px, py) -
        Phaser.Math.Distance.Between(b.x, b.y - b.displayHeight / 2, px, py)
      );
      this.paintFlower(hit[0]);
    };
    this.input.on('pointerdown', this._flowerClickHandler);
  }

  _beginGame() { if (!this._intro) return; this._intro.destroy(true); this._intro = null; this._startGame(); }

  _tickSpawns() {
    if (!this._playing) return;
    const now = this.time.now;
    if (now >= this._nextBirdAt) { this.spawnBird(); this._birdInterval = Math.max(BIRDS_FLOWERS_CONFIG.birdSpawn.minimumInterval, this._birdInterval * BIRDS_FLOWERS_CONFIG.birdSpawn.acceleration); this._nextBirdAt = now + this._birdInterval; }
    if (now >= this._nextFlowerAt) { this.spawnFlower(); this._flowerInterval = Math.max(BIRDS_FLOWERS_CONFIG.flowerSpawn.minimumInterval, this._flowerInterval * BIRDS_FLOWERS_CONFIG.flowerSpawn.acceleration); this._nextFlowerAt = now + this._flowerInterval; }
  }

  spawnBird() {
    if (!this._playing) return;
    const leftToRight = Math.random() < 0.5, y = Phaser.Math.Between(110, 390), x = leftToRight ? -50 : 850;
    const bird = this.add.sprite(x, y, 'bf-bird-side').setScale(2.1).setDepth(8).setFlipX(leftToRight).play('bf-bird-fly').setInteractive({ useHandCursor: true });
    bird.fed = false; this._birds.push(bird); bird.on('pointerdown', () => this.feedBird(bird));
    const travel = Phaser.Math.Between(3000, 4300);
    this.tweens.add({ targets: bird, x: leftToRight ? 850 : -50, y: y + Phaser.Math.Between(-42, 42), duration: travel, ease: 'Linear', onComplete: () => this._destroyObject(bird, this._birds) });
    this.tweens.add({ targets: bird, y: y - 10, duration: 280, yoyo: true, repeat: Math.ceil(travel / 560), ease: 'Sine.inOut' });
  }

  feedBird(bird) {
    if (!this._playing || bird.fed || !bird.active) return;
    bird.fed = true; bird.disableInteractive(); bird.setTint(0xffd66b); this._birdsFed++; this._updateHud(); this._floatScore(bird.x, bird.y - 38, '+1 ave', '#fff0a0');
    this.tweens.add({ targets: bird, scale: 1.42, duration: 150, yoyo: true, ease: 'Sine.out' });
  }

  spawnFlower() {
    if (!this._playing) return;
    const name = Phaser.Utils.Array.GetRandom(this._flowerNames), occupied = this._flowers.filter(f => f.active).map(f => f.x);
    let x = Phaser.Math.Between(35, 765), tries = 8;
    while (tries-- && occupied.some(px => Math.abs(px - x) < 42)) x = Phaser.Math.Between(35, 765);
    const flower = this.add.image(x, 552, `bf-plain-${name}`).setOrigin(0.5, 1).setScale(2.05, 0.05).setDepth(10).setTint(0x9a9a9a);
    flower.painted = false; flower.nameKey = name; flower.restY = Phaser.Math.Between(485, 516); this._flowers.push(flower);
    this.tweens.add({ targets: flower, y: flower.restY, scaleY: 2.05, duration: 420, ease: 'Back.out', onComplete: () => {
      if (!flower.active || flower.painted) return;
      const hide = this.time.delayedCall(BIRDS_FLOWERS_CONFIG.flowerVisibleFor, () => this._hideFlower(flower)); this._events.push(hide);
    } });
  }

  paintFlower(flower) {
    if (!this._playing || flower.painted || !flower.active) return;
    flower.painted = true; flower.setTexture(`bf-color-${flower.nameKey}`).clearTint(); this._flowersPainted++; this._updateHud(); this._floatScore(flower.x, flower.y - 65, '+1 flor', '#fff49b');
    this.tweens.add({ targets: flower, scaleX: 2.55, scaleY: 2.55, duration: 120, yoyo: true, ease: 'Sine.out', onComplete: () => {
      const remove = this.time.delayedCall(900, () => this._destroyObject(flower, this._flowers)); this._events.push(remove);
    } });
  }

  _hideFlower(flower) {
    if (!this._playing || !flower.active || flower.painted) return;
    this.tweens.add({ targets: flower, y: 552, scaleY: 0.05, duration: 320, ease: 'Sine.in', onComplete: () => this._destroyObject(flower, this._flowers) });
  }

  _floatScore(x, y, message, color) {
    const score = this.add.text(x, y, message, { fontFamily: 'Georgia, serif', fontSize: '18px', fontStyle: 'bold', color, stroke: '#26354b', strokeThickness: 3 }).setOrigin(0.5).setDepth(30);
    this.tweens.add({ targets: score, y: y - 35, alpha: 0, duration: 620, ease: 'Sine.out', onComplete: () => score.destroy() });
  }

  _updateHud() {
    const bDone = this._birdsFed >= BIRDS_FLOWERS_CONFIG.birdTarget, fDone = this._flowersPainted >= BIRDS_FLOWERS_CONFIG.flowerTarget;
    this._birdText.setText(`${bDone ? '✓ ' : ''}Aves: ${this._birdsFed} / ${BIRDS_FLOWERS_CONFIG.birdTarget}`).setColor(bDone ? '#b8f28e' : '#ffffff');
    this._flowerText.setText(`${fDone ? '✓ ' : ''}Flores: ${this._flowersPainted} / ${BIRDS_FLOWERS_CONFIG.flowerTarget}`).setColor(fDone ? '#b8f28e' : '#ffffff');
  }

  _updateGamepadPointer(pad, delta) {
    if (!this._gamepadPointerSprite) return;
    if (!pad) { this._gamepadPointerSprite.setVisible(false); return; }
    const dx = (GamepadSupport.right(pad) ? 1 : 0) - (GamepadSupport.left(pad) ? 1 : 0);
    const dy = (GamepadSupport.down(pad) ? 1 : 0) - (GamepadSupport.up(pad) ? 1 : 0);
    this._gamepadPointer.x = Phaser.Math.Clamp(this._gamepadPointer.x + dx * 390 * delta / 1000, 18, 782);
    this._gamepadPointer.y = Phaser.Math.Clamp(this._gamepadPointer.y + dy * 390 * delta / 1000, 84, 565);
    const skyPointer = this._gamepadPointer.y < 430;
    if (skyPointer && this._pointerKind !== 'seed') {
      this._gamepadPointerSprite.setTexture('bf-seed-pointer').setOrigin(0.5).setScale(0.25); this._pointerKind = 'seed';
    } else if (!skyPointer && this._pointerKind !== 'brush') {
      // Anchor the brush at its bristles, so the tip is the actual selection point.
      this._gamepadPointerSprite.setTexture('bf-brush-pointer').setOrigin(0.23, 0.22).setScale(0.065); this._pointerKind = 'brush';
    }
    this._gamepadPointerSprite.setPosition(this._gamepadPointer.x, this._gamepadPointer.y).setVisible(true);
  }

  _activateGamepadTarget() {
    const candidates = [...this._birds.filter(b => b.active && !b.fed), ...this._flowers.filter(f => f.active && !f.painted)];
    const target = candidates.sort((a, b) => Phaser.Math.Distance.Between(a.x, a.y, this._gamepadPointer.x, this._gamepadPointer.y) - Phaser.Math.Distance.Between(b.x, b.y, this._gamepadPointer.x, this._gamepadPointer.y))[0];
    if (!target || Phaser.Math.Distance.Between(target.x, target.y, this._gamepadPointer.x, this._gamepadPointer.y) > 42) return;
    if (this._birds.includes(target)) this.feedBird(target); else this.paintFlower(target);
  }

  update(time, delta) {
    const pad = GamepadSupport.pad(this);
    if (this._abandonModal) {
      if (GamepadSupport.just(this, 'ab-yes', GamepadSupport.button(pad, 0))) { closeAbandonConfirm(this); this._returnToMenu(); }
      if (GamepadSupport.just(this, 'ab-no', GamepadSupport.button(pad, 1))) closeAbandonConfirm(this);
      return;
    }
    if (this._ended) {
      if (this._endAction && GamepadSupport.just(this, 'end-confirm', GamepadSupport.button(pad, 0) || GamepadSupport.button(pad, 9))) this._endAction();
      return;
    }
    if (this._playing && GamepadSupport.just(this, 'ab-open', GamepadSupport.button(pad, 1))) {
      showAbandonConfirm(this, '¿Abandonar y volver al menú?', () => this._returnToMenu());
      return;
    }
    if (!this._playing) { if (this._intro && GamepadSupport.just(this, 'birds-start', GamepadSupport.button(pad, 0) || GamepadSupport.button(pad, 9))) this._beginGame(); return; }
    this._updateGamepadPointer(pad, delta);
    if (GamepadSupport.just(this, 'birds-click', GamepadSupport.button(pad, 0))) this._activateGamepadTarget();
    const remaining = Math.max(0, BIRDS_FLOWERS_CONFIG.duration - (this.time.now - this._startedAt) / 1000);
    this._timeText.setText(`Tiempo: ${Math.ceil(remaining)}`);
    if (remaining <= 10) { this._timeText.setColor('#ffb0a0'); if (!this._urgent) { this._urgent = true; this.tweens.add({ targets: this._timeText, scale: 1.13, duration: 250, yoyo: true, repeat: -1 }); } }
    if (remaining <= 0) this._finishGame();
  }

  _finishGame() {
    if (this._ended) return; this._ended = true; this._playing = false; this._stopGameplay();
    this._birds.forEach(b => { if (b.active) b.disableInteractive(); }); this._flowers.forEach(f => { if (f.active) f.disableInteractive(); });
    const win = this._birdsFed >= BIRDS_FLOWERS_CONFIG.birdTarget && this._flowersPainted >= BIRDS_FLOWERS_CONFIG.flowerTarget;
    const score = this._birdsFed + this._flowersPainted;
    const newRecord = GameRecords.high('birds-flowers', score);
    if (win && GameData.playMode !== 'casual') GameData.MINIGAMES[4].completed = true;
    this._showResult(win, score, newRecord);
  }

  _stopGameplay() {
    (this._events || []).forEach(event => { if (event && !event.hasDispatched) event.remove(false); }); this._events = [];
    if (this._flowerClickHandler) { this.input.off('pointerdown', this._flowerClickHandler); this._flowerClickHandler = null; }
  }
  _destroyObject(object, list) { if (!object || !object.active) return; const index = list.indexOf(object); if (index >= 0) list.splice(index, 1); object.destroy(); }

  _showResult(win, score, newRecord) {
    const c = this.add.container(0, 0).setDepth(50); c.add(this.add.graphics().fillStyle(0x061224, 0.84).fillRect(0, 0, 800, 600));
    const border = win ? 0x9bd375 : 0xe68778, title = win ? '¡LO LOGRASTE!' : '¡SE ACABÓ EL TIEMPO!';
    c.add(this.add.graphics().fillStyle(0x142641, 1).fillRoundedRect(130, 115, 540, 385, 18).lineStyle(3, border, 1).strokeRoundedRect(130, 115, 540, 385, 18));
    c.add(this.add.text(400, 168, title, { fontFamily: 'Georgia, serif', fontSize: '29px', fontStyle: 'bold', color: win ? '#d8f6a8' : '#ffb5a5' }).setOrigin(0.5));
    c.add(this.add.text(400, 230, `Aves alimentadas: ${this._birdsFed} / ${BIRDS_FLOWERS_CONFIG.birdTarget}\nFlores pintadas: ${this._flowersPainted} / ${BIRDS_FLOWERS_CONFIG.flowerTarget}\nPuntos: ${score} · Récord: ${GameRecords.get('birds-flowers')}${newRecord ? ' ¡NUEVO!' : ''}`, { fontFamily: 'Georgia, serif', fontSize: '18px', color: '#f2f5ff', align: 'center', lineSpacing: 8 }).setOrigin(0.5));
    const body = win ? 'Dios alimenta a las aves y viste las flores del campo.\nSi Él cuida de ellas, cuánto más cuidará de nosotros.\n\nMateo 6:25–34' : `${this._birdsFed < BIRDS_FLOWERS_CONFIG.birdTarget ? 'Faltaron aves por alimentar. ' : ''}${this._flowersPainted < BIRDS_FLOWERS_CONFIG.flowerTarget ? 'Faltaron flores por pintar.' : ''}`;
    c.add(this.add.text(400, 337, body, { fontFamily: 'Georgia, serif', fontSize: win ? '16px' : '18px', color: '#cbdcf5', align: 'center', lineSpacing: 8, wordWrap: { width: 455 } }).setOrigin(0.5));
    const endAction = () => win ? this._returnToMenu() : this.scene.restart();
    const label = win ? 'VOLVER AL MENÚ' : 'INTENTAR NUEVAMENTE'; const button = this.add.rectangle(400, 447, 245, 46, win ? 0x347844 : 0x88504b).setStrokeStyle(2, border).setInteractive({ useHandCursor: true });
    c.add([button, this.add.text(400, 447, label, { fontFamily: 'Georgia, serif', fontSize: '16px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5)]);
    button.on('pointerdown', endAction);
    this._endAction = endAction;
    this._endFocusGfx = this.add.graphics().setDepth(52);
    this._endFocusGfx.lineStyle(7, 0xffd700, 0.22).strokeRoundedRect(278, 424, 245, 46, 12);
    this._endFocusGfx.lineStyle(2, 0xffd700, 0.9).strokeRoundedRect(278, 424, 245, 46, 12);
  }

  _returnToMenu() { this._stopGameplay(); this.cameras.main.fadeOut(260, 0, 0, 0); this.time.delayedCall(260, () => { this.scene.stop(); this.scene.resume(GameData.returnScene || 'MenuScene'); }); }
}

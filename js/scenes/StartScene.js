class StartScene extends Phaser.Scene {
  constructor() { super('StartScene'); }

  preload() {
    // Load mountain layers here — cached globally for all scenes
    const base = 'sprites/craftpix-net-773023-free-mountain-backgrounds-pixel-art/m1/';
    this.load.image('mt-sky', base + '1.png');
    this.load.image('mt-clouds', base + '2.png');
    this.load.image('mt-peak', base + '3.png');
    this.load.image('mt-hills', base + '4.png');
    this.load.image('mt-grass', base + '5.png');
  }

  create() {
    const W = 800, H = 600;


    buildMountainBg(this, W, H);

    // Light readable overlay so text pops
    const ov = this.add.graphics();
    ov.fillStyle(0x000000, 0.55);
    ov.fillRect(0, 0, W, H);

    // Reference
    this.add.text(W / 2, H * 0.26, 'Mateo 7:7–11', {
      fontSize: '14px',
      fontFamily: 'Georgia, serif',
      color: '#c8b070',
      letterSpacing: 3,
    }).setOrigin(0.5);

    // Title
    this.add.text(W / 2, H * 0.37, 'LA ESTACIÓN', {
      fontSize: '36px',
      fontFamily: 'Georgia, "Times New Roman", serif',
      color: '#e8d090',
      fontStyle: 'bold',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    // Rule
    const rule = this.add.graphics();
    rule.lineStyle(1, 0x806040, 0.5);
    rule.lineBetween(180, H * 0.48, 620, H * 0.48);

    // Body text
    this.add.text(W / 2, H * 0.57, '"Pedid, buscad y llamad.\nExplora las Escrituras y completa cada desafío."', {
      fontSize: '16px',
      fontFamily: 'Georgia, "Times New Roman", serif',
      color: '#b8b8d8',
      align: 'center',
      fontStyle: 'italic',
      lineSpacing: 7,
    }).setOrigin(0.5);

    // ENTRAR button
    const btnX = W / 2, btnY = H * 0.74;
    const btnGfx = this.add.graphics();
    this._drawBtn(btnGfx, btnX, btnY, false);

    this.add.text(btnX, btnY, 'ENTRAR', {
      fontSize: '18px',
      fontFamily: 'Georgia, serif',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(1);

    const zone = this.add.zone(btnX, btnY, 200, 48).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => { btnGfx.clear(); this._drawBtn(btnGfx, btnX, btnY, true); });
    zone.on('pointerout', () => { btnGfx.clear(); this._drawBtn(btnGfx, btnX, btnY, false); });
    zone.on('pointerdown', () => this._enterStory());

    const casual = this.add.text(W / 2, H * 0.88, 'JUEGOS CASUALES', { fontSize: '11px', fontFamily: 'Georgia, serif', color: '#9fcdbd', letterSpacing: 1 }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    casual.on('pointerover', () => casual.setColor('#e0f6d9'));
    casual.on('pointerout', () => casual.setColor('#9fcdbd'));
    casual.on('pointerdown', () => this._showCasualGate());

    this._startChoice = 0;
    this._startFocusGfx = this.add.graphics().setDepth(4);
    this._startOptions = [
      { x: btnX, y: btnY, width: 200, height: 48, label: null },
      { x: W / 2, y: H * 0.88, width: 210, height: 30, label: casual },
    ];
    this.add.text(W / 2, H - 12, 'PLAY: cruceta ↑/↓ elegir · ✕ u OPTIONS confirmar', {
      fontSize: '11px', fontFamily: 'Georgia, serif', color: '#b9c8e8', stroke: '#030611', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(4);
    this._refreshStartFocus();

    this.cameras.main.fadeIn(700, 0, 0, 0);
  }

  _drawBtn(g, x, y, hovered, casual = false) {
    const width = casual ? 240 : 200, height = casual ? 42 : 48;
    g.fillStyle(casual ? (hovered ? 0x285454 : 0x173838) : (hovered ? 0x2030a0 : 0x101a70), 1);
    g.fillRoundedRect(x - width / 2, y - height / 2, width, height, 10);
    g.lineStyle(2, casual ? (hovered ? 0x79c6b3 : 0x428675) : (hovered ? 0x6090ff : 0x3050c0), 1);
    g.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 10);
  }

  _enterStory() {
    GameData.playMode = 'story';
    GameData.returnScene = 'MenuScene';
    if (window.startGameMusic) window.startGameMusic();
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.time.delayedCall(500, () => this.scene.start('MenuScene'));
  }

  _refreshStartFocus() {
    if (!this._startFocusGfx || !this._startOptions) return;
    const option = this._startOptions[this._startChoice];
    this._startFocusGfx.clear();
    this._startFocusGfx.lineStyle(8, 0xffd700, 0.22).strokeRoundedRect(option.x - option.width / 2, option.y - option.height / 2, option.width, option.height, 10);
    this._startFocusGfx.lineStyle(2, 0xffe28a, 0.95).strokeRoundedRect(option.x - option.width / 2, option.y - option.height / 2, option.width, option.height, 10);
    this._startOptions.forEach((item, index) => {
      if (item.label) item.label.setColor(index === this._startChoice ? '#fff2b4' : '#9fcdbd');
    });
  }

  _showCasualGate() {
    if (this._casualGate) return;
    if (this._startFocusGfx) this._startFocusGfx.setVisible(false);
    const items = [], code = { value: '' }, W = 800, H = 600;
    const close = () => { items.forEach(item => item.destroy()); this._casualGate = null; this._closeCasualGate = null; if (this._startFocusGfx) { this._startFocusGfx.setVisible(true); this._refreshStartFocus(); } };
    items.push(this.add.graphics().setDepth(30).fillStyle(0x000000, 0.78).fillRect(0, 0, W, H));
    items.push(this.add.graphics().setDepth(31).fillStyle(0x10263a, 1).fillRoundedRect(250, 130, 300, 340, 16).lineStyle(2, 0x72aa9c, 1).strokeRoundedRect(250, 130, 300, 340, 16));
    items.push(this.add.text(400, 170, 'ACCESO A JUEGOS CASUALES', { fontSize: '16px', fontFamily: 'Georgia, serif', fontStyle: 'bold', color: '#e9d98f' }).setOrigin(0.5).setDepth(32));
    items.push(this.add.text(400, 202, 'Ingresa la clave de cuatro dígitos', { fontSize: '12px', fontFamily: 'Georgia, serif', color: '#c3d3e3' }).setOrigin(0.5).setDepth(32));
    const display = this.add.text(400, 242, '— — — —', { fontSize: '24px', fontFamily: 'Georgia, serif', color: '#ffffff', letterSpacing: 8 }).setOrigin(0.5).setDepth(32); items.push(display);
    const message = this.add.text(400, 275, '', { fontSize: '11px', fontFamily: 'Georgia, serif', color: '#ffaaa0' }).setOrigin(0.5).setDepth(32); items.push(message);
    const refresh = () => display.setText(code.value ? code.value.split('').join(' ') : '— — — —');
    const submit = () => {
      if (code.value !== '1901') { message.setText('Clave incorrecta'); code.value = ''; refresh(); return; }
      close(); GameData.playMode = 'casual'; GameData.returnScene = 'CasualHubScene'; window.startGameMusic();
      this.cameras.main.fadeOut(300, 0, 0, 0); this.time.delayedCall(300, () => this.scene.start('CasualHubScene', { originScene: 'StartScene' }));
    };
    this._gateActions = []; this._gateChoice = 0;
    this._gateFocus = this.add.graphics().setDepth(35); items.push(this._gateFocus);
    const key = (label, x, y, action) => {
      const bg = this.add.graphics().setDepth(32).fillStyle(0x1d4c4a, 1).fillRoundedRect(x - 32, y - 18, 64, 36, 7).lineStyle(1, 0x78bcb0, 1).strokeRoundedRect(x - 32, y - 18, 64, 36, 7);
      const text = this.add.text(x, y, label, { fontSize: '16px', fontFamily: 'Georgia, serif', color: '#ffffff' }).setOrigin(0.5).setDepth(33);
      const zone = this.add.zone(x, y, 64, 36).setDepth(34).setInteractive({ useHandCursor: true }); zone.on('pointerdown', action); this._gateActions.push({ x, y, action }); items.push(bg, text, zone);
    };
    ['1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach((digit, i) => key(digit, 340 + i % 3 * 60, 315 + Math.floor(i / 3) * 44, () => { if (code.value.length < 4) { code.value += digit; message.setText(''); refresh(); } }));
    key('←', 340, 447, () => { code.value = code.value.slice(0, -1); refresh(); });
    key('0', 400, 447, () => { if (code.value.length < 4) { code.value += '0'; refresh(); } });
    key('✓', 460, 447, submit); this._casualGate = true; this._closeCasualGate = close; this._refreshGateFocus();
  }

  _refreshGateFocus() {
    if (!this._gateFocus || !this._gateActions) return;
    const key = this._gateActions[this._gateChoice];
    this._gateFocus.clear().lineStyle(6, 0xffd700, 0.22).strokeRoundedRect(key.x - 32, key.y - 18, 64, 36, 7);
    this._gateFocus.lineStyle(2, 0xffe28a, 0.95).strokeRoundedRect(key.x - 32, key.y - 18, 64, 36, 7);
  }

  update() {
    const pad = GamepadSupport.pad(this);
    if (this._casualGate) {
      const row = Math.floor(this._gateChoice / 3), col = this._gateChoice % 3;
      if (GamepadSupport.just(this, 'gate-left', GamepadSupport.left(pad)) && col > 0) this._gateChoice--;
      if (GamepadSupport.just(this, 'gate-right', GamepadSupport.right(pad)) && col < 2) this._gateChoice++;
      if (GamepadSupport.just(this, 'gate-up', GamepadSupport.up(pad)) && row > 0) this._gateChoice -= 3;
      if (GamepadSupport.just(this, 'gate-down', GamepadSupport.down(pad)) && row < 3) this._gateChoice += 3;
      this._refreshGateFocus();
      if (GamepadSupport.just(this, 'gate-confirm', GamepadSupport.button(pad, 0) || GamepadSupport.button(pad, 9))) this._gateActions[this._gateChoice].action();
      if (GamepadSupport.just(this, 'gate-close', GamepadSupport.button(pad, 1)) && this._closeCasualGate) this._closeCasualGate();
      return;
    }
    if (GamepadSupport.just(this, 'start-up', GamepadSupport.up(pad))) { this._startChoice = 0; this._refreshStartFocus(); }
    if (GamepadSupport.just(this, 'start-down', GamepadSupport.down(pad))) { this._startChoice = 1; this._refreshStartFocus(); }
    if (GamepadSupport.just(this, 'start-enter', GamepadSupport.button(pad, 0) || GamepadSupport.button(pad, 9))) {
      if (this._startChoice === 0) this._enterStory(); else this._showCasualGate();
    }
  }

}

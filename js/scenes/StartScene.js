class StartScene extends Phaser.Scene {
  constructor() { super('StartScene'); }

  preload() {
    // Load mountain layers here — cached globally for all scenes
    const base = 'sprites/craftpix-net-773023-free-mountain-backgrounds-pixel-art/m1/';
    this.load.image('mt-sky',    base + '1.png');
    this.load.image('mt-clouds', base + '2.png');
    this.load.image('mt-peak',   base + '3.png');
    this.load.image('mt-hills',  base + '4.png');
    this.load.image('mt-grass',  base + '5.png');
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
    this.add.text(W / 2, H * 0.37, 'LA ESTACIÓN DEL PADRE', {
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
    const btnX = W / 2, btnY = H * 0.76;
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
    zone.on('pointerout',  () => { btnGfx.clear(); this._drawBtn(btnGfx, btnX, btnY, false); });
    zone.on('pointerdown', () => {
      window.startGameMusic();
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.time.delayedCall(500, () => this.scene.start('MenuScene'));
    });

    this.cameras.main.fadeIn(700, 0, 0, 0);
  }

  _drawBtn(g, x, y, hovered) {
    g.fillStyle(hovered ? 0x2030a0 : 0x101a70, 1);
    g.fillRoundedRect(x - 100, y - 24, 200, 48, 10);
    g.lineStyle(2, hovered ? 0x6090ff : 0x3050c0, 1);
    g.strokeRoundedRect(x - 100, y - 24, 200, 48, 10);
  }

}

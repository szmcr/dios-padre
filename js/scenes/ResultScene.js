class ResultScene extends Phaser.Scene {
  constructor() { super('ResultScene'); }

  create() {
    const W = 800, H = 600;

    buildMountainBg(this, W, H);

    // Overlay
    const ov = this.add.graphics();
    ov.fillStyle(0x000000, 0.40);
    ov.fillRect(0, 0, W, H);

    // Panel
    const px = 20, py = 60, pw = 760, ph = 480;
    const panel = this.add.graphics();
    panel.fillStyle(0x070d20, 0.97);
    panel.fillRoundedRect(px, py, pw, ph, 16);
    panel.lineStyle(1, 0x304090, 1);
    panel.strokeRoundedRect(px, py, pw, ph, 16);

    // Radial glow decoration at top of panel
    const glowGfx = this.add.graphics();
    for (let r = 80; r > 0; r -= 10) {
      glowGfx.fillStyle(0xffe890, 0.012 * (1 - r / 80));
      glowGfx.fillCircle(W / 2, py + 60, r);
    }

    // ── Animate reveal sequence ───────────────────────────────────

    // "PADRE"
    const titleText = this.add.text(W / 2, py + 68, 'PADRE', {
      fontSize: '24px',
      fontFamily: 'Georgia, serif',
      color: '#d0c080',
      fontStyle: 'bold',
      letterSpacing: 2,
    }).setOrigin(0.5).setAlpha(0);

    const sep = this.add.graphics().setAlpha(0);
    sep.lineStyle(1, 0x4060b0, 0.6);
    sep.lineBetween(px + 40, py + 102, px + pw - 40, py + 102);

    // Number 4 — ONLY revealed here
    const numberText = this.add.text(W / 2, py + 175, '4', {
      fontSize: '110px',
      fontFamily: 'Georgia, serif',
      color: '#e8d060',
      fontStyle: 'bold',
    }).setOrigin(0.5).setAlpha(0);

    // Glow behind the number
    const numGlow = this.add.graphics().setAlpha(0);
    for (let r = 70; r > 0; r -= 8) {
      numGlow.fillStyle(0xffd060, 0.04 * (1 - r / 70));
      numGlow.fillCircle(W / 2, py + 175, r);
    }

    // Subtitle
    const identityText = this.add.text(W / 2, py + 278, 'FRAGMENTO: 4', {
      fontSize: '18px',
      fontFamily: 'Georgia, serif',
      color: '#8090c8',
    }).setOrigin(0.5).setAlpha(0);

    const sep2 = this.add.graphics().setAlpha(0);
    sep2.lineStyle(1, 0x2040a0, 0.4);
    sep2.lineBetween(px + 40, py + 310, px + pw - 40, py + 310);

    // Footer note
    const noteText = this.add.text(W / 2, py + 352, 'Guarda este número.\nForma parte del código final.', {
      fontSize: '14px',
      fontFamily: 'Georgia, serif',
      color: '#505080',
      align: 'center',
      fontStyle: 'italic',
      lineSpacing: 6,
    }).setOrigin(0.5).setAlpha(0);

    // Reset button (discreet, bottom of panel)
    const resetBtn = this.add.text(W / 2, py + ph - 24, '↺  Reiniciar para siguiente grupo', {
      fontSize: '13px',
      fontFamily: 'Georgia, serif',
      color: '#303060',
    }).setOrigin(0.5).setAlpha(0).setInteractive({ useHandCursor: true });
    resetBtn.on('pointerover', () => resetBtn.setColor('#7060c0'));
    resetBtn.on('pointerout',  () => resetBtn.setColor('#303060'));
    resetBtn.on('pointerdown', () => this._confirmReset());

    // ── Timeline ─────────────────────────────────────────────────

    this.cameras.main.fadeIn(600, 0, 0, 0);

    const fadeIn = (targets, delay, duration = 600) => {
      this.time.delayedCall(delay, () => {
        this.tweens.add({ targets, alpha: 1, duration });
      });
    };

    fadeIn(titleText, 300);
    fadeIn(sep, 500);
    // Number appears with a flash
    this.time.delayedCall(900, () => {
      this.tweens.add({
        targets: [numGlow, numberText],
        alpha: 1,
        duration: 800,
        ease: 'Sine.easeOut',
      });
      // Brief flash
      this.cameras.main.flash(600, 255, 240, 180, false);
    });
    fadeIn(identityText, 1900);
    fadeIn(sep2, 2100);
    fadeIn(noteText, 2600);
    fadeIn(resetBtn, 3200, 800);
  }

  _confirmReset() {
    const W = 800, H = 600;
    const objs = [];

    const ov = this.add.graphics().setDepth(50);
    ov.fillStyle(0x000000, 0.65);
    ov.fillRect(0, 0, W, H);
    objs.push(ov);

    const px = 200, py = 195, pw = 400, ph = 210;
    const panel = this.add.graphics().setDepth(50);
    panel.fillStyle(0x080d20, 1);
    panel.fillRoundedRect(px, py, pw, ph, 12);
    panel.lineStyle(1, 0x303080, 1);
    panel.strokeRoundedRect(px, py, pw, ph, 12);
    objs.push(panel);

    objs.push(this.add.text(W / 2, py + 46, '¿Reiniciar la estación\npara el próximo grupo?', {
      fontSize: '16px', fontFamily: 'Georgia, serif',
      color: '#a0a0c0', align: 'center', lineSpacing: 5,
    }).setOrigin(0.5).setDepth(51));

    const cleanup = () => objs.forEach(o => o.destroy());

    const cGfx = this.add.graphics().setDepth(51);
    cGfx.fillStyle(0x141428, 1); cGfx.fillRoundedRect(px + 20, py + 135, 160, 40, 8);
    cGfx.lineStyle(1, 0x2a2a50, 1); cGfx.strokeRoundedRect(px + 20, py + 135, 160, 40, 8);
    objs.push(cGfx);
    objs.push(this.add.text(px + 100, py + 155, 'CANCELAR', {
      fontSize: '13px', fontFamily: 'Georgia, serif', color: '#505070',
    }).setOrigin(0.5).setDepth(51));
    const cancelZone = this.add.zone(px + 100, py + 155, 160, 40)
      .setInteractive({ useHandCursor: true }).setDepth(52);
    objs.push(cancelZone);
    cancelZone.on('pointerdown', cleanup);

    const rGfx = this.add.graphics().setDepth(51);
    rGfx.fillStyle(0x200808, 1); rGfx.fillRoundedRect(px + 220, py + 135, 160, 40, 8);
    rGfx.lineStyle(1, 0x603030, 1); rGfx.strokeRoundedRect(px + 220, py + 135, 160, 40, 8);
    objs.push(rGfx);
    objs.push(this.add.text(px + 300, py + 155, 'REINICIAR', {
      fontSize: '13px', fontFamily: 'Georgia, serif',
      color: '#c06060', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(51));
    const resetZone = this.add.zone(px + 300, py + 155, 160, 40)
      .setInteractive({ useHandCursor: true }).setDepth(52);
    objs.push(resetZone);
    resetZone.on('pointerdown', () => {
      cleanup();
      GameData.reset();
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.time.delayedCall(400, () => this.scene.start('StartScene'));
    });
  }
}

class MenuScene extends Phaser.Scene {
  constructor() { super('MenuScene'); }

  create() {
    const W = 800, H = 600;
    this._cardGraphics = [];
    this._cardRefs = [];
    this._cardStatus = [];
    this._cardPos = [];
    this._gamepadCard = 0;

    buildMountainBg(this, W, H);

    // Readable overlay
    const ov = this.add.graphics();
    ov.fillStyle(0x000000, 0.62);
    ov.fillRect(0, 0, W, H);

    this._buildHeader(W);
    this._buildCards(W);
    this._buildProgress(W);
    this._buildVerifyBtn(W);
    this._buildReset(W, H);
    this._refreshProgress(); // run once after all objects exist

    this.events.on('resume', () => this._refreshCards());

    this.cameras.main.fadeIn(500, 0, 0, 0);
  }

  // ── Header ────────────────────────────────────────────────────────

  _buildHeader(W) {
    this.add.text(W / 2, 22, 'Mateo 7:7–11', {
      fontSize: '13px',
      fontFamily: 'Georgia, serif',
      color: '#d4b060',
      letterSpacing: 3,
    }).setOrigin(0.5);

    this.add.text(W / 2, 46, 'Completa todos los desafíos para desbloquear la verificación final.', {
      fontSize: '12px',
      fontFamily: 'Georgia, serif',
      color: '#9090b8',
      fontStyle: 'italic',
    }).setOrigin(0.5);

    const rule = this.add.graphics();
    rule.lineStyle(1, 0x505080, 0.7);
    rule.lineBetween(20, 62, W - 20, 62);
  }

  // ── Cards ─────────────────────────────────────────────────────────

  _buildCards(W) {
    // 3 columns × 2 rows; card 218×116
    // gap = (800 - 3*218) / 4 ≈ 36
    const cols = [145, 400, 655];
    const rows = [150, 290];
    const CW = 218, CH = 116;

    GameData.MINIGAMES.forEach((mg, i) => {
      const cx = cols[i % 3];
      const cy = rows[Math.floor(i / 3)];
      this._cardPos.push({ x: cx, y: cy });

      // Card graphics (refreshable)
      const gfx = this.add.graphics();
      this._cardGraphics.push(gfx);
      this._drawCard(gfx, cx, cy, CW, CH, mg.completed, false);

      // Reference
      const refTxt = this.add.text(cx, cy - 26, mg.ref, {
        fontSize: '15px',
        fontFamily: 'Georgia, serif',
        color: mg.completed ? '#80d080' : '#c0caf0',
        fontStyle: 'bold',
      }).setOrigin(0.5);
      this._cardRefs.push(refTxt);

      // DESAFÍO label
      this.add.text(cx, cy - 4, 'DESAFÍO', {
        fontSize: '9px',
        fontFamily: 'Georgia, serif',
        color: '#b9b9d0',
        letterSpacing: 3,
      }).setOrigin(0.5);

      // Status
      const sTxt = this.add.text(cx, cy + 26,
        mg.completed ? '✓  COMPLETADO' : '○  PENDIENTE', {
        fontSize: '12px',
        fontFamily: 'Georgia, serif',
        color: mg.completed ? '#50c050' : '#8888b0',
      }).setOrigin(0.5);
      this._cardStatus.push(sTxt);

      // Hover + click
      const zone = this.add.zone(cx, cy, CW, CH).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => {
        this._cardGraphics[i].clear();
        this._drawCard(this._cardGraphics[i], cx, cy, CW, CH, mg.completed, true);
      });
      zone.on('pointerout', () => {
        this._cardGraphics[i].clear();
        this._drawCard(this._cardGraphics[i], cx, cy, CW, CH, mg.completed, false);
      });
      zone.on('pointerdown', () => this._selectCard(i));
    });
  }

  _drawCard(gfx, cx, cy, cw, ch, complete, hovered) {
    const fill = complete ? 0x0d200d : (hovered ? 0x141840 : 0x0a0c1e);
    const border = complete ? (hovered ? 0x40b040 : 0x2a7a2a) : (hovered ? 0x4050c0 : 0x1a1e50);
    gfx.fillStyle(fill, 0.92);
    gfx.fillRoundedRect(cx - cw / 2, cy - ch / 2, cw, ch, 10);
    gfx.lineStyle(1, border, 1);
    gfx.strokeRoundedRect(cx - cw / 2, cy - ch / 2, cw, ch, 10);
  }

  // ── Progress ──────────────────────────────────────────────────────

  _buildProgress(W) {
    this._progressText = this.add.text(W / 2, 375, '', {
      fontSize: '12px',
      fontFamily: 'Georgia, serif',
      color: '#9696b0',
      letterSpacing: 1,
    }).setOrigin(0.5);

    this._dotsGfx = this.add.graphics();
    this._dotsY = 400;
  }

  _refreshProgress() {
    const W = 800;
    const count = GameData.completedCount();
    const total = GameData.MINIGAMES.length;
    this._progressText.setText(`${count} / ${total} DESAFÍOS COMPLETADOS`);

    this._dotsGfx.clear();
    const r = 6, gap = 22;
    const startX = W / 2 - (total - 1) * gap / 2;
    for (let i = 0; i < total; i++) {
      const filled = i < count;
      this._dotsGfx.fillStyle(filled ? 0x50c050 : 0x1e1e38, 1);
      this._dotsGfx.fillCircle(startX + i * gap, this._dotsY, r);
      this._dotsGfx.lineStyle(1, filled ? 0x3a9a3a : 0x303058, 1);
      this._dotsGfx.strokeCircle(startX + i * gap, this._dotsY, r);
    }

    this._drawVerifyBtn(false);
  }

  // ── Verification button ───────────────────────────────────────────

  _buildVerifyBtn(W) {
    const by = 452, bw = 360, bh = 44;
    this._verifyBY = by;
    this._verifyBW = bw;
    this._verifyBH = bh;

    this._verifyGfx = this.add.graphics();

    this._verifyLabel = this.add.text(W / 2, by, '', {
      fontSize: '14px',
      fontFamily: 'Georgia, serif',
      fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(1);

    // Gold focus ring for gamepad (drawn once, shown/hidden as needed)
    this._verifyFocusGfx = this.add.graphics().setDepth(2).setVisible(false);
    this._verifyFocusGfx.lineStyle(7, 0xffd700, 0.22).strokeRoundedRect(W / 2 - bw / 2, by - bh / 2, bw, bh, 10);
    this._verifyFocusGfx.lineStyle(2, 0xffd700, 0.9).strokeRoundedRect(W / 2 - bw / 2, by - bh / 2, bw, bh, 10);

    const zone = this.add.zone(W / 2, by, bw, bh).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => this._drawVerifyBtn(true));
    zone.on('pointerout', () => this._drawVerifyBtn(false));
    zone.on('pointerdown', () => {
      if (!GameData.allComplete()) return;
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.time.delayedCall(400, () => this.scene.start('VerificationScene'));
    });
  }

  _drawVerifyBtn(hovered) {
    const W = 800;
    const { _verifyBY: by, _verifyBW: bw, _verifyBH: bh } = this;
    const unlocked = GameData.allComplete();

    this._verifyGfx.clear();
    const fill = unlocked ? (hovered ? 0x1a2a80 : 0x101860) : 0x08080e;
    const border = unlocked ? (hovered ? 0x5060d0 : 0x2030a0) : 0x181828;
    this._verifyGfx.fillStyle(fill, 1);
    this._verifyGfx.fillRoundedRect(W / 2 - bw / 2, by - bh / 2, bw, bh, 10);
    this._verifyGfx.lineStyle(1, border, 1);
    this._verifyGfx.strokeRoundedRect(W / 2 - bw / 2, by - bh / 2, bw, bh, 10);

    if (unlocked) {
      this._verifyLabel.setText('VERIFICACIÓN FINAL  →').setColor('#8090d0');
    } else {
      this._verifyLabel.setText('Completa todos los desafíos').setColor('#7070a1');
    }
  }

  // ── Reset ─────────────────────────────────────────────────────────

  _buildReset(W, H) {
    const t = this.add.text(W - 14, H - 12, '↺ Reiniciar estación', {
      fontSize: '11px',
      fontFamily: 'Georgia, serif',
      color: '#28263a',
    }).setOrigin(1, 1).setInteractive({ useHandCursor: true });
    t.on('pointerover', () => t.setColor('#6058a0'));
    t.on('pointerout', () => t.setColor('#28263a'));
    t.on('pointerdown', () => this._confirmReset());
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

    // CANCELAR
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

    // REINICIAR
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

  // ── Card selection ─────────────────────────────────────────────────

  _selectCard(i) {
    const mg = GameData.MINIGAMES[i];
    if (mg.completed) return;

    if (mg.scene) {
      this.scene.launch(mg.scene);
      this.scene.pause();
    } else {
      this._showToast('Próximamente');
    }
  }

  update() {
    const pad = GamepadSupport.pad(this);
    if (this._abandonModal) {
      if (GamepadSupport.just(this, 'ab-yes', GamepadSupport.button(pad, 0))) {
        closeAbandonConfirm(this);
        GameData.reset();
        this.cameras.main.fadeOut(400, 0, 0, 0);
        this.time.delayedCall(400, () => this.scene.start('StartScene'));
      }
      if (GamepadSupport.just(this, 'ab-no', GamepadSupport.button(pad, 1))) closeAbandonConfirm(this);
      return;
    }
    if (GamepadSupport.just(this, 'ab-open', GamepadSupport.button(pad, 1))) {
      showAbandonConfirm(this, '¿Volver al inicio?\nSe perderá el avance guardado.', () => {
        GameData.reset();
        this.cameras.main.fadeOut(400, 0, 0, 0);
        this.time.delayedCall(400, () => this.scene.start('StartScene'));
      });
      return;
    }
    const before = this._gamepadCard;

    if (this._gamepadCard === 6) {
      // Focused on verification button
      if (GamepadSupport.just(this, 'menu-up', GamepadSupport.up(pad))) this._gamepadCard = 3;
      if (GamepadSupport.just(this, 'menu-select', GamepadSupport.button(pad, 0) || GamepadSupport.button(pad, 9))) {
        if (GameData.allComplete()) {
          this.cameras.main.fadeOut(400, 0, 0, 0);
          this.time.delayedCall(400, () => this.scene.start('VerificationScene'));
        }
      }
    } else {
      if (GamepadSupport.just(this, 'menu-left', GamepadSupport.left(pad))) this._gamepadCard = (this._gamepadCard + 2) % 3 + Math.floor(this._gamepadCard / 3) * 3;
      if (GamepadSupport.just(this, 'menu-right', GamepadSupport.right(pad))) this._gamepadCard = (this._gamepadCard + 1) % 3 + Math.floor(this._gamepadCard / 3) * 3;
      if (GamepadSupport.just(this, 'menu-up', GamepadSupport.up(pad))) this._gamepadCard = (this._gamepadCard + 3) % 6;
      if (GamepadSupport.just(this, 'menu-down', GamepadSupport.down(pad))) {
        this._gamepadCard = this._gamepadCard >= 3 ? 6 : this._gamepadCard + 3;
      }
      if (GamepadSupport.just(this, 'menu-select', GamepadSupport.button(pad, 0) || GamepadSupport.button(pad, 9))) this._selectCard(this._gamepadCard);
    }

    if (before !== this._gamepadCard) this._focusGamepadCard();
  }

  _focusGamepadCard() {
    const CW = 218, CH = 116;
    const onVerify = this._gamepadCard === 6;
    GameData.MINIGAMES.forEach((game, index) => {
      const pos = this._cardPos[index]; this._cardGraphics[index].clear();
      this._drawCard(this._cardGraphics[index], pos.x, pos.y, CW, CH, game.completed, index === this._gamepadCard);
    });
    if (this._verifyFocusGfx) this._verifyFocusGfx.setVisible(onVerify && GameData.allComplete());
    this._drawVerifyBtn(onVerify);
  }

  _showToast(msg) {
    const W = 800;
    const t = this.add.text(W / 2, 350, msg, {
      fontSize: '18px', fontFamily: 'Georgia, serif',
      color: '#8090c0', stroke: '#000', strokeThickness: 2,
    }).setOrigin(0.5).setAlpha(0).setDepth(40);
    this.tweens.add({
      targets: t, alpha: 1, duration: 300,
      onComplete: () => {
        this.time.delayedCall(1200, () => {
          this.tweens.add({
            targets: t, alpha: 0, duration: 300,
            onComplete: () => t.destroy()
          });
        });
      },
    });
  }

  // ── Refresh ───────────────────────────────────────────────────────

  _refreshCards() {
    const CW = 218, CH = 116;
    GameData.MINIGAMES.forEach((mg, i) => {
      const { x: cx, y: cy } = this._cardPos[i];
      this._cardGraphics[i].clear();
      this._drawCard(this._cardGraphics[i], cx, cy, CW, CH, mg.completed, false);
      this._cardRefs[i].setColor(mg.completed ? '#80d080' : '#c0caf0');
      this._cardStatus[i]
        .setText(mg.completed ? '✓  COMPLETADO' : '○  PENDIENTE')
        .setColor(mg.completed ? '#50c050' : '#8888b0');
    });
    this._refreshProgress();
    this._focusGamepadCard();
  }
}

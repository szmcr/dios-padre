class MountainScene extends Phaser.Scene {
  constructor() { super('MountainScene'); }

  // ── Assets ───────────────────────────────────────────────────────

  preload() {
    // m1 — dramatic mountain with distinct peak, tinted for night
    const base = 'sprites/craftpix-net-773023-free-mountain-backgrounds-pixel-art/m1/';
    this.load.image('mt-sky',    base + '1.png');
    this.load.image('mt-clouds', base + '2.png');
    this.load.image('mt-peak',   base + '3.png');
    this.load.image('mt-hills',  base + '4.png');
    this.load.image('mt-grass',  base + '5.png');
  }

  create() {
    const W = 800, H = 600;
    this._popupOpen = false;

    // ── Background: pixel-art mountain layers, night-tinted ───────
    // Images are 576×324; scale = 800/576 = 1.389 to fill width
    const sc = W / 576;

    // Sky base (solid lavender → dark midnight blue)
    this.add.image(W / 2, H / 2, 'mt-sky').setDisplaySize(W, H).setTint(0x18163a);

    // Stars above the mountain
    this._drawStars(W);

    // Clouds — barely visible, slightly lighter than sky
    this.add.image(W / 2, 0, 'mt-clouds')
      .setOrigin(0.5, 0).setScale(sc).setTint(0x28264a).setAlpha(0.6);

    // Main mountain peak — dark blue-purple, clearly visible silhouette
    this.add.image(W / 2, H, 'mt-peak')
      .setOrigin(0.5, 1).setScale(sc).setTint(0x38367a);

    // Rolling hills — a shade darker than the peak
    this.add.image(W / 2, H, 'mt-hills')
      .setOrigin(0.5, 1).setScale(sc).setTint(0x201e3a);

    // Front grass — darkest layer, near-black
    this.add.image(W / 2, H, 'mt-grass')
      .setOrigin(0.5, 1).setScale(sc).setTint(0x14122a);

    // Subtle darkness vignette
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.28);
    overlay.fillRect(0, 0, W, H);

    // ── Jesus radiant glow (behind elements) ─────────────────────
    this._jesusGlowGfx = this.add.graphics();
    this._drawJesusGlow(0);

    // Tween glow pulse
    const glowTarget = { t: 0 };
    this.tweens.add({
      targets: glowTarget,
      t: 1,
      duration: 2200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      onUpdate: () => this._drawJesusGlow(glowTarget.t),
    });

    // Cloud for Nube luminosa
    this._drawNubeCloud();

    // ── Interactive elements ──────────────────────────────────────
    this._markerGfx = this.add.graphics();
    this._markerLabels = [];
    this._exploredMarkers = {}; // id → true if dimmed

    GameData.ELEMENTS.forEach(el => this._createMarker(el));

    // ── Letter inventory (top bar) ────────────────────────────────
    this._inventoryContainer = this._buildInventory(W);

    // ── INSERTAR CÓDIGO button (bottom) ───────────────────────────
    this._buildCodeButton(W, H);

    // ── Popup (hidden by default) ─────────────────────────────────
    this._popup = this._buildPopup(W, H);
    this._setPopupVisible(false);

    // ── Discreet reset button (bottom-right corner) ───────────────
    this._buildResetButton(W, H);

    this.cameras.main.fadeIn(700, 0, 0, 0);

    // Refresh state whenever this scene is resumed (from mini-game or code panel)
    this.events.on('resume', () => {
      this._popupOpen = false;
      this._updateInventory();
      this._refreshExploredMarkers();
    });
  }

  // ── Background helpers ────────────────────────────────────────────

  _drawStars(W) {
    const g = this.add.graphics();
    for (let i = 0; i < 100; i++) {
      const x = Phaser.Math.Between(0, W);
      const y = Phaser.Math.Between(0, 320);
      const r = Phaser.Math.FloatBetween(0.4, 1.6);
      const a = Phaser.Math.FloatBetween(0.2, 0.9);
      g.fillStyle(0xffffff, a);
      g.fillCircle(x, y, r);
    }
  }

  _drawMist(g, W, H) {
    // No longer used — mountain layers provide the atmosphere
    return;
  }

  _drawJesusGlow(t) {
    const g = this._jesusGlowGfx;
    g.clear();
    const cx = 400, cy = 205;
    const baseR = 55 + t * 15;
    const steps = 12;
    for (let i = steps; i >= 1; i--) {
      const r = (i / steps) * baseR;
      const a = 0.22 * (1 - i / steps) + t * 0.06;
      g.fillStyle(0xffe8a0, a);
      g.fillCircle(cx, cy, r);
    }
    // Bright core
    g.fillStyle(0xffffff, 0.55 + t * 0.15);
    g.fillCircle(cx, cy, 6);
  }

  _drawNubeCloud() {
    const g = this.add.graphics();
    const cx = 400, cy = 108;
    // Soft cloud glow
    g.fillStyle(0xc8dcff, 0.06);
    g.fillEllipse(cx, cy, 200, 70);
    g.fillStyle(0xd8e8ff, 0.09);
    g.fillEllipse(cx, cy, 140, 48);
    g.fillStyle(0xeef4ff, 0.12);
    g.fillEllipse(cx - 20, cy + 4, 80, 36);
    g.fillEllipse(cx + 20, cy + 4, 80, 36);
    g.fillEllipse(cx, cy - 6, 70, 30);
  }

  // ── Marker helpers ────────────────────────────────────────────────

  _createMarker(el) {
    const g = this._markerGfx;

    // Outer glow ring
    g.fillStyle(0xd0b870, 0.10);
    g.fillCircle(el.x, el.y, 18);
    g.fillStyle(0xd0b870, 0.18);
    g.fillCircle(el.x, el.y, 12);

    // Core dot
    g.fillStyle(0xe8c870, 0.85);
    g.fillCircle(el.x, el.y, 5);

    // Label
    const lbl = this.add.text(el.x, el.y + 20, el.label, {
      fontSize: '11px',
      fontFamily: 'Georgia, serif',
      color: '#c8b878',
      stroke: '#000000',
      strokeThickness: 2,
      align: 'center',
    }).setOrigin(0.5, 0);
    this._markerLabels.push({ id: el.id, text: lbl });

    // Interactive zone
    const zone = this.add.zone(el.x, el.y, 40, 40).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => {
      if (!this._popupOpen) this._highlightMarker(el, true);
    });
    zone.on('pointerout', () => {
      this._highlightMarker(el, false);
    });
    zone.on('pointerdown', () => {
      if (this._popupOpen) return;
      if (el.minigame && !GameData.exploredElements[el.id]) {
        this.scene.launch(el.minigame);
        this.scene.pause();
      } else {
        this._openPopup(el);
      }
    });
  }

  _highlightMarker(el, on) {
    // Just change cursor label color for hover feedback
    const entry = this._markerLabels.find(m => m.id === el.id);
    if (entry) {
      entry.text.setColor(on ? '#ffe8a0' : (this._exploredMarkers[el.id] ? '#707060' : '#c8b878'));
    }
  }

  // ── Inventory ─────────────────────────────────────────────────────

  _buildInventory(W) {
    const container = this.add.container(0, 0).setDepth(10);

    // Bar background
    const barGfx = this.add.graphics();
    barGfx.fillStyle(0x08051a, 0.85);
    barGfx.fillRect(0, 0, W, 44);
    barGfx.lineStyle(1, 0x30286a, 0.6);
    barGfx.lineBetween(0, 43, W, 43);
    container.add(barGfx);

    // "Letras encontradas:" label
    const lbl = this.add.text(14, 13, 'Letras encontradas:', {
      fontSize: '13px',
      fontFamily: 'Georgia, serif',
      color: '#7070a0',
    });
    container.add(lbl);

    // 5 letter slots
    this._slots = [];
    for (let i = 0; i < 5; i++) {
      const sx = 220 + i * 54;
      const sy = 22;

      const slotGfx = this.add.graphics();
      slotGfx.lineStyle(1, 0x40386a, 0.7);
      slotGfx.lineBetween(sx - 14, sy + 10, sx + 14, sy + 10);
      container.add(slotGfx);

      const slotText = this.add.text(sx, sy, '_', {
        fontSize: '20px',
        fontFamily: 'Georgia, serif',
        color: '#40386a',
        fontStyle: 'bold',
      }).setOrigin(0.5, 0.5);
      container.add(slotText);
      this._slots.push(slotText);
    }

    return container;
  }

  _updateInventory() {
    for (let i = 0; i < 5; i++) {
      const letter = GameData.foundLetters[i];
      if (letter) {
        this._slots[i].setText(letter).setColor('#e8c870');
      } else {
        this._slots[i].setText('_').setColor('#40386a');
      }
    }
  }

  // ── Code button ───────────────────────────────────────────────────

  _buildCodeButton(W, H) {
    const bx = W / 2, by = H - 28;
    const bw = 220, bh = 38;

    const gfx = this.add.graphics().setDepth(10);
    const drawBtn = (hovered) => {
      gfx.clear();
      gfx.fillStyle(hovered ? 0x3010a0 : 0x1a0880, 1);
      gfx.fillRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 8);
      gfx.lineStyle(2, hovered ? 0x8060ff : 0x5040c0, 1);
      gfx.strokeRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 8);
    };
    drawBtn(false);

    this.add.text(bx, by, 'INSERTAR CÓDIGO', {
      fontSize: '15px',
      fontFamily: 'Georgia, serif',
      color: '#c0b0ff',
      fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(11);

    const zone = this.add.zone(bx, by, bw, bh).setInteractive({ useHandCursor: true }).setDepth(12);
    zone.on('pointerover', () => drawBtn(true));
    zone.on('pointerout',  () => drawBtn(false));
    zone.on('pointerdown', () => {
      if (!this._popupOpen) {
        this.scene.launch('CodePanelScene');
        this.scene.pause();
      }
    });
  }

  // ── Popup ─────────────────────────────────────────────────────────

  _buildPopup(W, H) {
    const depth = 20;
    const container = this.add.container(0, 0).setDepth(depth);

    // Overlay
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.65);
    overlay.fillRect(0, 0, W, H);
    container.add(overlay);

    // Panel
    const px = 100, py = 170, pw = 600, ph = 260;
    const panelGfx = this.add.graphics();
    panelGfx.fillStyle(0x0c1030, 0.97);
    panelGfx.fillRoundedRect(px, py, pw, ph, 14);
    panelGfx.lineStyle(1, 0x304090, 1);
    panelGfx.strokeRoundedRect(px, py, pw, ph, 14);
    container.add(panelGfx);

    // Element name
    const nameText = this.add.text(W / 2, py + 32, '', {
      fontSize: '22px',
      fontFamily: 'Georgia, serif',
      color: '#d8c070',
      fontStyle: 'bold',
    }).setOrigin(0.5);
    container.add(nameText);

    // Separator
    const sep = this.add.graphics();
    sep.lineStyle(1, 0x304090, 0.5);
    sep.lineBetween(px + 30, py + 55, px + pw - 30, py + 55);
    container.add(sep);

    // Quote
    const quoteText = this.add.text(W / 2, py + 95, '', {
      fontSize: '15px',
      fontFamily: 'Georgia, serif',
      color: '#a0aad0',
      fontStyle: 'italic',
      align: 'center',
      wordWrap: { width: pw - 80 },
      lineSpacing: 6,
    }).setOrigin(0.5);
    container.add(quoteText);

    // Letter reveal
    const letterText = this.add.text(W / 2, py + 168, '', {
      fontSize: '18px',
      fontFamily: 'Georgia, serif',
      color: '#e8d070',
      fontStyle: 'bold',
      align: 'center',
    }).setOrigin(0.5);
    container.add(letterText);

    // Close button
    const cbx = W / 2, cby = py + ph - 28;
    const closeGfx = this.add.graphics();
    const drawClose = (hov) => {
      closeGfx.clear();
      closeGfx.fillStyle(hov ? 0x203080 : 0x101a50, 1);
      closeGfx.fillRoundedRect(cbx - 70, cby - 16, 140, 32, 8);
      closeGfx.lineStyle(1, hov ? 0x6080e0 : 0x304090, 1);
      closeGfx.strokeRoundedRect(cbx - 70, cby - 16, 140, 32, 8);
    };
    drawClose(false);
    container.add(closeGfx);

    const closeLabel = this.add.text(cbx, cby, 'Continuar →', {
      fontSize: '14px',
      fontFamily: 'Georgia, serif',
      color: '#8090d0',
    }).setOrigin(0.5);
    container.add(closeLabel);

    const closeZone = this.add.zone(cbx, cby, 140, 32)
      .setInteractive({ useHandCursor: true }).setDepth(depth + 1);
    closeZone.on('pointerover', () => drawClose(true));
    closeZone.on('pointerout',  () => drawClose(false));
    closeZone.on('pointerdown', () => this._closePopup());

    return {
      container,
      nameText,
      quoteText,
      letterText,
      closeZone,
    };
  }

  _openPopup(el) {
    this._popupOpen = true;

    this._popup.nameText.setText(el.label);
    this._popup.quoteText.setText(`"${el.quote}"`);

    if (el.letter && !GameData.exploredElements[el.id]) {
      GameData.foundLetters.push(el.letter);
      GameData.exploredElements[el.id] = true;
      this._popup.letterText.setText(`✦ Has encontrado la letra: ${el.letter} ✦`).setColor('#e8d070').setAlpha(0);
      this.tweens.add({ targets: this._popup.letterText, alpha: 1, duration: 500, delay: 200 });
      this._updateInventory();
      // Dim the marker label to show it's been explored
      const entry = this._markerLabels.find(m => m.id === el.id);
      if (entry) entry.text.setColor('#606050');
      this._exploredMarkers[el.id] = true;
    } else if (el.letter && GameData.exploredElements[el.id]) {
      this._popup.letterText.setText(`(Letra ya encontrada: ${el.letter})`).setColor('#807060').setAlpha(1);
    } else {
      this._popup.letterText.setText('').setAlpha(1);
    }

    this._setPopupVisible(true);
    this._popup.container.setAlpha(0);
    this.tweens.add({ targets: this._popup.container, alpha: 1, duration: 250 });
  }

  _closePopup() {
    this.tweens.add({
      targets: this._popup.container,
      alpha: 0,
      duration: 200,
      onComplete: () => {
        this._setPopupVisible(false);
        this._popupOpen = false;
      },
    });
  }

  _setPopupVisible(visible) {
    this._popup.container.setVisible(visible);
    this._popup.closeZone.setActive(visible).setVisible(visible);
  }

  // ── Sync explored markers with GameData ──────────────────────────

  _refreshExploredMarkers() {
    this._markerLabels.forEach(entry => {
      if (GameData.exploredElements[entry.id] && !this._exploredMarkers[entry.id]) {
        entry.text.setColor('#606050');
        this._exploredMarkers[entry.id] = true;
      }
    });
  }

  // ── Reset button ──────────────────────────────────────────────────

  _buildResetButton(W, H) {
    const rx = W - 30, ry = H - 14;
    const resetText = this.add.text(rx, ry, '↺', {
      fontSize: '16px',
      color: '#30284a',
    }).setOrigin(1, 1).setDepth(10).setInteractive({ useHandCursor: true });

    resetText.on('pointerover', () => resetText.setColor('#8070c0'));
    resetText.on('pointerout',  () => resetText.setColor('#30284a'));
    resetText.on('pointerdown', () => {
      GameData.reset();
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.time.delayedCall(400, () => this.scene.start('StartScene'));
    });
  }
}

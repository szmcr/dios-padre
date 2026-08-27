class CodePanelScene extends Phaser.Scene {
  constructor() { super('CodePanelScene'); }

  create() {
    const W = 800, H = 600;
    this._input = '';
    this._state = 'idle'; // idle | rejected | accepted

    // Semi-transparent overlay
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.72);
    overlay.fillRect(0, 0, W, H);

    // Panel
    const px = 160, py = 140, pw = 480, ph = 320;
    this._panelGfx = this.add.graphics();
    this._drawPanel(px, py, pw, ph);

    // Title
    this.add.text(W / 2, py + 36, 'INTRODUCE EL CÓDIGO', {
      fontSize: '20px',
      fontFamily: 'Georgia, serif',
      color: '#c0b0ff',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    // Subtitle
    this.add.text(W / 2, py + 70, 'Usa las pistas encontradas en la montaña.', {
      fontSize: '14px',
      fontFamily: 'Georgia, serif',
      color: '#7070a0',
    }).setOrigin(0.5);

    // Input field background
    const ifx = W / 2, ify = py + 130;
    const fieldGfx = this.add.graphics();
    fieldGfx.fillStyle(0x06091c, 1);
    fieldGfx.fillRoundedRect(ifx - 120, ify - 22, 240, 44, 8);
    fieldGfx.lineStyle(1, 0x3040a0, 1);
    fieldGfx.strokeRoundedRect(ifx - 120, ify - 22, 240, 44, 8);

    // Typed text display + cursor
    this._inputDisplay = this.add.text(ifx, ify, '', {
      fontSize: '26px',
      fontFamily: 'Georgia, serif',
      color: '#e0e8ff',
      fontStyle: 'bold',
      letterSpacing: 6,
    }).setOrigin(0.5);

    // Cursor blink
    this._cursor = this.add.text(ifx, ify, '|', {
      fontSize: '26px',
      fontFamily: 'Georgia, serif',
      color: '#6080ff',
    }).setOrigin(0, 0.5);
    this.tweens.add({ targets: this._cursor, alpha: 0, duration: 500, yoyo: true, repeat: -1 });

    // Feedback text (hidden initially)
    this._feedbackText = this.add.text(W / 2, py + 190, '', {
      fontSize: '15px',
      fontFamily: 'Georgia, serif',
      color: '#ff4040',
      align: 'center',
      wordWrap: { width: pw - 60 },
    }).setOrigin(0.5);

    // DESCIFRAR button
    this._bx = W / 2;
    this._by = py + ph - 50;
    const bx = this._bx, by = this._by;
    this._submitGfx = this.add.graphics();
    this._drawSubmitBtn(false);
    this._submitLabel = this.add.text(bx, by, 'DESCIFRAR', {
      fontSize: '16px',
      fontFamily: 'Georgia, serif',
      color: '#c0b0ff',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    const submitZone = this.add.zone(bx, by, 180, 40).setInteractive({ useHandCursor: true });
    submitZone.on('pointerover', () => this._drawSubmitBtn(true));
    submitZone.on('pointerout',  () => this._drawSubmitBtn(false));
    submitZone.on('pointerdown', () => this._checkCode());

    // Back link
    const backText = this.add.text(W / 2, py + ph - 14, '← Volver a explorar', {
      fontSize: '12px',
      fontFamily: 'Georgia, serif',
      color: '#404070',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    backText.on('pointerover', () => backText.setColor('#7070c0'));
    backText.on('pointerout',  () => backText.setColor('#404070'));
    backText.on('pointerdown', () => this._close());

    // Keyboard input
    this.input.keyboard.on('keydown', (event) => {
      if (this._state !== 'idle') return;
      if (event.key === 'Backspace') {
        this._input = this._input.slice(0, -1);
      } else if (event.key === 'Enter') {
        this._checkCode();
      } else if (event.key.length === 1 && this._input.length < 10) {
        this._input += event.key.toUpperCase();
      }
      this._refreshDisplay();
    });

    this._refreshDisplay();
    this.cameras.main.fadeIn(250, 0, 0, 0);
  }

  _drawPanel(px, py, pw, ph) {
    this._panelGfx.clear();
    this._panelGfx.fillStyle(0x080d22, 0.98);
    this._panelGfx.fillRoundedRect(px, py, pw, ph, 16);
    this._panelGfx.lineStyle(1, 0x2838a0, 1);
    this._panelGfx.strokeRoundedRect(px, py, pw, ph, 16);
  }

  _drawSubmitBtn(hovered) {
    const bx = this._bx || 400, by = this._by || 400;
    this._submitGfx.clear();
    this._submitGfx.fillStyle(hovered ? 0x2a1898 : 0x14106a, 1);
    this._submitGfx.fillRoundedRect(bx - 90, by - 20, 180, 40, 8);
    this._submitGfx.lineStyle(1, hovered ? 0x7060ff : 0x4040c0, 1);
    this._submitGfx.strokeRoundedRect(bx - 90, by - 20, 180, 40, 8);
  }

  _refreshDisplay() {
    const txt = this._input;
    this._inputDisplay.setText(txt);
    // Position cursor after last character
    const halfW = this._inputDisplay.width / 2;
    const cx = 400 + halfW + 4;
    this._cursor.setX(cx);
  }

  _checkCode() {
    if (this._state !== 'idle') return;
    const answer = this._input.trim().toUpperCase();

    if (answer === 'PADRE') {
      this._state = 'accepted';
      this._cursor.setVisible(false);
      this._showFeedback('✦ CÓDIGO ACEPTADO ✦\nIdentidad detectada: PADRE\nSe requiere una última evidencia.', '#70ff90');
      this.time.delayedCall(2200, () => {
        this.cameras.main.fadeOut(400, 0, 0, 0);
        this.time.delayedCall(400, () => {
          this.scene.stop('MountainScene');
          this.scene.start('VerificationScene');
        });
      });
    } else {
      this._state = 'rejected';
      this._showFeedback('✗ CÓDIGO RECHAZADO\nRevisa las pistas encontradas.', '#ff4444');
      this.time.delayedCall(2000, () => {
        this._state = 'idle';
        this._input = '';
        this._feedbackText.setText('');
        this._cursor.setVisible(true);
        this._refreshDisplay();
      });
    }
  }

  _showFeedback(msg, color) {
    this._feedbackText.setText(msg).setColor(color).setAlpha(0);
    this.tweens.add({ targets: this._feedbackText, alpha: 1, duration: 300 });
  }

  _close() {
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.time.delayedCall(250, () => {
      this.scene.stop();
      this.scene.resume('MountainScene');
    });
  }
}

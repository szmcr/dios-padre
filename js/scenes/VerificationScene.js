class VerificationScene extends Phaser.Scene {
  constructor() { super('VerificationScene'); }

  create() {
    const W = 800, H = 600;
    this._answering = false;

    buildMountainBg(this, W, H);

    // Overlay for readability
    const ov = this.add.graphics();
    ov.fillStyle(0x000000, 0.45);
    ov.fillRect(0, 0, W, H);

    this._buildIntro(W, H);

    // Feedback overlay (used during questions phase)
    this._feedbackTitle = this.add.text(W / 2, H / 2 - 20, '', {
      fontSize: '26px', fontFamily: 'Georgia, serif',
      color: '#ff4444', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(20).setAlpha(0);

    this._feedbackSub = this.add.text(W / 2, H / 2 + 22, '', {
      fontSize: '14px', fontFamily: 'Georgia, serif',
      color: '#a07080', align: 'center',
    }).setOrigin(0.5).setDepth(20).setAlpha(0);

    // Reset link (discreet)
    const resetTxt = this.add.text(W - 16, H - 12, '↺', {
      fontSize: '16px', color: '#28263a',
    }).setOrigin(1, 1).setInteractive({ useHandCursor: true });
    resetTxt.on('pointerover', () => resetTxt.setColor('#6058a0'));
    resetTxt.on('pointerout',  () => resetTxt.setColor('#28263a'));
    resetTxt.on('pointerdown', () => {
      GameData.reset();
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.time.delayedCall(400, () => this.scene.start('StartScene'));
    });

    this.cameras.main.fadeIn(500, 0, 0, 0);
  }

  // ── Intro phase ───────────────────────────────────────────────────

  _buildIntro(W, H) {
    this._introItems = [];

    const push = (obj) => { this._introItems.push(obj); return obj; };

    push(this.add.text(W / 2, 138, 'VERIFICACIÓN DE IDENTIDAD', {
      fontSize: '26px', fontFamily: 'Georgia, serif',
      color: '#d0c080', fontStyle: 'bold', letterSpacing: 2,
    }).setOrigin(0.5));

    const rule = this.add.graphics();
    rule.lineStyle(1, 0x806040, 0.5);
    rule.lineBetween(120, 170, W - 120, 170);
    push(rule);

    push(this.add.text(W / 2, 272, 'Has completado todos los desafíos.\nAhora demuestra que entendiste\na quién apuntaban las pistas.', {
      fontSize: '17px', fontFamily: 'Georgia, serif',
      color: '#9090b8', align: 'center', lineSpacing: 8,
    }).setOrigin(0.5));

    push(this.add.text(W / 2, 370, 'Referencia principal: Mateo 7:7–11', {
      fontSize: '13px', fontFamily: 'Georgia, serif',
      color: '#706050', letterSpacing: 1,
    }).setOrigin(0.5));

    // INICIAR button
    const btnX = W / 2, btnY = 450;
    const btnGfx = this.add.graphics();
    const drawBtn = (h) => {
      btnGfx.clear();
      btnGfx.fillStyle(h ? 0x1a2070 : 0x0e1450, 1);
      btnGfx.fillRoundedRect(btnX - 140, btnY - 24, 280, 48, 10);
      btnGfx.lineStyle(2, h ? 0x5070d0 : 0x2840a0, 1);
      btnGfx.strokeRoundedRect(btnX - 140, btnY - 24, 280, 48, 10);
    };
    drawBtn(false);
    push(btnGfx);

    push(this.add.text(btnX, btnY, 'INICIAR VERIFICACIÓN', {
      fontSize: '16px', fontFamily: 'Georgia, serif',
      color: '#a0b0e0', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(1));

    const zone = this.add.zone(btnX, btnY, 280, 48).setInteractive({ useHandCursor: true });
    push(zone);
    zone.on('pointerover', () => drawBtn(true));
    zone.on('pointerout',  () => drawBtn(false));
    zone.on('pointerdown', () => this._startQuestions());
  }

  _startQuestions() {
    this._introItems.forEach(o => {
      if (o.setVisible) o.setVisible(false);
      if (o.disableInteractive) o.disableInteractive();
    });
    this._introItems = [];

    this._buildQuestionsUI(800, 600);
    this._answering = true;
    this._loadQuestion();
  }

  // ── Questions UI ──────────────────────────────────────────────────

  _buildQuestionsUI(W, H) {
    const px = 20, py = 32, pw = 760, ph = 536;

    const panel = this.add.graphics();
    panel.fillStyle(0x080d22, 0.92);
    panel.fillRoundedRect(px, py, pw, ph, 14);
    panel.lineStyle(1, 0x1e2860, 1);
    panel.strokeRoundedRect(px, py, pw, ph, 14);

    this.add.text(W / 2, py + 28, 'VERIFICACIÓN DE IDENTIDAD', {
      fontSize: '13px', fontFamily: 'Georgia, serif',
      color: '#404068', fontStyle: 'bold', letterSpacing: 4,
    }).setOrigin(0.5);

    this.add.text(W / 2, py + 56, 'Se requiere una última evidencia.', {
      fontSize: '13px', fontFamily: 'Georgia, serif',
      color: '#5a5880', fontStyle: 'italic',
    }).setOrigin(0.5);

    const sep = this.add.graphics();
    sep.lineStyle(1, 0x1e2860, 0.6);
    sep.lineBetween(px + 30, py + 74, px + pw - 30, py + 74);

    this._questionText = this.add.text(W / 2, py + 140, '', {
      fontSize: '18px', fontFamily: 'Georgia, serif',
      color: '#c0c8e8', align: 'center',
      wordWrap: { width: pw - 80 }, lineSpacing: 6,
    }).setOrigin(0.5);

    this._optionBtns = [];
    for (let i = 0; i < 4; i++) {
      this._optionBtns.push(this._buildOptionBtn(W, py + 240 + i * 62, i, pw));
    }
  }

  _buildOptionBtn(W, cy, index, panelW) {
    const bw = panelW - 60, bh = 48;
    const bx = W / 2;
    const gfx = this.add.graphics();

    const drawBtn = (hovered) => {
      gfx.clear();
      gfx.fillStyle(hovered ? 0x1a2050 : 0x0e1530, 1);
      gfx.fillRoundedRect(bx - bw / 2, cy - bh / 2, bw, bh, 8);
      gfx.lineStyle(1, hovered ? 0x5060c0 : 0x1c2450, 1);
      gfx.strokeRoundedRect(bx - bw / 2, cy - bh / 2, bw, bh, 8);
    };
    drawBtn(false);

    const label = this.add.text(bx - bw / 2 + 20, cy, '', {
      fontSize: '15px', fontFamily: 'Georgia, serif', color: '#8090c8',
    }).setOrigin(0, 0.5);

    const zone = this.add.zone(bx, cy, bw, bh).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => { if (this._answering) drawBtn(true); });
    zone.on('pointerout',  () => { if (this._answering) drawBtn(false); });
    zone.on('pointerdown', () => { if (this._answering) this._answer(index); });

    return { gfx, label, zone, drawBtn };
  }

  // ── Question logic (reused) ───────────────────────────────────────

  _loadQuestion() {
    this._answering = true;
    const q = GameData.getCurrentQuestion();

    this._questionText.setText(q.text).setAlpha(0);
    this.tweens.add({ targets: this._questionText, alpha: 1, duration: 400 });

    q.options.forEach((opt, i) => {
      this._optionBtns[i].label.setText(opt).setAlpha(0);
      this._optionBtns[i].drawBtn(false);
      this.tweens.add({ targets: this._optionBtns[i].label, alpha: 1, duration: 400, delay: i * 80 });
    });
  }

  _answer(optionIndex) {
    this._answering = false;
    const q = GameData.getCurrentQuestion();

    if (optionIndex === q.correct) {
      this._showCorrectSequence();
    } else {
      GameData.advanceQuestion();
      this._showRejection();
    }
  }

  _showRejection() {
    this._feedbackTitle.setText('EVIDENCIA INCORRECTA').setColor('#cc3333').setAlpha(0);
    this._feedbackSub.setText('Revisa el pasaje.\nSe requiere una nueva evidencia.').setAlpha(0);

    this.tweens.add({ targets: [this._feedbackTitle, this._feedbackSub], alpha: 1, duration: 300 });
    this.time.delayedCall(1800, () => {
      this.tweens.add({
        targets: [this._feedbackTitle, this._feedbackSub],
        alpha: 0, duration: 300,
        onComplete: () => this._loadQuestion(),
      });
    });
  }

  _showCorrectSequence() {
    const steps = [
      { text: 'EVIDENCIA ACEPTADA',     color: '#70d090', delay: 0 },
      { text: 'Identificando…',         color: '#8090d0', delay: 1400 },
      { text: 'Verificando…',           color: '#8090d0', delay: 2600 },
      { text: 'Fragmento encontrado…',  color: '#d0c060', delay: 3800 },
    ];

    const showStep = (step) => {
      this._feedbackTitle.setText(step.text).setColor(step.color).setAlpha(0);
      this.tweens.add({ targets: this._feedbackTitle, alpha: 1, duration: 400 });
    };

    showStep(steps[0]);

    steps.slice(1).forEach((step, i) => {
      const fadeOutAt = steps[i].delay + 950;
      this.time.delayedCall(fadeOutAt, () => {
        this.tweens.add({
          targets: this._feedbackTitle, alpha: 0, duration: 300,
          onComplete: () => {
            this.time.delayedCall(step.delay - fadeOutAt - 300, () => showStep(step));
          },
        });
      });
    });

    this.time.delayedCall(5200, () => {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.time.delayedCall(500, () => this.scene.start('ResultScene'));
    });
  }
}

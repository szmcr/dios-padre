class RhythmDefenseScene extends Phaser.Scene {
  constructor() { super('RhythmDefenseScene'); }

  preload() {
    const pablo = 'sprites/new_pablo/PNG/PNG%20Sequences/';
    this.load.audio('rhythm-defense-song', 'music/Ahi_Viene_Yeshua_En_Vivo_-_Emi_Valenzuela_ArtesanosdeAdoracion.mp3');
    this.load.image('rd-bg-sky', 'sprites/shield-rythm/background/1.png');
    this.load.image('rd-bg-ground', 'sprites/shield-rythm/background/2.png');
    this.load.image('rd-bg-platform', 'sprites/shield-rythm/background/3.png');
    this.load.image('rd-bible', 'sprites/shield-rythm/book-hd.png');
    this.load.spritesheet('rd-arrows', 'sprites/shield-rythm/arrows-hd.png', { frameWidth: 130, frameHeight: 130 });
    for (let i = 0; i < 18; i++) {
      const n = String(i).padStart(3, '0');
      this.load.image(`rd-pablo-idle-${n}`, `${pablo}Idle/0_Valkyrie_Idle_${n}.png`);
    }
    for (let i = 0; i < 12; i++) {
      const n = String(i).padStart(3, '0');
      this.load.image(`rd-pablo-hurt-${n}`, `${pablo}Hurt/0_Valkyrie_Hurt_${n}.png`);
    }
    this._loadFrames('rd-spell', 'sprites/ghost-attack-effects/Smoke%20Spell/PNG/Smoke%20Spell_Frame_', 10);
    this._loadFrames('rd-blow', 'sprites/ghost-attack-effects/Smoke%20Blow/PNG/Smoke%20Blow_Frame_', 12);
    this._loadFrames('rd-poison', 'sprites/ghost-attack-effects/Poisonous%20Smoke/PNG/Posionous%20Smoke_Frame_', 12);
    this._loadFrames('rd-explosion', 'sprites/ghost-attack-effects/Smoke%20Explosion/PNG/Smoke%20Explosion_Frame_', 16);
  }

  _loadFrames(prefix, path, count) {
    for (let i = 1; i <= count; i++) this.load.image(`${prefix}-${i}`, `${path}${String(i).padStart(2, '0')}.png`);
  }

  create() {
    this._config = { bpm: 148, songOffset: 0.118, calibrationOffset: 0, beatsPerMeasure: 4, audioStart: 115, duration: 60, approach: 2.5, perfect: 0.080, good: 0.150, okay: 0.200, shieldStreak: 3, maxHealth: 140 };
    this._beatDuration = 60 / this._config.bpm;
    this._state = 'intro'; this._health = this._config.maxHealth; this._streak = 0; this._protected = false; this._debug = false;
    this._lanes = ['LEFT', 'UP', 'DOWN', 'RIGHT']; this._laneX = { LEFT: 260, UP: 350, DOWN: 450, RIGHT: 540 }; this._arrowFrame = { LEFT: 0, UP: 1, RIGHT: 2, DOWN: 3 }; this._hitY = 180;
    this._registerAnimations(); this._buildScene(); this._buildIntro(); this._buildEscape(); this._bindInput();
    this.cameras.main.fadeIn(350, 0, 0, 0);
  }

  _registerAnimations() {
    const create = (key, prefix, count, rate, repeat) => {
      if (!this.anims.exists(key)) this.anims.create({
        key,
        frames: Array.from({ length: count }, (_, i) => ({
          key: prefix.includes('pablo') ? `${prefix}-${String(i).padStart(3, '0')}` : `${prefix}-${i + 1}`,
        })),
        frameRate: rate,
        repeat,
      });
    };
    create('rd-pablo-idle', 'rd-pablo-idle', 18, 10, -1); create('rd-pablo-hurt', 'rd-pablo-hurt', 12, 14, 0);
    create('rd-spell', 'rd-spell', 10, 14, -1); create('rd-blow', 'rd-blow', 12, 14, -1);
    create('rd-poison', 'rd-poison', 12, 18, 0); create('rd-explosion', 'rd-explosion', 16, 20, 0);
  }

  _buildScene() {
    // Background compositing: sky → distant ground → foreground grass platform.
    this.add.image(400, 300, 'rd-bg-sky').setDisplaySize(800, 600);
    this.add.image(400, 550, 'rd-bg-ground').setOrigin(0.5, 1).setScale(800 / 576);
    this.add.image(400, 505, 'rd-bg-platform').setOrigin(0.5, 1).setScale(800 / 576);
    const shade = this.add.graphics().fillStyle(0x01030c, 0.56).fillRect(0, 0, 800, 600);
    shade.setDepth(1);
    this._lanesGfx = this.add.graphics().setDepth(2); this._beatGfx = this.add.graphics().setDepth(3); this._drawLanes();
    this._pablo = this.add.sprite(400, 288, 'rd-pablo-idle-000').setScale(0.15).setDepth(8).play('rd-pablo-idle');
    this._pabloFacing = 1; // right: the book emerges on the side Pablo is facing
    this._pablo.setFlipX(false);
    this._shieldGfx = this.add.graphics().setDepth(7);
    this._bibleX = this._pablo.x + this._pabloFacing * 86;
    this._bible = this.add.image(this._bibleX, 380, 'rd-bible').setScale(0.16).setDepth(7).setAlpha(0);
    this._bibleGlow = this.add.graphics().setDepth(6);
    this._bibleGlow.fillStyle(0xffe687, 0.08).fillCircle(this._bibleX, 315, 62).fillStyle(0xfff5c0, 0.14).fillCircle(this._bibleX, 315, 38).setAlpha(0);
    this._feedback = this.add.text(400, 100, '', { fontSize: '20px', fontFamily: 'Georgia, serif', fontStyle: 'bold', color: '#f2d77d', stroke: '#080a16', strokeThickness: 4 }).setOrigin(0.5).setDepth(15);
    this._feedback.setAlpha(0);
    this._buildHud(); this._buildPanels();
  }

  _drawLanes() {
    const g = this._lanesGfx, y1 = 48, y2 = 205, hitY = this._hitY;
    // FNF-inspired transparent lanes: only subtle guides and outlined receptors.
    g.lineStyle(1, 0x9cbcff, 0.16).strokeRoundedRect(210, 38, 380, 178, 14);
    this._lanes.forEach(lane => {
      const x = this._laneX[lane];
      g.lineStyle(1, 0x94b8ff, 0.22).lineBetween(x, y1, x, y2);
      g.fillStyle(0x7998ef, 0.08).fillRoundedRect(x - 43, hitY - 25, 86, 50, 9);
      g.lineStyle(2, 0xc2d6ff, 0.82).strokeRoundedRect(x - 43, hitY - 25, 86, 50, 9);
    });
    this._lanes.forEach(lane => this.add.sprite(this._laneX[lane], hitY, 'rd-arrows', this._arrowFrame[lane]).setScale(0.32).setDepth(4));
  }

  _buildHud() {
    this.add.text(400, 20, 'LA ARMADURA DE DIOS', { fontSize: '19px', fontFamily: 'Georgia, serif', color: '#e3cd78', fontStyle: 'bold', letterSpacing: 2 }).setOrigin(0.5).setDepth(12);
    this._timeText = this.add.text(22, 22, '', { fontSize: '13px', fontFamily: 'Georgia, serif', color: '#b8c5e9' }).setDepth(12);
    this._streakText = this.add.text(778, 22, '', { fontSize: '13px', fontFamily: 'Georgia, serif', color: '#d8c36d', align: 'right' }).setOrigin(1, 0).setDepth(12);
    this._healthGfx = this.add.graphics().setDepth(12); this._healthText = this.add.text(22, 73, '', { fontSize: '11px', fontFamily: 'Georgia, serif', color: '#d6ddef' }).setDepth(12);
    this._debugText = this.add.text(18, 535, '', { fontSize: '11px', fontFamily: 'monospace', color: '#a9e8da', lineSpacing: 3 }).setDepth(30).setVisible(false);
    this._refreshHud();
  }

  _buildIntro() {
    const c = this.add.container(0, 0).setDepth(40);
    c.add(this.add.graphics().fillStyle(0x000000, 0.74).fillRect(0, 0, 800, 600));
    c.add(this.add.graphics().fillStyle(0x0b1028, 1).fillRoundedRect(150, 150, 500, 285, 16).lineStyle(1, 0x687bc0, 1).strokeRoundedRect(150, 150, 500, 285, 16));
    c.add(this.add.text(400, 194, 'RITMO Y DEFENSA', { fontSize: '24px', fontFamily: 'Georgia, serif', fontStyle: 'bold', color: '#e7cf78', letterSpacing: 2 }).setOrigin(0.5));
    c.add(this.add.text(400, 254, 'Sigue las flechas al ritmo de la canción.\nTres aciertos seguidos activan el escudo.', { fontSize: '15px', fontFamily: 'Georgia, serif', color: '#b7c2df', align: 'center', lineSpacing: 7 }).setOrigin(0.5));
    c.add(this.add.text(400, 313, 'Sobrevive 60 segundos.', { fontSize: '14px', fontFamily: 'Georgia, serif', color: '#8fcf9c', fontStyle: 'italic' }).setOrigin(0.5));
    const bg = this.add.graphics().fillStyle(0x1d377d, 1).fillRoundedRect(275, 355, 250, 46, 9).lineStyle(1, 0x7294ee, 1).strokeRoundedRect(275, 355, 250, 46, 9); c.add(bg);
    c.add(this.add.text(400, 378, 'COMENZAR  →', { fontSize: '15px', fontFamily: 'Georgia, serif', color: '#e5edff', fontStyle: 'bold' }).setOrigin(0.5));
    const z = this.add.zone(400, 378, 250, 46).setInteractive({ useHandCursor: true }).setDepth(42);
    z.on('pointerdown', () => { c.destroy(); z.destroy(); this._startRound(); });
  }

  _buildPanels() { this._endPanel = null; }

  _buildEscape() {
    const t = this.add.text(784, 584, '← Abandonar', { fontSize: '12px', fontFamily: 'Georgia, serif', color: '#b0b9d7' })
      .setOrigin(1, 1).setDepth(46).setInteractive({ useHandCursor: true });
    t.on('pointerover', () => t.setColor('#ffffff'));
    t.on('pointerout', () => t.setColor('#b0b9d7'));
    t.on('pointerdown', () => this._returnToMenu());
  }

  _bindInput() {
    this.input.keyboard.on('keydown-LEFT', () => this._handleInput('LEFT'));
    this.input.keyboard.on('keydown-UP', () => this._handleInput('UP'));
    this.input.keyboard.on('keydown-DOWN', () => this._handleInput('DOWN'));
    this.input.keyboard.on('keydown-RIGHT', () => this._handleInput('RIGHT'));
    this.input.keyboard.on('keydown-F3', () => { this._debug = !this._debug; this._debugText.setVisible(this._debug); });
  }

  _startRound() {
    if (window.gameMusic) window.gameMusic.pause();
    this._clearRoundObjects();
    this._state = 'playing'; this._health = this._config.maxHealth; this._streak = 0; this._protected = false; this._bibleShown = false;
    this._notes = this._buildBeatmap(); this._attacks = this._buildAttacks();
    this._song = this.sound.add('rhythm-defense-song', { volume: typeof window.gameMusicVolume === 'number' ? window.gameMusicVolume : 0.32 });
    window.activeRhythmMusic = this._song;
    this._song.play({ seek: this._config.audioStart });
    this._refreshHud(); this._setShield(false);
  }

  _clearRoundObjects() {
    if (this._song) { this._song.stop(); this._song.destroy(); this._song = null; }
    window.activeRhythmMusic = null;
    (this._notes || []).forEach(note => { if (note.view) note.view.destroy(); });
    (this._attacks || []).forEach(attack => { if (attack.sprite) attack.sprite.destroy(); });
  }

  _buildBeatmap() {
    const result = [], lanes = ['LEFT', 'UP', 'RIGHT', 'DOWN'];
    const rhythmicPhrases = [
      [0, 1, 3],
      [0, 2, 3],
      [0, 1, 2],
      [0, 2, 3],
    ];
    const firstBeat = Math.ceil((this._config.audioStart - this._config.songOffset) / this._beatDuration) + 8;
    const lastBeat = Math.floor((this._config.audioStart + this._config.duration - this._config.songOffset) / this._beatDuration);
    let previousLane = null;
    for (let measure = firstBeat; measure < lastBeat; measure += this._config.beatsPerMeasure) {
      const phrase = Phaser.Utils.Array.GetRandom(rhythmicPhrases);
      phrase.forEach(offset => {
        const beat = measure + offset;
        if (beat >= lastBeat) return;
        const available = lanes.filter(lane => lane !== previousLane);
        const lane = Phaser.Utils.Array.GetRandom(available);
        result.push({ beat, lane, hit: false, missed: false, view: null });
        previousLane = lane;
      });
    }
    return result.sort((a, b) => a.beat - b.beat);
  }

  _buildAttacks() {
    const attacks = [];
    const origins = [
      { x: 400, y: 95, direction: 'top' },
      { x: 55, y: 300, direction: 'left' },
      { x: 745, y: 300, direction: 'right' },
    ];
    let index = 0;
    const firstImpactBeat = Math.ceil((this._config.audioStart - this._config.songOffset) / this._beatDuration) + 24;
    const lastImpactBeat = Math.floor((this._config.audioStart + this._config.duration - this._config.songOffset) / this._beatDuration);
    for (let impactBeat = firstImpactBeat; impactBeat < lastImpactBeat; impactBeat += 18) {
      const origin = origins[index++ % origins.length];
      attacks.push({ impactBeat, approachBeats: 7, damage: 15, type: impactBeat % 36 === 0 ? 'spell' : 'blow', sprite: null, impacted: false, origin });
    }
    return attacks;
  }

  _songTime() { return this._song && typeof this._song.seek === 'number' ? this._song.seek : 0; }
  _beatToTime(beat) { return this._config.songOffset + this._config.calibrationOffset + beat * this._beatDuration; }

  update() {
    if (this._state !== 'playing') return;
    const time = this._songTime();
    this._updateNotes(time); this._updateAttacks(time); this._refreshHud(); this._updateDebug(time);
    if (time >= this._config.audioStart + this._config.duration) this._win();
  }

  _updateNotes(time) {
    this._notes.forEach(note => {
      if (note.hit || note.missed) return;
      const expected = this._beatToTime(note.beat), until = expected - time;
      if (until <= this._config.approach && !note.view) note.view = this.add.sprite(this._laneX[note.lane], 0, 'rd-arrows', this._arrowFrame[note.lane]).setScale(0.34).setDepth(5);
      if (note.view) note.view.setY(this._hitY - Phaser.Math.Clamp(until / this._config.approach, 0, 1) * 125);
      if (time > expected + this._config.okay) this._miss(note);
    });
  }

  _handleInput(lane) {
    if (this._state !== 'playing') return;
    const time = this._songTime();
    const candidates = this._notes.filter(n => !n.hit && !n.missed && n.lane === lane);
    const note = candidates.sort((a, b) => Math.abs(this._beatToTime(a.beat) - time) - Math.abs(this._beatToTime(b.beat) - time))[0];
    if (!note || Math.abs(this._beatToTime(note.beat) - time) > this._config.okay) { this._breakStreak('MISS'); return; }
    const error = Math.abs(time - this._beatToTime(note.beat));
    const result = error <= this._config.perfect ? 'PERFECT' : error <= this._config.good ? 'GOOD' : 'OKAY';
    note.hit = true; if (note.view) note.view.destroy();
    this._streak++; this._lastInput = `${result}  ${Math.round(error * 1000)}ms`; this._showFeedback(result, result === 'PERFECT' ? '#fff0a7' : '#94e8ff');
    if (!this._bibleShown) this._showBible(); if (this._streak >= this._config.shieldStreak) this._setShield(true);
  }

  _miss(note) { note.missed = true; if (note.view) note.view.destroy(); this._breakStreak('MISS'); }
  _breakStreak(result) { if (this._streak || this._protected) this._showFeedback(result, '#ef7777'); this._lastInput = result; this._streak = 0; this._setShield(false); }

  _setShield(on) {
    this._protected = on; this._shieldGfx.clear();
    if (on) {
      this._pablo.setTint(0x79bfff);
      this._shieldGfx.lineStyle(3, 0x68c8ff, 0.8).strokeCircle(this._pablo.x, this._pablo.y - 12, 68);
    } else this._pablo.clearTint();
  }

  _showBible() {
    this._bibleShown = true;
    this._bible.setAlpha(0).setY(380).setScale(0.16);
    this._bibleGlow.setAlpha(0);
    this.tweens.add({ targets: this._bible, alpha: 1, y: 315, scaleX: 0.24, scaleY: 0.24, duration: 620, ease: 'Back.easeOut' });
    this.tweens.add({ targets: this._bibleGlow, alpha: 1, duration: 350 });
    this.cameras.main.flash(180, 255, 236, 150);
    this.tweens.add({ targets: [this._bible, this._bibleGlow], alpha: 0.65, duration: 800, delay: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  _updateAttacks(time) {
    this._attacks.forEach(attack => {
      if (attack.impacted) return;
      const impact = this._beatToTime(attack.impactBeat), spawn = this._beatToTime(attack.impactBeat - attack.approachBeats);
      if (time < spawn) return;
      if (!attack.sprite) {
        attack.sprite = this.add.sprite(attack.origin.x, attack.origin.y, `rd-${attack.type}-1`).setDepth(6).setScale(0.16);
        // Side attacks hold a stable image while travelling, avoiding a visibly
        // restarting loop. Top attacks keep their ambient smoke animation.
        if (attack.origin.direction === 'top') attack.sprite.play(`rd-${attack.type}`);
      }
      const p = Phaser.Math.Clamp((time - spawn) / (impact - spawn), 0, 1);
      const targetX = this._pablo.x, targetY = this._pablo.y - 10;
      const sway = Math.sin(p * Math.PI * 5) * 30;
      attack.sprite.x = Phaser.Math.Linear(attack.origin.x, targetX, p) + (attack.origin.direction === 'top' ? sway : 0);
      attack.sprite.y = Phaser.Math.Linear(attack.origin.y, targetY, p) + (attack.origin.direction === 'top' ? 0 : sway);
      attack.sprite.setScale(0.14 + p * 0.44);
      if (p >= 1) this._impact(attack);
    });
  }

  _impact(attack) {
    attack.impacted = true; if (attack.sprite) attack.sprite.destroy();
    const effect = this.add.sprite(this._pablo.x, this._pablo.y - 10, attack.type === 'spell' ? 'rd-poison-1' : 'rd-explosion-1').setDepth(14).setScale(0.45).play(attack.type === 'spell' ? 'rd-poison' : 'rd-explosion');
    effect.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => effect.destroy());
    if (this._protected) { this._showFeedback('¡BLOQUEO!', '#78d9ff'); this.cameras.main.flash(120, 110, 210, 255); return; }
    this._health -= attack.damage; this._pablo.setTint(0xff7777).play('rd-pablo-hurt'); this.cameras.main.shake(180, 0.012); this._showFeedback(`-${attack.damage} VIDA`, '#ff7373');
    this._pablo.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => { if (this._state === 'playing') this._pablo.play('rd-pablo-idle').clearTint(); });
    if (this._health <= 0) this._lose();
  }

  _showFeedback(text, color) { this._feedback.setText(text).setColor(color).setAlpha(1).setScale(0.8); this.tweens.add({ targets: this._feedback, alpha: 0, scale: 1.15, duration: 420, ease: 'Quad.easeOut' }); }

  _refreshHud() {
    this._timeText.setText(this._state === 'playing' ? `${Math.max(0, Math.ceil(this._config.audioStart + this._config.duration - this._songTime()))} s` : '60 s');
    this._streakText.setText(`RACHA ${this._streak} / ${this._config.shieldStreak}\n${this._protected ? 'ESCUDO ACTIVO' : 'VULNERABLE'}`).setColor(this._protected ? '#7ed7ff' : '#d8c36d');
    this._healthGfx.clear().fillStyle(0x120b15, 0.9).fillRoundedRect(20, 54, 185, 15, 7).fillStyle(this._health > 40 ? 0x55c877 : 0xd85a5a, 1).fillRoundedRect(22, 56, 181 * Math.max(0, this._health) / this._config.maxHealth, 11, 5);
    this._healthText.setText(`VIDA ${Math.max(0, this._health)} / ${this._config.maxHealth}`);
  }

  _updateDebug(time) {
    this._beatGfx.clear();
    if (!this._debug) return;
    for (let beat = Math.floor((time - this._config.songOffset) / this._beatDuration) - 1; beat < Math.floor((time - this._config.songOffset) / this._beatDuration) + 8; beat++) {
      const until = this._beatToTime(beat) - time;
      if (until < -0.15 || until > this._config.approach) continue;
      const y = this._hitY - Phaser.Math.Clamp(until / this._config.approach, 0, 1) * 125;
      this._beatGfx.lineStyle(beat % this._config.beatsPerMeasure === 0 ? 2 : 1, beat % this._config.beatsPerMeasure === 0 ? 0x78e2cf : 0x5c86b4, 0.52).lineBetween(225, y, 575, y);
    }
    const next = this._notes.find(n => !n.hit && !n.missed);
    this._debugText.setText(`BPM: ${this._config.bpm}\nSong: ${time.toFixed(3)}s\nBeat: ${((time - this._config.songOffset) / this._beatDuration).toFixed(2)}\nRacha: ${this._streak} / ${this._config.shieldStreak}\nEscudo: ${this._protected ? 'ON' : 'OFF'}\nPróxima: ${next ? next.lane : '-'}\nEsperada: ${next ? this._beatToTime(next.beat).toFixed(3) : '-'}\nInput: ${this._lastInput || '-'}`);
  }

  _win() { if (this._state !== 'playing') return; this._state = 'won'; GameData.MINIGAMES[2].completed = true; this._song.stop(); this._showEnd(true); }
  _lose() { if (this._state !== 'playing') return; this._state = 'lost'; this._song.stop(); this._showEnd(false); }

  _showEnd(won) {
    const c = this.add.container(0, 0).setDepth(50); c.add(this.add.graphics().fillStyle(0x000000, 0.78).fillRect(0, 0, 800, 600));
    c.add(this.add.graphics().fillStyle(0x0b1028, 1).fillRoundedRect(150, 145, 500, 310, 16).lineStyle(1, won ? 0x62a872 : 0xa85d67, 1).strokeRoundedRect(150, 145, 500, 310, 16));
    c.add(this.add.text(400, 196, won ? 'DESAFÍO COMPLETADO' : 'HAS CAÍDO EN BATALLA', { fontSize: '22px', fontFamily: 'Georgia, serif', fontStyle: 'bold', color: won ? '#dfcd7b' : '#ef8585', letterSpacing: 2 }).setOrigin(0.5));
    c.add(this.add.text(400, 260, won ? 'Efesios 6:11–13' : 'La armadura se fortalece\ncon cada paso de fe.', { fontSize: '18px', fontFamily: 'Georgia, serif', color: '#aebbe0', align: 'center', lineSpacing: 7 }).setOrigin(0.5));
    c.add(this.add.text(400, 315, won ? '“Vestíos de toda la armadura de Dios.”' : 'Inténtalo de nuevo y conserva el ritmo.', { fontSize: '14px', fontFamily: 'Georgia, serif', color: '#aebbe0', fontStyle: 'italic', align: 'center' }).setOrigin(0.5));
    const labels = won ? [{ text: 'VOLVER AL MENÚ  →', x: 400, action: () => this._returnToMenu() }] : [{ text: 'REINTENTAR', x: 285, action: () => { c.destroy(); this._startRound(); } }, { text: 'VOLVER AL MENÚ', x: 515, action: () => this._returnToMenu() }];
    labels.forEach(item => { c.add(this.add.graphics().fillStyle(0x1d377d, 1).fillRoundedRect(item.x - 100, 375, 200, 42, 8).lineStyle(1, 0x7394e8, 1).strokeRoundedRect(item.x - 100, 375, 200, 42, 8)); c.add(this.add.text(item.x, 396, item.text, { fontSize: '13px', fontFamily: 'Georgia, serif', color: '#e5edff' }).setOrigin(0.5)); const z = this.add.zone(item.x, 396, 200, 42).setDepth(52).setInteractive({ useHandCursor: true }); z.on('pointerdown', item.action); });
  }

  _returnToMenu() { if (this._song) this._song.stop(); window.activeRhythmMusic = null; if (window.startGameMusic) window.startGameMusic(); this.cameras.main.fadeOut(300, 0, 0, 0); this.time.delayedCall(300, () => { this.scene.stop(); this.scene.resume('MenuScene'); }); }
}

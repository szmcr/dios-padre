class CasualHubScene extends Phaser.Scene {
  constructor() { super('CasualHubScene'); }

  init(data) { this._originScene = (data && data.originScene) || 'StartScene'; }

  create() {
    const W = 800, H = 600;
    buildMountainBg(this, W, H);
    const overlay = this.add.graphics().fillStyle(0x000000, 0.62).fillRect(0, 0, W, H);
    this.add.text(W / 2, 42, 'JUEGOS CASUALES', { fontSize: '30px', fontFamily: 'Georgia, serif', fontStyle: 'bold', color: '#e8d090', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5);
    this.add.text(W / 2, 76, 'Elige cualquier juego. Tus partidas aquí no cambian el progreso de la historia.', { fontSize: '13px', fontFamily: 'Georgia, serif', color: '#bac5e5', fontStyle: 'italic' }).setOrigin(0.5);

    const games = GameData.MINIGAMES.filter(game => game.scene);
    const positions = [[180, 170], [400, 170], [620, 170], [180, 335], [400, 335], [620, 335]];
    this._cards = [];
    games.forEach((game, index) => this._buildCard(game, positions[index][0], positions[index][1]));

    const back = this.add.text(400, 538, '← VOLVER A LA HISTORIA PRINCIPAL', { fontSize: '15px', fontFamily: 'Georgia, serif', fontStyle: 'bold', color: '#d9c27b' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    back.on('pointerover', () => back.setColor('#fff0ae'));
    back.on('pointerout', () => back.setColor('#d9c27b'));
    back.on('pointerdown', () => this._returnToOrigin());
    this._hubChoice = 0; this._hubFocus = this.add.graphics().setDepth(5); this._hubBack = { x: 400, y: 538, width: 360, height: 38 };
    this.add.text(400, 575, 'PLAY: cruceta elegir · ✕ u OPTIONS confirmar', { fontSize: '11px', fontFamily: 'Georgia, serif', color: '#d3def5', stroke: '#030611', strokeThickness: 3 }).setOrigin(0.5);
    this._refreshHubFocus();
    this.cameras.main.fadeIn(400, 0, 0, 0);
  }

  _buildCard(game, x, y) {
    const titles = {
      luz: 'CAMINO A LA LUZ', roca: 'MANTÉN EL EQUILIBRIO', armadura: 'DEFENSA DEL RITMO',
      oveja: 'LA OVEJA PERDIDA', 'aves-flores': 'AVES Y FLORES', 'buena-carrera': 'LA BUENA CARRERA',
    };
    const recordLabels = {
      luz: value => `RÉCORD: ${value == null ? '—' : `${value} intento${value === 1 ? '' : 's'}`}`,
      roca: value => `RÉCORD: ${value == null ? '—' : `${value} caída${value === 1 ? '' : 's'}`}`,
      armadura: value => `RÉCORD: ${value || 0} puntos`,
      oveja: value => `RÉCORD: ${value == null ? '—' : `${value.toFixed(1)} s`}`,
      'aves-flores': value => `RÉCORD: ${value || 0} puntos`, 'buena-carrera': value => `RÉCORD: ${value == null ? '—' : `${value.toFixed(1)} s`}`,
    };
    const recordKeys = { luz: 'path-light', roca: 'pedro-balance', armadura: 'rhythm-defense', oveja: 'search-sheep', 'aves-flores': 'birds-flowers', 'buena-carrera': 'good-race' };
    const gfx = this.add.graphics();
    const draw = hovered => {
      gfx.clear().fillStyle(hovered ? 0x1d3155 : 0x101d38, 0.96).fillRoundedRect(x - 94, y - 48, 188, 96, 12).lineStyle(2, hovered ? 0x91b2e6 : 0x506a9c, 1).strokeRoundedRect(x - 94, y - 48, 188, 96, 12);
    };
    draw(false);
    this.add.text(x, y - 17, titles[game.id], { fontSize: '14px', fontFamily: 'Georgia, serif', fontStyle: 'bold', color: '#f0d882' }).setOrigin(0.5);
    this.add.text(x, y + 12, 'JUGAR', { fontSize: '14px', fontFamily: 'Georgia, serif', color: '#dce8ff', letterSpacing: 2 }).setOrigin(0.5);
    this.add.text(x, y + 34, recordLabels[game.id](GameRecords.get(recordKeys[game.id])), { fontSize: '10px', fontFamily: 'Georgia, serif', color: '#9eb2d7' }).setOrigin(0.5);
    const zone = this.add.zone(x, y, 188, 96).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => draw(true)); zone.on('pointerout', () => draw(false));
    const action = () => { this.scene.launch(game.scene); this.scene.pause(); };
    zone.off('pointerdown'); zone.on('pointerdown', action);
    this._cards.push({ x, y, width: 188, height: 96, action });
  }

  _refreshHubFocus() {
    if (!this._hubFocus) return;
    const item = this._hubChoice < this._cards.length ? this._cards[this._hubChoice] : this._hubBack;
    this._hubFocus.clear().lineStyle(8, 0xffd700, 0.2).strokeRoundedRect(item.x - item.width / 2, item.y - item.height / 2, item.width, item.height, 12);
    this._hubFocus.lineStyle(2, 0xffe28a, 0.95).strokeRoundedRect(item.x - item.width / 2, item.y - item.height / 2, item.width, item.height, 12);
  }

  update() {
    const pad = GamepadSupport.pad(this), total = this._cards.length;
    if (GamepadSupport.just(this, 'hub-up', GamepadSupport.up(pad))) this._hubChoice = this._hubChoice === total ? 4 : this._hubChoice >= 3 ? this._hubChoice - 3 : this._hubChoice;
    if (GamepadSupport.just(this, 'hub-down', GamepadSupport.down(pad))) this._hubChoice = this._hubChoice < 3 ? this._hubChoice + 3 : this._hubChoice < total ? total : this._hubChoice;
    if (this._hubChoice < total && GamepadSupport.just(this, 'hub-left', GamepadSupport.left(pad)) && this._hubChoice % 3) this._hubChoice--;
    if (this._hubChoice < total && GamepadSupport.just(this, 'hub-right', GamepadSupport.right(pad)) && this._hubChoice % 3 < 2) this._hubChoice++;
    this._refreshHubFocus();
    if (GamepadSupport.just(this, 'hub-confirm', GamepadSupport.button(pad, 0) || GamepadSupport.button(pad, 9))) { if (this._hubChoice === total) this._returnToOrigin(); else this._cards[this._hubChoice].action(); }
  }

  _returnToOrigin() {
    GameData.playMode = 'story'; GameData.returnScene = 'MenuScene';
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.time.delayedCall(300, () => this.scene.start(this._originScene));
  }
}

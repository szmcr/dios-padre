const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  backgroundColor: '#010108',
  scene: [StartScene, MenuScene, PedroBalanceScene, PathLightScene, RhythmDefenseScene, SearchSheepScene, VerificationScene, ResultScene],
  physics: { default: 'arcade', arcade: { gravity: { y: 800 }, debug: false } },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    parent: document.body,
  },
};

new Phaser.Game(config);

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  backgroundColor: '#010108',
  scene: [StartScene, MenuScene, CasualHubScene, PedroBalanceScene, PathLightScene, RhythmDefenseScene, SearchSheepScene, BirdsFlowersScene, GoodRaceScene, VerificationScene, ResultScene],
  physics: { default: 'arcade', arcade: { gravity: { y: 800 }, debug: false } },
  input: { gamepad: true },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    parent: document.body,
  },
};

new Phaser.Game(config);

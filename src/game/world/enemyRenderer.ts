import { Container, Graphics, Ticker } from 'pixi.js';
import { TILE_SIZE } from '../../constants/tiles';
import { ENEMY_FRAMES } from '../../constants/pixelArtAssets';
import { AnimatedPixelSprite } from '../../utils/animatedPixelArt';
import type { EnemyInstance } from '../../types/enemy';

const ENEMY_SIZE = TILE_SIZE - 8;
const HP_BAR_WIDTH = 20;
const HP_BAR_HEIGHT = 3;
const HP_BAR_OFFSET_Y = -(ENEMY_SIZE / 2) - 6;

export class EnemyRenderer {
  readonly container: Container;
  private sprites: Map<string, Container> = new Map();
  private animSprites: Map<string, AnimatedPixelSprite> = new Map();
  private ticker: Ticker | null = null;

  constructor() {
    this.container = new Container();
    this.container.label = 'enemies';
  }

  setTicker(ticker: Ticker): void {
    this.ticker = ticker;
    for (const anim of this.animSprites.values()) {
      anim.startAnimation(ticker);
    }
  }

  addEnemy(enemy: EnemyInstance): void {
    const wrapper = new Container();
    wrapper.label = enemy.id;
    wrapper.x = enemy.position.x;
    wrapper.y = enemy.position.y;

    const frames = ENEMY_FRAMES[enemy.type];
    const anim = new AnimatedPixelSprite(frames, ENEMY_SIZE, ENEMY_SIZE);
    anim.setAnchor(0.5, 0.5);
    wrapper.addChild(anim.container);
    this.animSprites.set(enemy.id, anim);
    if (this.ticker) anim.startAnimation(this.ticker);

    // HP bar background
    const hpBg = new Graphics();
    hpBg.rect(-HP_BAR_WIDTH / 2, HP_BAR_OFFSET_Y, HP_BAR_WIDTH, HP_BAR_HEIGHT);
    hpBg.fill({ color: 0x333333, alpha: 0.8 });
    wrapper.addChild(hpBg);

    // HP bar fill
    const hpFill = new Graphics();
    hpFill.label = 'hpFill';
    this.drawHpBar(hpFill, enemy.hp / enemy.maxHp);
    wrapper.addChild(hpFill);

    this.container.addChild(wrapper);
    this.sprites.set(enemy.id, wrapper);
  }

  removeEnemy(id: string): void {
    const sprite = this.sprites.get(id);
    if (sprite) {
      sprite.destroy({ children: true });
      this.sprites.delete(id);
    }
    const anim = this.animSprites.get(id);
    if (anim) {
      if (this.ticker) anim.stopAnimation(this.ticker);
      this.animSprites.delete(id);
    }
  }

  updateEnemy(id: string, enemy: EnemyInstance): void {
    const wrapper = this.sprites.get(id);
    if (!wrapper) return;

    wrapper.x = enemy.position.x;
    wrapper.y = enemy.position.y;

    const hpFill = wrapper.children.find((c) => c.label === 'hpFill') as Graphics | undefined;
    if (hpFill) {
      this.drawHpBar(hpFill, enemy.hp / enemy.maxHp);
    }
  }

  private drawHpBar(g: Graphics, ratio: number): void {
    g.clear();
    const fillWidth = Math.max(0, HP_BAR_WIDTH * Math.max(0, Math.min(1, ratio)));
    if (fillWidth > 0) {
      g.rect(-HP_BAR_WIDTH / 2, HP_BAR_OFFSET_Y, fillWidth, HP_BAR_HEIGHT);
      g.fill({ color: ratio > 0.5 ? 0x00cc00 : ratio > 0.25 ? 0xcccc00 : 0xcc0000 });
    }
  }

  destroy(): void {
    if (this.ticker) {
      for (const anim of this.animSprites.values()) {
        anim.stopAnimation(this.ticker);
      }
    }
    this.container.destroy({ children: true });
    this.sprites.clear();
    this.animSprites.clear();
  }
}

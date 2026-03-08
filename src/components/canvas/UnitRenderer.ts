import { Container, Graphics, Text, Ticker } from 'pixi.js';
import { Personality, UnitState, type UnitInstance } from '../../types/unit';
import { gradeColor } from '../../utils/color';
import { TILE_SIZE } from '../../constants/tiles';
import { UNIT_FRAMES } from '../../constants/pixelArtAssets';
import { BASE_GATHER_DURATION } from '../../constants/balance';
import { AnimatedPixelSprite } from '../../utils/animatedPixelArt';

const UNIT_SIZE = TILE_SIZE - 4;

export class UnitRenderer {
  readonly container: Container;
  private sprites: Map<string, Container> = new Map();
  private animSprites: Map<string, AnimatedPixelSprite> = new Map();
  private ticker: Ticker | null = null;

  constructor() {
    this.container = new Container();
    this.container.label = 'units';
  }

  setTicker(ticker: Ticker): void {
    this.ticker = ticker;
    for (const anim of this.animSprites.values()) {
      anim.startAnimation(ticker);
    }
  }

  addUnit(unit: UnitInstance) {
    const sprite = this.createUnitSprite(unit);
    sprite.x = unit.position.x;
    sprite.y = unit.position.y;
    this.container.addChild(sprite);
    this.sprites.set(unit.id, sprite);
  }

  removeUnit(id: string) {
    const sprite = this.sprites.get(id);
    if (sprite) {
      this.container.removeChild(sprite);
      sprite.destroy({ children: true });
      this.sprites.delete(id);
    }
    const anim = this.animSprites.get(id);
    if (anim) {
      if (this.ticker) anim.stopAnimation(this.ticker);
      this.animSprites.delete(id);
    }
  }

  updateUnit(unit: UnitInstance) {
    const sprite = this.sprites.get(unit.id);
    if (!sprite) return;

    sprite.x = unit.position.x;
    sprite.y = unit.position.y;

    // Update personality border
    const border = sprite.getChildByLabel('border') as Graphics;
    if (border) {
      border.clear();
      border.roundRect(-UNIT_SIZE / 2 - 1, -UNIT_SIZE / 2 - 1, UNIT_SIZE + 2, UNIT_SIZE + 2, 4);
      border.stroke({
        color: unit.personality === Personality.DARK ? 0xff4444 : 0xd4af37,
        width: 2,
      });
    }

    // Update name label
    const nameLabel = sprite.getChildByLabel('name') as Text;
    if (nameLabel) {
      nameLabel.style.fill = unit.state === UnitState.DEAD ? 0x888888 : 0xffffff;
    }

    sprite.alpha = unit.state === UnitState.DEAD ? 0.4 : 1;

    // Gather progress bar
    const progressBar = sprite.getChildByLabel('progressBar') as Graphics;
    if (unit.state === UnitState.WORKING && unit.gatherProgress > 0) {
      if (progressBar) {
        progressBar.clear();
        const barWidth = UNIT_SIZE;
        const barHeight = 3;
        const progress = Math.min(unit.gatherProgress / BASE_GATHER_DURATION, 1);
        progressBar.rect(-barWidth / 2, -UNIT_SIZE / 2 - 10, barWidth, barHeight);
        progressBar.fill({ color: 0x333333, alpha: 0.7 });
        progressBar.rect(-barWidth / 2, -UNIT_SIZE / 2 - 10, barWidth * progress, barHeight);
        progressBar.fill(0x44ff44);
        progressBar.visible = true;
      }
    } else if (progressBar) {
      progressBar.visible = false;
    }
  }

  getSprite(id: string): Container | undefined {
    return this.sprites.get(id);
  }

  private createUnitSprite(unit: UnitInstance): Container {
    const container = new Container();
    container.label = unit.id;

    // Animated sprite body
    const frames = UNIT_FRAMES[unit.grade];
    const anim = new AnimatedPixelSprite(frames, UNIT_SIZE, UNIT_SIZE);
    anim.setAnchor(0.5, 0.5);
    container.addChild(anim.container);
    this.animSprites.set(unit.id, anim);
    if (this.ticker) anim.startAnimation(this.ticker);

    // Personality border overlay
    const border = new Graphics();
    border.label = 'border';
    border.roundRect(-UNIT_SIZE / 2 - 1, -UNIT_SIZE / 2 - 1, UNIT_SIZE + 2, UNIT_SIZE + 2, 4);
    border.stroke({
      color: unit.personality === Personality.DARK ? 0xff4444 : 0xd4af37,
      width: 2,
    });
    container.addChild(border);

    // Grade indicator (small dot)
    const dot = new Graphics();
    dot.circle(0, -UNIT_SIZE / 2 - 4, 3);
    dot.fill(gradeColor(unit.grade));
    container.addChild(dot);

    // Name label
    const name = new Text({
      text: unit.name,
      style: {
        fontSize: 9,
        fill: 0xffffff,
        fontFamily: 'monospace',
        align: 'center',
      },
    });
    name.label = 'name';
    name.anchor.set(0.5, 0);
    name.y = UNIT_SIZE / 2 + 2;
    container.addChild(name);

    // Gather progress bar (hidden by default)
    const progressBar = new Graphics();
    progressBar.label = 'progressBar';
    progressBar.visible = false;
    container.addChild(progressBar);

    return container;
  }

  destroy() {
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

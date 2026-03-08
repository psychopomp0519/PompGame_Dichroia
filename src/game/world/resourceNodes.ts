import { Container, Text, Ticker } from 'pixi.js';
import { ResourceType, type ResourceNodeInstance } from '../../types/resource';
import { TILE_SIZE } from '../../constants/tiles';
import { RESOURCE_FRAMES, DEPLETED_RESOURCE_FRAMES } from '../../constants/pixelArtAssets';
import { AnimatedPixelSprite } from '../../utils/animatedPixelArt';

export class ResourceNodeRenderer {
  readonly container: Container;
  private sprites: Map<string, Container> = new Map();
  private animSprites: Map<string, AnimatedPixelSprite> = new Map();
  private ticker: Ticker | null = null;

  constructor() {
    this.container = new Container();
    this.container.label = 'resourceNodes';
  }

  setTicker(ticker: Ticker): void {
    this.ticker = ticker;
    for (const anim of this.animSprites.values()) {
      anim.startAnimation(ticker);
    }
  }

  addNode(node: ResourceNodeInstance) {
    const wrapper = new Container();
    wrapper.label = node.id;
    wrapper.x = node.position.x;
    wrapper.y = node.position.y;

    const frames = RESOURCE_FRAMES[node.type];
    const anim = new AnimatedPixelSprite(frames, TILE_SIZE, TILE_SIZE);
    anim.setAnchor(0.5, 0.5);
    wrapper.addChild(anim.container);
    this.animSprites.set(node.id, anim);

    if (this.ticker) anim.startAnimation(this.ticker);

    // Count label
    const count = new Text({
      text: `${node.currentCapacity}`,
      style: { fontSize: 8, fill: 0xffffff, fontFamily: 'monospace' },
    });
    count.label = 'count';
    count.anchor.set(0.5, 0);
    count.y = TILE_SIZE / 2 + 2;
    wrapper.addChild(count);

    this.container.addChild(wrapper);
    this.sprites.set(node.id, wrapper);
  }

  removeNode(id: string) {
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

  updateNode(node: ResourceNodeInstance) {
    const sprite = this.sprites.get(node.id);
    if (!sprite) return;

    const depleted = node.currentCapacity <= 0;
    const anim = this.animSprites.get(node.id);

    if (anim) {
      const depletedFrames = DEPLETED_RESOURCE_FRAMES[node.type];
      if (depleted && depletedFrames) {
        anim.setFrames(depletedFrames);
      } else if (!depleted) {
        anim.setFrames(RESOURCE_FRAMES[node.type]);
      }
    }

    sprite.alpha = depleted ? 0.5 : 1;

    const countLabel = sprite.getChildByLabel('count') as Text;
    if (countLabel) {
      countLabel.text = `${node.currentCapacity}`;
    }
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

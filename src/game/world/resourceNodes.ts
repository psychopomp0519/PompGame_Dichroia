import { Container, Graphics, Text } from 'pixi.js';
import { ResourceType, type ResourceNodeInstance } from '../../types/resource';
import { TILE_SIZE } from '../../constants/tiles';

const NODE_SIZE = TILE_SIZE - 8;

const RESOURCE_COLORS: Record<ResourceType, number> = {
  [ResourceType.WOOD]: 0x8b4513,
  [ResourceType.STONE]: 0x808080,
  [ResourceType.LEAF]: 0x228b22,
  [ResourceType.VINE]: 0x556b2f,
  [ResourceType.TWIG]: 0xa0522d,
  [ResourceType.LIGHT_FRUIT]: 0xffd700,
  [ResourceType.COOKED_FRUIT]: 0xff8c00,
  [ResourceType.DARK_SHARD]: 0x4b0082,
  [ResourceType.IRON_ORE]: 0x696969,
  [ResourceType.IRON_INGOT]: 0xc0c0c0,
  [ResourceType.CLOTH]: 0xf5deb3,
  [ResourceType.LEATHER]: 0x8b6914,
};

const RESOURCE_LABELS: Partial<Record<ResourceType, string>> = {
  [ResourceType.WOOD]: '🌲',
  [ResourceType.STONE]: '🪨',
  [ResourceType.LEAF]: '🍃',
  [ResourceType.TWIG]: '🪵',
  [ResourceType.LIGHT_FRUIT]: '🍎',
};

export class ResourceNodeRenderer {
  readonly container: Container;
  private sprites: Map<string, Container> = new Map();

  constructor() {
    this.container = new Container();
    this.container.label = 'resourceNodes';
  }

  addNode(node: ResourceNodeInstance) {
    const sprite = this.createNodeSprite(node);
    sprite.x = node.position.x;
    sprite.y = node.position.y;
    this.container.addChild(sprite);
    this.sprites.set(node.id, sprite);
  }

  removeNode(id: string) {
    const sprite = this.sprites.get(id);
    if (sprite) {
      this.container.removeChild(sprite);
      sprite.destroy({ children: true });
      this.sprites.delete(id);
    }
  }

  updateNode(node: ResourceNodeInstance) {
    const sprite = this.sprites.get(node.id);
    if (!sprite) return;

    const depleted = node.currentCapacity <= 0;
    sprite.alpha = depleted ? 0.3 : 1;

    const countLabel = sprite.getChildByLabel('count') as Text;
    if (countLabel) {
      countLabel.text = `${node.currentCapacity}`;
    }
  }

  private createNodeSprite(node: ResourceNodeInstance): Container {
    const container = new Container();
    container.label = node.id;

    const color = RESOURCE_COLORS[node.type] ?? 0x888888;

    // Body circle
    const body = new Graphics();
    body.circle(0, 0, NODE_SIZE / 2);
    body.fill(color);
    body.circle(0, 0, NODE_SIZE / 2);
    body.stroke({ color: 0x000000, width: 1, alpha: 0.3 });
    container.addChild(body);

    // Label
    const label = RESOURCE_LABELS[node.type];
    if (label) {
      const text = new Text({
        text: label,
        style: { fontSize: 14, align: 'center' },
      });
      text.anchor.set(0.5);
      container.addChild(text);
    }

    // Count
    const count = new Text({
      text: `${node.currentCapacity}`,
      style: { fontSize: 8, fill: 0xffffff, fontFamily: 'monospace' },
    });
    count.label = 'count';
    count.anchor.set(0.5, 0);
    count.y = NODE_SIZE / 2 + 2;
    container.addChild(count);

    return container;
  }

  destroy() {
    this.container.destroy({ children: true });
    this.sprites.clear();
  }
}

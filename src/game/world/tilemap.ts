import { Container, Graphics } from 'pixi.js';
import { TILE_SIZE, TileType, TILE_COLORS } from '../../constants/tiles';
import { randomInt } from '../../utils/math';

export interface TileData {
  type: TileType;
  walkable: boolean;
  buildable: boolean;
}

export class TileMap {
  readonly width: number;
  readonly height: number;
  readonly tiles: TileData[][];
  readonly container: Container;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.tiles = [];
    this.container = new Container();
    this.container.label = 'tilemap';

    this.generate();
    this.render();
  }

  private generate() {
    for (let y = 0; y < this.height; y++) {
      this.tiles[y] = [];
      for (let x = 0; x < this.width; x++) {
        const isEdge = x === 0 || y === 0 || x === this.width - 1 || y === this.height - 1;
        const isWater = isEdge && randomInt(0, 3) === 0;

        this.tiles[y][x] = {
          type: isWater ? TileType.WATER : TileType.GRASS,
          walkable: !isWater,
          buildable: !isWater && !isEdge,
        };
      }
    }

    // Center area: dirt path
    const cx = Math.floor(this.width / 2);
    const cy = Math.floor(this.height / 2);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const tx = cx + dx;
        const ty = cy + dy;
        if (tx >= 0 && tx < this.width && ty >= 0 && ty < this.height) {
          this.tiles[ty][tx] = {
            type: TileType.DIRT,
            walkable: true,
            buildable: true,
          };
        }
      }
    }
  }

  private render() {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const tile = this.tiles[y][x];
        const g = new Graphics();
        g.rect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        g.fill(TILE_COLORS[tile.type]);
        g.rect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        g.stroke({ color: 0x000000, width: 0.5, alpha: 0.1 });
        this.container.addChild(g);
      }
    }
  }

  getTile(x: number, y: number): TileData | null {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return null;
    return this.tiles[y][x];
  }

  worldToTile(worldX: number, worldY: number): { x: number; y: number } {
    return {
      x: Math.floor(worldX / TILE_SIZE),
      y: Math.floor(worldY / TILE_SIZE),
    };
  }

  tileToWorld(tileX: number, tileY: number): { x: number; y: number } {
    return {
      x: tileX * TILE_SIZE + TILE_SIZE / 2,
      y: tileY * TILE_SIZE + TILE_SIZE / 2,
    };
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}

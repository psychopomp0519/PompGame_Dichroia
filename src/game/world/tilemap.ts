import { Assets, Container, Sprite, Texture, Ticker } from 'pixi.js';
import { TILE_FRAMES } from '../../constants/pixelArtAssets';
import { TILE_SIZE, TileType } from '../../constants/tiles';
import { DEFAULT_FPS } from '../../constants/pixelArtAssets';
import { randomInt } from '../../utils/math';

export interface TileData {
  type: TileType;
  walkable: boolean;
  buildable: boolean;
}

interface TileSprite {
  sprite: Sprite;
  type: TileType;
}

export class TileMap {
  readonly width: number;
  readonly height: number;
  readonly tiles: TileData[][];
  readonly container: Container;
  private tileSprites: TileSprite[] = [];
  private textures: Map<string, Texture> = new Map();
  private frameIndex = 0;
  private elapsed = 0;
  private frameDuration = 1 / DEFAULT_FPS;
  private tickerFn: ((ticker: Ticker) => void) | null = null;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.tiles = [];
    this.container = new Container();
    this.container.label = 'tilemap';

    this.generate();
    this.render();
    this.loadTextures();
  }

  setTicker(ticker: Ticker): void {
    if (this.tickerFn) return;
    this.tickerFn = (t) => {
      this.elapsed += t.deltaTime / 60;
      if (this.elapsed >= this.frameDuration) {
        this.elapsed -= this.frameDuration;
        this.frameIndex = (this.frameIndex + 1) % 4;
        this.updateAllTileTextures();
      }
    };
    ticker.add(this.tickerFn);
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
        const sprite = new Sprite(Texture.EMPTY);
        sprite.width = TILE_SIZE;
        sprite.height = TILE_SIZE;
        sprite.roundPixels = true;
        sprite.x = x * TILE_SIZE;
        sprite.y = y * TILE_SIZE;
        this.container.addChild(sprite);
        this.tileSprites.push({ sprite, type: tile.type });
      }
    }
  }

  private async loadTextures() {
    // Load all tile frame textures
    const allPaths: string[] = [];
    for (const frames of Object.values(TILE_FRAMES)) {
      for (const path of frames) {
        if (!allPaths.includes(path)) allPaths.push(path);
      }
    }

    await Promise.all(
      allPaths.map(async (path) => {
        const tex = await Assets.load<Texture>({ src: path, data: { scaleMode: 'nearest' } });
        this.textures.set(path, tex);
      }),
    );

    // Apply initial frame
    this.updateAllTileTextures();
  }

  private updateAllTileTextures() {
    for (const ts of this.tileSprites) {
      const frames = TILE_FRAMES[ts.type];
      const path = frames[this.frameIndex];
      const tex = this.textures.get(path);
      if (tex) {
        ts.sprite.texture = tex;
        ts.sprite.width = TILE_SIZE;
        ts.sprite.height = TILE_SIZE;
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
    this.tileSprites = [];
  }
}

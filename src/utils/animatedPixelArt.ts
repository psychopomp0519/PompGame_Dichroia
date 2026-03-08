import { Assets, Container, Sprite, Texture, Ticker } from 'pixi.js';
import { DEFAULT_FPS } from '../constants/pixelArtAssets';

const textureCache = new Map<string, Texture>();
const loadingPromises = new Map<string, Promise<Texture>>();

async function loadTexture(path: string): Promise<Texture> {
  const cached = textureCache.get(path);
  if (cached) return cached;

  let promise = loadingPromises.get(path);
  if (!promise) {
    promise = Assets.load<Texture>({ src: path, data: { scaleMode: 'nearest' } }).then((tex) => {
      textureCache.set(path, tex);
      return tex;
    });
    loadingPromises.set(path, promise);
  }
  return promise;
}

/** Preload all textures for frame paths so they're ready for immediate use. */
export async function preloadFrames(framePaths: string[]): Promise<Texture[]> {
  return Promise.all(framePaths.map(loadTexture));
}

/**
 * Creates an animated sprite container that cycles through frame SVGs.
 * Returns a Container with a Sprite child that swaps textures on a shared timer.
 */
export function createAnimatedSprite(
  frames: string[],
  width: number,
  height: number,
  fps: number = DEFAULT_FPS,
): AnimatedPixelSprite {
  return new AnimatedPixelSprite(frames, width, height, fps);
}

export class AnimatedPixelSprite {
  readonly container: Container;
  private sprite: Sprite;
  private framePaths: string[];
  private textures: (Texture | null)[];
  private frameIndex = 0;
  private elapsed = 0;
  private frameDuration: number;
  private tickerFn: ((ticker: Ticker) => void) | null = null;
  private destroyed = false;

  constructor(frames: string[], width: number, height: number, fps: number = DEFAULT_FPS) {
    this.framePaths = frames;
    this.textures = new Array(frames.length).fill(null);
    this.frameDuration = 1 / fps;

    this.container = new Container();
    this.sprite = new Sprite(Texture.EMPTY);
    this.sprite.width = width;
    this.sprite.height = height;
    this.sprite.roundPixels = true;
    this.container.addChild(this.sprite);

    // Load all frames
    for (let i = 0; i < frames.length; i++) {
      void loadTexture(frames[i]).then((tex) => {
        if (this.destroyed) return;
        this.textures[i] = tex;
        if (i === 0) {
          const { width: w, height: h } = this.sprite;
          this.sprite.texture = tex;
          this.sprite.width = w;
          this.sprite.height = h;
        }
      });
    }
  }

  /** Start animation using the given ticker. */
  startAnimation(ticker: Ticker): void {
    if (this.tickerFn) return;
    this.tickerFn = (t) => {
      this.elapsed += t.deltaTime / 60;
      if (this.elapsed >= this.frameDuration) {
        this.elapsed -= this.frameDuration;
        this.frameIndex = (this.frameIndex + 1) % this.framePaths.length;
        const tex = this.textures[this.frameIndex];
        if (tex) {
          const { width: w, height: h } = this.sprite;
          this.sprite.texture = tex;
          this.sprite.width = w;
          this.sprite.height = h;
        }
      }
    };
    ticker.add(this.tickerFn);
  }

  /** Stop animation and remove from ticker. */
  stopAnimation(ticker: Ticker): void {
    if (this.tickerFn) {
      ticker.remove(this.tickerFn);
      this.tickerFn = null;
    }
  }

  /** Switch to a different set of frames (e.g. normal -> depleted). */
  setFrames(frames: string[]): void {
    this.framePaths = frames;
    this.textures = new Array(frames.length).fill(null);
    this.frameIndex = 0;
    this.elapsed = 0;

    for (let i = 0; i < frames.length; i++) {
      void loadTexture(frames[i]).then((tex) => {
        if (this.destroyed) return;
        this.textures[i] = tex;
        if (i === this.frameIndex) {
          const { width: w, height: h } = this.sprite;
          this.sprite.texture = tex;
          this.sprite.width = w;
          this.sprite.height = h;
        }
      });
    }
  }

  setSize(width: number, height: number): void {
    this.sprite.width = width;
    this.sprite.height = height;
  }

  /** Set anchor on the internal sprite. */
  setAnchor(x: number, y: number): void {
    this.sprite.anchor.set(x, y);
  }

  destroy(): void {
    this.destroyed = true;
    this.container.destroy({ children: true });
  }
}

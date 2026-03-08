import { Assets, Sprite, Texture } from 'pixi.js';

const texturePromises = new Map<string, Promise<Texture>>();

async function loadPixelTexture(path: string): Promise<Texture> {
  const cached = texturePromises.get(path);
  if (cached) {
    return cached;
  }

  const promise = Assets.load<Texture>({
    src: path,
    data: { scaleMode: 'nearest' },
  });
  texturePromises.set(path, promise);
  return promise;
}

export function createPixelSprite(path: string, width: number, height: number): Sprite {
  const sprite = new Sprite(Texture.EMPTY);
  sprite.width = width;
  sprite.height = height;
  sprite.roundPixels = true;
  void applyPixelTexture(sprite, path);
  return sprite;
}

export async function applyPixelTexture(sprite: Sprite, path: string): Promise<void> {
  const texture = await loadPixelTexture(path);
  const { width, height } = sprite;
  sprite.texture = texture;
  sprite.width = width;
  sprite.height = height;
}

import { fileURLToPath } from "node:url";
import sharp from "sharp";

const logo = new URL("../dist/assets/marca-horizontal.png", import.meta.url);

export async function criarCapaComMarca(bytes) {
  const { data: foto, info } = await sharp(bytes, { limitInputPixels: 40_000_000 })
    .autoOrient()
    .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
    .toColourspace("srgb")
    .raw()
    .toBuffer({ resolveWithObject: true });

  const largura = Math.max(1, Math.min(370, Math.round(info.width * 0.25), info.height));
  const { data: pixels, info: marca } = await sharp(fileURLToPath(logo))
    .resize({ width: largura })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let i = 0; i < pixels.length; i += 4) {
    const luminancia = 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
    const recorte = Math.max(0, Math.min(1, 6.67 * luminancia / 255 - 0.93));
    pixels[i + 3] = Math.round(pixels[i + 3] * recorte * 0.75);
  }

  const margem = Math.round(Math.min(info.width, info.height) * 0.035);
  return sharp(foto, { raw: info })
    .composite([{
      input: pixels,
      raw: marca,
      left: Math.max(0, info.width - marca.width - margem),
      top: Math.max(0, info.height - marca.height - margem),
    }])
    .png()
    .toBuffer();
}

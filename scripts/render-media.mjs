import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const clear = { r: 0, g: 0, b: 0, alpha: 0 };
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const media = path.join(root, "media");
const source = path.join(media, "source", "env-roll-call-palette.png");
const base = sharp(source).ensureAlpha();

await base.clone()
  .trim({ background: clear, threshold: 4 })
  .resize(496, 496, { fit: "contain", background: clear })
  .extend({ top: 8, bottom: 8, left: 8, right: 8, background: clear })
  .png().toFile(path.join(media, "icon-512.png"));
await base.clone()
  .trim({ background: clear, threshold: 4 })
  .resize(248, 248, { fit: "contain", background: clear })
  .extend({ top: 4, bottom: 4, left: 4, right: 4, background: clear })
  .png().toFile(path.join(media, "icon.png"));
console.log("Rendered Env Roll Call icons directly from the approved raster source.");

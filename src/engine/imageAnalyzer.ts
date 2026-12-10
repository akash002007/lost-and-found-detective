import { validateImageFile } from '../schemas/itemSchemas';

export interface NamedColor {
  name: string;
  rgb: readonly [number, number, number];
}

export const NAMED_PALETTE: readonly NamedColor[] = [
  { name: 'black', rgb: [20, 20, 24] },
  { name: 'white', rgb: [242, 242, 245] },
  { name: 'gray', rgb: [128, 132, 140] },
  { name: 'silver', rgb: [192, 198, 206] },
  { name: 'red', rgb: [210, 45, 50] },
  { name: 'blue', rgb: [45, 105, 220] },
  { name: 'navy', rgb: [24, 48, 105] },
  { name: 'green', rgb: [40, 155, 85] },
  { name: 'yellow', rgb: [235, 200, 45] },
  { name: 'orange', rgb: [235, 125, 40] },
  { name: 'brown', rgb: [120, 72, 40] },
  { name: 'tan', rgb: [195, 160, 115] },
  { name: 'purple', rgb: [135, 65, 195] },
  { name: 'pink', rgb: [230, 115, 165] },
  { name: 'gold', rgb: [212, 175, 55] },
];

export interface ImageAnalysisResult {
  resizedDataUrl: string;
  blurredPreviewUrl: string;
  dominantColors: string[];
  width: number;
  height: number;
}

const TARGET_SIZE = 256;

/** Maps an RGB triple to the closest human-readable color name. */
export function mapRgbToColorName(r: number, g: number, b: number): string {
  let bestName = 'gray';
  let minDistance = Infinity;
  for (const entry of NAMED_PALETTE) {
    const dr = r - entry.rgb[0];
    const dg = g - entry.rgb[1];
    const db = b - entry.rgb[2];
    const dist = dr * dr + dg * dg + db * db;
    if (dist < minDistance) {
      minDistance = dist;
      bestName = entry.name;
    }
  }
  return bestName;
}

/** Extracts up to `maxColors` dominant named colors from RGBA pixel data. */
export function extractDominantColorsFromPixels(
  pixels: Uint8ClampedArray,
  maxColors = 3
): string[] {
  const counts = new Map<string, number>();
  const stride = 16; // sample every 4th pixel (4 channels * 4)
  for (let i = 0; i + 3 < pixels.length; i += stride) {
    if (pixels[i + 3] < 128) continue; // skip transparent pixels
    const color = mapRgbToColorName(pixels[i], pixels[i + 1], pixels[i + 2]);
    counts.set(color, (counts.get(color) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxColors)
    .map(([name]) => name);
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to decode image file.'));
    };
    img.src = objectUrl;
  });
}

function createBlurredDataUrl(sourceCanvas: HTMLCanvasElement): string {
  const blurCanvas = document.createElement('canvas');
  blurCanvas.width = TARGET_SIZE;
  blurCanvas.height = TARGET_SIZE;
  const ctx = blurCanvas.getContext('2d');
  if (!ctx) return sourceCanvas.toDataURL('image/jpeg', 0.7);
  ctx.filter = 'blur(14px)';
  ctx.drawImage(sourceCanvas, -10, -10, TARGET_SIZE + 20, TARGET_SIZE + 20);
  return blurCanvas.toDataURL('image/jpeg', 0.75);
}

/**
 * Resizes an uploaded photo to 256x256 on an HTML5 canvas, extracts dominant
 * color names, and generates a blurred public preview to protect PII.
 */
export async function analyzeImageFile(file: File): Promise<ImageAnalysisResult> {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error ?? 'Invalid image file.');
  }
  const img = await loadImageFromFile(file);
  const canvas = document.createElement('canvas');
  canvas.width = TARGET_SIZE;
  canvas.height = TARGET_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable.');

  ctx.drawImage(img, 0, 0, TARGET_SIZE, TARGET_SIZE);
  const imageData = ctx.getImageData(0, 0, TARGET_SIZE, TARGET_SIZE);
  const dominantColors = extractDominantColorsFromPixels(imageData.data, 3);

  return {
    resizedDataUrl: canvas.toDataURL('image/jpeg', 0.85),
    blurredPreviewUrl: createBlurredDataUrl(canvas),
    dominantColors,
    width: TARGET_SIZE,
    height: TARGET_SIZE,
  };
}

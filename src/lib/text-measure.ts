/**
 * Text measurement utility for auto-sizing text nodes.
 * Uses an offscreen DOM element to measure text dimensions.
 */

// Measurement cache by font/style combination
const measurementCache = new Map<string, { width: number; height: number }>();

// Offscreen measurement element (created on first use)
let measureElement: HTMLDivElement | null = null;

function getMeasureElement(): HTMLDivElement {
  if (!measureElement) {
    measureElement = document.createElement('div');
    measureElement.style.position = 'absolute';
    measureElement.style.visibility = 'hidden';
    measureElement.style.whiteSpace = 'pre';
    measureElement.style.padding = '0';
    measureElement.style.margin = '0';
    document.body.appendChild(measureElement);
  }
  return measureElement;
}

/**
 * Generate cache key for font/style combination
 */
function getCacheKey(fontSize: number, fontFamily: string, fontWeight: string, lineHeight: number): string {
  return `${fontSize}-${fontFamily}-${fontWeight}-${lineHeight}`;
}

/**
 * Measure text dimensions for given text and style
 * @param text - Text to measure (supports \n for line breaks)
 * @param fontSize - Font size in pixels
 * @param fontFamily - Font family name
 * @param fontWeight - CSS font weight (e.g., 'normal', 'bold')
 * @param lineHeight - Line height multiplier (e.g., 1.2, 1.5)
 * @param maxWidth - Optional max width for wrapping (returns wrapped height)
 * @returns Object with width and height
 */
export function measureText(
  text: string,
  fontSize: number = 16,
  fontFamily: string = 'Inter, sans-serif',
  fontWeight: string = 'normal',
  lineHeight: number = 1.2,
  maxWidth?: number
): { width: number; height: number } {
  // Check cache first
  const cacheKey = getCacheKey(fontSize, fontFamily, fontWeight, lineHeight);
  if (!maxWidth && measurementCache.has(cacheKey + text)) {
    return measurementCache.get(cacheKey + text)!;
  }

  const el = getMeasureElement();

  // Set styles
  el.style.fontSize = `${fontSize}px`;
  el.style.fontFamily = fontFamily;
  el.style.fontWeight = fontWeight;
  el.style.lineHeight = `${lineHeight}`;

  if (maxWidth) {
    // Wrap text at max width
    el.style.whiteSpace = 'pre-wrap';
    el.style.maxWidth = `${maxWidth}px`;
  } else {
    el.style.whiteSpace = 'pre';
    el.style.maxWidth = '';
  }

  el.textContent = text;

  const width = el.clientWidth;
  const height = el.clientHeight;

  // Cache result
  if (!maxWidth) {
    measurementCache.set(cacheKey + text, { width, height });
  }

  return { width, height };
}

/**
 * Measure a single text run's dimensions (without line breaks)
 */
export function measureTextRun(
  run: { text: string; fontSize?: number; fontFamily?: string; bold?: boolean },
  defaultFontSize: number = 16,
  defaultFontFamily: string = 'Inter, sans-serif',
  lineHeight: number = 1.2
): { width: number; height: number } {
  const fontSize = run.fontSize ?? defaultFontSize;
  const fontFamily = run.fontFamily ?? defaultFontFamily;
  const fontWeight = run.bold ? 'bold' : 'normal';

  return measureText(run.text, fontSize, fontFamily, fontWeight, lineHeight);
}

/**
 * Calculate total dimensions for multiple text runs (concatenated)
 * Used for auto-width text nodes with rich formatting
 */
export function measureTextRuns(
  runs: Array<{ text: string; fontSize?: number; fontFamily?: string; bold?: boolean }>,
  defaultStyle: { fontSize: number; fontFamily: string; bold: boolean; italic: boolean },
  lineHeight: number = 1.2
): { width: number; height: number } {
  if (runs.length === 0) {
    return measureText('', defaultStyle.fontSize, defaultStyle.fontFamily, defaultStyle.bold ? 'bold' : 'normal', lineHeight);
  }

  // For now, concatenate all text and measure as single block
  // v1 doesn't support mixed formatting within a node
  const concatenated = runs.map(r => r.text).join('');
  const fontWeight = defaultStyle.bold ? 'bold' : 'normal';

  return measureText(
    concatenated,
    defaultStyle.fontSize,
    defaultStyle.fontFamily,
    fontWeight,
    lineHeight
  );
}

/**
 * Clear the measurement cache (call when fonts are loaded dynamically)
 */
export function clearMeasurementCache(): void {
  measurementCache.clear();
}

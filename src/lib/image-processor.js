/**
 * Image Processing Utilities
 * Convert various image sources to ImageBitmap for multimodal API
 */

/**
 * Convert various image sources to ImageBitmap
 * Required format for Chrome multimodal API
 */
export async function imageToImageBitmap(source) {
  // Already an ImageBitmap
  if (source instanceof ImageBitmap) {
    return source;
  }

  // HTMLImageElement
  if (source instanceof HTMLImageElement) {
    return await createImageBitmap(source);
  }

  // HTMLCanvasElement
  if (source instanceof HTMLCanvasElement) {
    return await createImageBitmap(source);
  }

  // Blob
  if (source instanceof Blob) {
    return await createImageBitmap(source);
  }

  // Data URL or blob URL (string)
  if (typeof source === 'string') {
    const response = await fetch(source);
    const blob = await response.blob();
    return await createImageBitmap(blob);
  }

  throw new Error('Unsupported image source type');
}

/**
 * Extract images from page content
 * Returns array of image objects with metadata
 */
export function extractPageImages() {
  const images = [];

  // Regular img elements
  document.querySelectorAll('img').forEach(img => {
    if (img.width > 100 && img.height > 100) {
      images.push({
        element: img,
        src: img.src,
        alt: img.alt || '',
        type: 'img',
        width: img.width,
        height: img.height
      });
    }
  });

  // Canvas elements
  document.querySelectorAll('canvas').forEach(canvas => {
    if (canvas.width > 100 && canvas.height > 100) {
      images.push({
        element: canvas,
        type: 'canvas',
        width: canvas.width,
        height: canvas.height
      });
    }
  });

  // SVG elements
  document.querySelectorAll('svg').forEach(svg => {
    const bbox = svg.getBBox ? svg.getBBox() : { width: 0, height: 0 };
    if (bbox.width > 100 && bbox.height > 100) {
      images.push({
        element: svg,
        type: 'svg',
        width: bbox.width,
        height: bbox.height
      });
    }
  });

  return images;
}

/**
 * Convert SVG to canvas (for ImageBitmap conversion)
 */
export async function svgToImageBitmap(svgElement) {
  const svgData = new XMLSerializer().serializeToString(svgElement);
  const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    img.src = url;
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
    });

    return await createImageBitmap(img);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Get image dimensions without loading entire image
 */
export async function getImageDimensions(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.width, height: img.height });
    };
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Check if image is likely a diagram/infographic
 * Based on size, aspect ratio, and context
 */
export function isDiagramLikely(imageData) {
  const { width, height, alt, src } = imageData;

  // Size heuristics
  const area = width * height;
  const aspectRatio = width / height;

  // Diagrams are typically:
  // - Medium to large size (>200px width/height)
  // - Various aspect ratios
  // - Not tiny icons or huge photos
  const sizeOk = width > 200 && height > 200 && area < 4000000;

  // Check alt text for diagram keywords
  const altLower = (alt || '').toLowerCase();
  const diagramKeywords = ['diagram', 'chart', 'graph', 'flowchart', 'infographic', 'visualization', 'architecture'];
  const hasKeyword = diagramKeywords.some(kw => altLower.includes(kw));

  // Check src for diagram indicators
  const srcLower = (src || '').toLowerCase();
  const srcKeywords = ['diagram', 'chart', 'flow', 'graph', 'viz'];
  const srcIndicator = srcKeywords.some(kw => srcLower.includes(kw));

  return sizeOk && (hasKeyword || srcIndicator);
}

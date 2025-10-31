/**
 * Create Professional ReadFlow Icon
 * Design: Book/document with sparkle effect representing AI enhancement
 */

const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

function createReadFlowIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Enable anti-aliasing
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Background - Gradient circle
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, '#667eea'); // Purple
  gradient.addColorStop(1, '#764ba2'); // Deep purple

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();

  // Main design: Open book with AI sparkle
  const centerX = size / 2;
  const centerY = size / 2;
  const scale = size / 128; // Scale based on size

  // Book pages (white)
  ctx.fillStyle = 'white';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
  ctx.shadowBlur = 4 * scale;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 2 * scale;

  // Left page
  ctx.beginPath();
  ctx.moveTo(centerX - 8 * scale, centerY - 15 * scale);
  ctx.lineTo(centerX - 28 * scale, centerY - 12 * scale);
  ctx.lineTo(centerX - 28 * scale, centerY + 18 * scale);
  ctx.lineTo(centerX - 8 * scale, centerY + 15 * scale);
  ctx.closePath();
  ctx.fill();

  // Right page
  ctx.beginPath();
  ctx.moveTo(centerX + 8 * scale, centerY - 15 * scale);
  ctx.lineTo(centerX + 28 * scale, centerY - 12 * scale);
  ctx.lineTo(centerX + 28 * scale, centerY + 18 * scale);
  ctx.lineTo(centerX + 8 * scale, centerY + 15 * scale);
  ctx.closePath();
  ctx.fill();

  // Book spine (shadow)
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(102, 126, 234, 0.3)';
  ctx.fillRect(centerX - 3 * scale, centerY - 15 * scale, 6 * scale, 30 * scale);

  // Text lines on left page (simple representation)
  ctx.fillStyle = 'rgba(102, 126, 234, 0.4)';
  ctx.shadowBlur = 0;
  for (let i = 0; i < 4; i++) {
    const y = centerY - 8 * scale + i * 6 * scale;
    ctx.fillRect(centerX - 24 * scale, y, 12 * scale, 1.5 * scale);
  }

  // Text lines on right page
  for (let i = 0; i < 4; i++) {
    const y = centerY - 8 * scale + i * 6 * scale;
    ctx.fillRect(centerX + 12 * scale, y, 12 * scale, 1.5 * scale);
  }

  // AI Sparkle effect (top right)
  const sparkleX = centerX + 20 * scale;
  const sparkleY = centerY - 20 * scale;
  const sparkleSize = 8 * scale;

  // Outer glow
  ctx.shadowColor = 'rgba(255, 215, 0, 0.6)';
  ctx.shadowBlur = 8 * scale;

  // Main sparkle (4-pointed star)
  ctx.fillStyle = '#FFD700'; // Gold
  ctx.beginPath();

  // Horizontal ray
  ctx.moveTo(sparkleX - sparkleSize, sparkleY);
  ctx.lineTo(sparkleX - sparkleSize / 3, sparkleY);
  ctx.lineTo(sparkleX, sparkleY - sparkleSize / 3);
  ctx.lineTo(sparkleX + sparkleSize / 3, sparkleY);
  ctx.lineTo(sparkleX + sparkleSize, sparkleY);
  ctx.lineTo(sparkleX + sparkleSize / 3, sparkleY);
  ctx.lineTo(sparkleX, sparkleY + sparkleSize / 3);
  ctx.lineTo(sparkleX - sparkleSize / 3, sparkleY);
  ctx.closePath();
  ctx.fill();

  // Vertical ray
  ctx.beginPath();
  ctx.moveTo(sparkleX, sparkleY - sparkleSize);
  ctx.lineTo(sparkleX, sparkleY - sparkleSize / 3);
  ctx.lineTo(sparkleX + sparkleSize / 3, sparkleY);
  ctx.lineTo(sparkleX, sparkleY + sparkleSize / 3);
  ctx.lineTo(sparkleX, sparkleY + sparkleSize);
  ctx.lineTo(sparkleX, sparkleY + sparkleSize / 3);
  ctx.lineTo(sparkleX - sparkleSize / 3, sparkleY);
  ctx.lineTo(sparkleX, sparkleY - sparkleSize / 3);
  ctx.closePath();
  ctx.fill();

  // Center dot
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(sparkleX, sparkleY, sparkleSize / 3, 0, Math.PI * 2);
  ctx.fill();

  // Small sparkles around main sparkle
  const smallSparkles = [
    { x: sparkleX - 12 * scale, y: sparkleY - 8 * scale, size: 3 * scale },
    { x: sparkleX + 8 * scale, y: sparkleY - 12 * scale, size: 2.5 * scale },
    { x: sparkleX + 10 * scale, y: sparkleY + 8 * scale, size: 2 * scale }
  ];

  smallSparkles.forEach(sparkle => {
    ctx.fillStyle = '#FFD700';
    ctx.shadowColor = 'rgba(255, 215, 0, 0.4)';
    ctx.shadowBlur = 3 * scale;
    ctx.beginPath();
    ctx.arc(sparkle.x, sparkle.y, sparkle.size / 2, 0, Math.PI * 2);
    ctx.fill();
  });

  return canvas;
}

async function generateIcons() {
  console.log('🎨 Creating professional ReadFlow icons...\n');

  const sizes = [16, 48, 128];
  const iconsDir = path.join(__dirname, '..', 'icons');

  for (const size of sizes) {
    console.log(`📐 Generating ${size}x${size} icon...`);

    const canvas = createReadFlowIcon(size);
    const buffer = canvas.toBuffer('image/png', { compressionLevel: 9 });

    const outputPath = path.join(iconsDir, `icon${size}.png`);
    fs.writeFileSync(outputPath, buffer);

    const sizeKB = (buffer.length / 1024).toFixed(1);
    console.log(`   ✅ Created: icon${size}.png (${sizeKB} KB)`);
  }

  console.log('\n═══════════════════════════════════════════════════════');
  console.log('  PROFESSIONAL READFLOW ICONS CREATED');
  console.log('═══════════════════════════════════════════════════════');
  console.log('  Design: Open book with AI sparkle');
  console.log('  Colors: Purple gradient background + gold sparkle');
  console.log('  Sizes: 16px, 48px, 128px');
  console.log('═══════════════════════════════════════════════════════\n');
  console.log('🎉 Icons ready for extension!');
}

generateIcons().catch(error => {
  console.error('❌ Error creating icons:', error);
  process.exit(1);
});

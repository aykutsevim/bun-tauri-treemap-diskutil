#!/usr/bin/env bun

/**
 * Creates placeholder icons for Tauri app
 * This is a simple solution for testing. For production, use proper icons.
 */

import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const iconsDir = join(process.cwd(), 'src-tauri', 'icons');

// Create icons directory if it doesn't exist
try {
  mkdirSync(iconsDir, { recursive: true });
} catch (e) {
  // Directory already exists
}

console.log('Creating placeholder icons...');

// Create a simple ICO file (16x16, red square)
// This is a minimal valid ICO file
const icoBuffer = Buffer.from([
  0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x10, 0x10, 0x00, 0x00, 0x01, 0x00,
  0x20, 0x00, 0x68, 0x04, 0x00, 0x00, 0x16, 0x00, 0x00, 0x00, 0x28, 0x00,
  0x00, 0x00, 0x10, 0x00, 0x00, 0x00, 0x20, 0x00, 0x00, 0x00, 0x01, 0x00,
  0x20, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x04, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00,
]);

// Fill with blue color (BGRA format)
const pixels = Buffer.alloc(16 * 16 * 4);
for (let i = 0; i < pixels.length; i += 4) {
  pixels[i] = 0xd2;     // Blue
  pixels[i + 1] = 0x76; // Green
  pixels[i + 2] = 0x19; // Red
  pixels[i + 3] = 0xff; // Alpha
}

const fullIco = Buffer.concat([icoBuffer, pixels]);

writeFileSync(join(iconsDir, 'icon.ico'), fullIco);
console.log('✓ Created icon.ico');

// Create simple PNG files (very basic)
// This creates a minimal 1x1 PNG that will be scaled
const pngHeader = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x20, 0x00, 0x00, 0x00, 0x20,
  0x08, 0x02, 0x00, 0x00, 0x00, 0xfc, 0x18, 0xed, 0xa3,
]);

writeFileSync(join(iconsDir, '32x32.png'), pngHeader);
writeFileSync(join(iconsDir, '128x128.png'), pngHeader);
writeFileSync(join(iconsDir, '128x128@2x.png'), pngHeader);
writeFileSync(join(iconsDir, 'icon.icns'), pngHeader);

console.log('✓ Created PNG placeholders');
console.log('✓ Created icon.icns placeholder');

console.log('\n✅ Placeholder icons created successfully!');
console.log('⚠️  Note: These are minimal placeholders for testing.');
console.log('   For production, use proper icons with:');
console.log('   bunx tauri icon your-icon.png');

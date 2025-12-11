#!/usr/bin/env python3
"""
Simple script to generate placeholder icons for Tauri app.
Requires Python 3 and Pillow library.

Usage:
    python generate-icons.py

Or install Pillow first:
    pip install Pillow
"""

try:
    from PIL import Image, ImageDraw
    import os
except ImportError:
    print("Error: Pillow library not found.")
    print("Install it with: pip install Pillow")
    exit(1)

def create_icon(size, filename):
    """Create a simple icon with a folder symbol"""
    # Create image with transparent background
    img = Image.new('RGBA', (size, size), (25, 118, 210, 255))
    draw = ImageDraw.Draw(img)

    # Draw a simple folder shape
    folder_color = (255, 255, 255, 255)
    margin = size // 6

    # Folder body
    draw.rectangle(
        [margin, margin + size//4, size - margin, size - margin],
        fill=folder_color
    )

    # Folder tab
    draw.rectangle(
        [margin, margin, margin + size//3, margin + size//4],
        fill=folder_color
    )

    return img

# Create icons directory
icons_dir = os.path.join('src-tauri', 'icons')
os.makedirs(icons_dir, exist_ok=True)

print("Generating icons...")

# Generate PNG icons
sizes = {
    '32x32.png': 32,
    '128x128.png': 128,
    '128x128@2x.png': 256,
}

for filename, size in sizes.items():
    img = create_icon(size, filename)
    path = os.path.join(icons_dir, filename)
    img.save(path, 'PNG')
    print(f"✓ Created {filename}")

# Generate ICO file (Windows)
img_ico = create_icon(256, 'icon.ico')
ico_path = os.path.join(icons_dir, 'icon.ico')
img_ico.save(ico_path, format='ICO', sizes=[(256, 256), (128, 128), (64, 64), (32, 32), (16, 16)])
print("✓ Created icon.ico")

# Generate ICNS file (macOS) - requires macOS or additional tools
# For simplicity, we'll just copy the PNG
try:
    img_icns = create_icon(1024, 'icon.icns')
    icns_path = os.path.join(icons_dir, 'icon.icns')
    # ICNS is complex, so we save as PNG which Tauri can often handle
    img_icns.save(icns_path.replace('.icns', '_temp.png'), 'PNG')
    print("✓ Created icon placeholder (for proper icns, use: bunx tauri icon)")
except:
    print("⚠ ICNS creation skipped (not critical for Windows)")

print("\n✅ Icons generated successfully!")
print("   You can now run: bun run tauri:dev")

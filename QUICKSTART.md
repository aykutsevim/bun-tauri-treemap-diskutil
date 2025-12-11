# Quick Start Guide

Get your Folder Treemap Visualizer running in 5 minutes!

## Step 1: Install Prerequisites

### Install Bun (JavaScript Runtime)
```powershell
# Run in PowerShell as Administrator
irm bun.sh/install.ps1 | iex
```
After installation, **restart your terminal**.

### Install Rust (Required for Tauri)
```powershell
# Run in PowerShell
winget install Rustlang.Rustup
```
Or download from: https://www.rust-lang.org/tools/install

After installation, **restart your terminal**.

## Step 2: Install Dependencies
```bash
bun install
```

## Step 3: Generate Icons

Choose ONE of these methods:

### Option A: Use Python (Recommended if you have Python)
```bash
# Install Pillow library
pip install Pillow

# Generate icons
python generate-icons.py
```

### Option B: Use Tauri Icon Generator
```bash
# 1. Create or download a 1024x1024 PNG icon and save as app-icon.png
# 2. Generate all required icons:
bunx tauri icon app-icon.png
```

### Option C: Manual Download
Download icons from: https://icon-icons.com/download/93045/PNG/512/
Then place in `src-tauri/icons/` as:
- 32x32.png (32x32 pixels)
- 128x128.png (128x128 pixels)
- 128x128@2x.png (256x256 pixels)
- icon.ico (Windows icon)
- icon.icns (macOS icon - can skip for Windows-only)

## Step 4: Run the App!

### Development Mode (with hot reload)
```bash
bun run tauri:dev
```

### Build Production Executable
```bash
bun run tauri:build
```

The `.exe` file will be in: `src-tauri\target\release\folder-treemap.exe`

Windows installer (.msi) will be in: `src-tauri\target\release\bundle\msi\`

## Usage

1. Click **"Select Folder"** button
2. Choose any folder on your computer
3. Wait for scanning to complete
4. Explore the treemap:
   - **Click** on folders to drill down
   - **Hover** to see details
   - Use **breadcrumbs** to navigate back

## Troubleshooting

### "bun: command not found"
Restart your terminal after installing Bun.

### "cargo: command not found"
Restart your terminal after installing Rust.

### Build fails with "icon not found"
Make sure you completed Step 3 (Generate Icons).

### "WebView2 not found" error
Tauri needs WebView2 Runtime (usually pre-installed on Windows 10/11).
Download from: https://developer.microsoft.com/microsoft-edge/webview2/

### Long scan times
The app scans up to 5 levels deep by default. For very large folders:
1. Be patient during the first scan
2. Click into subfolders to see more detail
3. Edit `src-tauri/src/main.rs` line 77 to change `MAX_DEPTH`

## Next Steps

- Customize colors in `src/components/TreemapChart.jsx`
- Adjust scan depth in `src-tauri/src/main.rs`
- Add more features using Tauri's APIs

Enjoy visualizing your folders! 📊✨

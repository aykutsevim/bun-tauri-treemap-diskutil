# Setup Guide

## Quick Start

### 1. Install Bun
If you don't have Bun installed:
```bash
# Windows (PowerShell)
powershell -c "irm bun.sh/install.ps1 | iex"
```

### 2. Install Rust
Download and install from: https://www.rust-lang.org/tools/install

Or use rustup:
```bash
# Windows
winget install Rustlang.Rustup
```

### 3. Install Dependencies
```bash
bun install
```

### 4. Generate Icons

You need icons for the application. You can either:

**Option A: Use Tauri Icon Generator (Recommended)**
```bash
# Install the icon generator
bun add -D @tauri-apps/cli

# Create a source icon (1024x1024 PNG) named app-icon.png in the root
# Then generate all required icons:
bunx tauri icon app-icon.png
```

**Option B: Create manually**
Place the following files in `src-tauri/icons/`:
- `32x32.png` - 32x32 pixels
- `128x128.png` - 128x128 pixels
- `128x128@2x.png` - 256x256 pixels
- `icon.ico` - Windows icon (can be created from PNG using online tools)
- `icon.icns` - macOS icon (not needed for Windows-only build)

**Option C: Use placeholder script**
Run this PowerShell command to create minimal placeholders:
```powershell
# This creates basic colored placeholder icons for testing
bun run create-icons
```

### 5. Run Development Server
```bash
bun run tauri:dev
```

### 6. Build for Production
```bash
bun run tauri:build
```

The built `.exe` and installer will be in `src-tauri/target/release/`.

## Troubleshooting

### Build fails with "icon not found"
Make sure you've generated icons in `src-tauri/icons/` (see step 4).

### "Rust not found" error
Restart your terminal after installing Rust to refresh environment variables.

### Bun commands not working
Make sure Bun is in your PATH. Restart your terminal after installation.

### WebView2 error on Windows
Tauri requires WebView2 Runtime. It's usually pre-installed on Windows 10/11.
If needed, download from: https://developer.microsoft.com/en-us/microsoft-edge/webview2/

## Development Tips

- Hot reload is enabled - changes to React code will auto-refresh
- Rust changes require restarting the dev server
- Check `src-tauri/target/` for build artifacts
- Logs appear in the terminal where you ran `tauri:dev`

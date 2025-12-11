# Install Rust for Tauri

## Option 1: Using Winget (Recommended for Windows 11)

Open PowerShell and run:
```powershell
winget install Rustlang.Rustup
```

After installation:
1. **Close ALL terminal windows** (including VS Code terminal)
2. Open a NEW PowerShell window
3. Verify installation: `cargo --version`

## Option 2: Using Rustup Installer (Windows 10/11)

1. Download and run: https://win.rustup.rs/x86_64
2. Follow the installer prompts (default options are fine)
3. When complete, **restart your terminal**
4. Verify: `cargo --version`

## Option 3: Manual Download

1. Visit: https://www.rust-lang.org/tools/install
2. Download the installer for Windows
3. Run the installer
4. **Restart your terminal**
5. Verify: `cargo --version`

## After Installing Rust

1. Close this terminal window
2. Open a new PowerShell window
3. Navigate back to project: `cd D:\work-ai\bun-tauri`
4. Run: `bun run tauri:dev`

## Verify Installation

Run these commands to check:
```powershell
cargo --version
rustc --version
```

You should see output like:
```
cargo 1.xx.x
rustc 1.xx.x
```

## Troubleshooting

### Still getting "program not found"?

**Check if Rust is in PATH:**
```powershell
$env:PATH -split ';' | Select-String cargo
```

**Manually add to PATH (if needed):**
```powershell
# Add to current session
$env:PATH += ";$env:USERPROFILE\.cargo\bin"

# Verify
cargo --version
```

**Permanent PATH fix:**
1. Open "Environment Variables" in Windows Settings
2. Edit "Path" variable for your user
3. Add: `C:\Users\YourUsername\.cargo\bin`
4. Click OK and restart terminal

### Visual Studio C++ Build Tools Required?

Rust on Windows needs Microsoft C++ build tools. If you get an error about missing build tools:

**Option A: Install Visual Studio Build Tools**
1. Download: https://visualstudio.microsoft.com/visual-cpp-build-tools/
2. Install with "Desktop development with C++" workload

**Option B: Install Visual Studio Community**
Download from: https://visualstudio.microsoft.com/

## Quick Test After Installation

```powershell
# Test Rust
cargo --version

# Test Tauri
cd D:\work-ai\bun-tauri
bun run tauri:dev
```

## Common Issues

### "link.exe not found"
You need Microsoft C++ Build Tools (see above).

### "permission denied"
Run PowerShell as Administrator.

### "rustup: command not found"
Restart your terminal after installation.

---

Once Rust is installed and `cargo --version` works, you're ready to run the app!

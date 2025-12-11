# Folder Treemap Visualizer

A desktop application built with Tauri, Bun, and React that visualizes folder sizes using an interactive treemap.

## Features

- 📁 Select any folder on your computer
- 📊 Interactive treemap visualization of file sizes
- 🎨 Material Design UI
- 🔍 Navigate through folders by clicking on the treemap
- 📏 Automatic size formatting (Bytes, KB, MB, GB, TB)
- ⚡ Fast scanning with Rust backend

## Prerequisites

- [Bun](https://bun.sh/) - JavaScript runtime and package manager
- [Rust](https://www.rust-lang.org/) - Required for Tauri
- [Tauri Prerequisites](https://tauri.app/v1/guides/getting-started/prerequisites) - Platform-specific dependencies

## Installation

1. Install dependencies:
```bash
bun install
```

2. Create icon files (required for building):
You need to create icons in `src-tauri/icons/`:
- 32x32.png
- 128x128.png
- 128x128@2x.png
- icon.icns (macOS)
- icon.ico (Windows)

You can use [Tauri Icon Generator](https://tauri.app/v1/guides/features/icons) or provide your own.

## Development

Run the app in development mode:
```bash
bun run tauri:dev
```

This will start the Vite dev server and launch the Tauri app.

## Building

Build the app for production:
```bash
bun run tauri:build
```

The built executable will be in `src-tauri/target/release/`.

For Windows, you'll find:
- `folder-treemap.exe` - The executable
- `bundle/msi/` - Windows installer

## Usage

1. Launch the application
2. Click the "Select Folder" button in the top right
3. Choose a folder to analyze
4. View the treemap visualization:
   - Larger boxes = larger files/folders
   - Click on a folder to drill down
   - Use breadcrumbs to navigate back up
   - Hover over items to see details

## Architecture

- **Frontend**: React with Material-UI for the interface
- **Visualization**: Recharts for the treemap
- **Backend**: Rust (via Tauri) for file system scanning
- **Build Tool**: Vite
- **Package Manager**: Bun

## How It Works

1. User selects a folder using Tauri's native file dialog
2. Rust backend recursively scans the folder structure
3. File sizes are aggregated up the directory tree
4. Data is sent to the React frontend as JSON
5. Recharts renders an interactive treemap visualization

## Performance

- Maximum recursion depth: 5 levels (configurable in `main.rs`)
- Maximum children per folder: 100 (excess grouped as "Other")
- Symbolic links are skipped to avoid infinite loops
- Efficient Rust-based scanning for large directories

## License

MIT

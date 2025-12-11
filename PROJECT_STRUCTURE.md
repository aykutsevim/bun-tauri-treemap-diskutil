# Project Structure

## Overview

This is a desktop application that visualizes folder sizes using an interactive treemap. Built with modern technologies for performance and user experience.

## Tech Stack

- **Frontend Framework**: React 18
- **UI Library**: Material-UI (MUI) v5
- **Visualization**: Recharts (Treemap)
- **Desktop Framework**: Tauri 1.5
- **Backend Language**: Rust
- **Build Tool**: Vite
- **Package Manager**: Bun
- **Language**: JavaScript (JSX)

## Directory Structure

```
bun-tauri/
├── src/                          # React frontend source
│   ├── components/
│   │   └── TreemapChart.jsx     # Treemap visualization component
│   ├── App.jsx                  # Main application component
│   ├── main.jsx                 # React entry point
│   └── index.css                # Global styles
│
├── src-tauri/                    # Tauri backend (Rust)
│   ├── src/
│   │   └── main.rs              # Rust backend with file scanning
│   ├── icons/                   # Application icons
│   ├── Cargo.toml               # Rust dependencies
│   ├── tauri.conf.json          # Tauri configuration
│   └── build.rs                 # Tauri build script
│
├── dist/                         # Built frontend (generated)
├── index.html                   # HTML entry point
├── vite.config.js               # Vite configuration
├── package.json                 # Node dependencies and scripts
│
└── Documentation
    ├── README.md                # Project overview
    ├── QUICKSTART.md            # Quick setup guide
    ├── SETUP.md                 # Detailed setup instructions
    └── PROJECT_STRUCTURE.md     # This file
```

## Component Architecture

### Frontend (React)

#### App.jsx (src/App.jsx:1)
Main application component that:
- Manages application state (folder data, loading, errors)
- Handles folder selection via Tauri dialog
- Calls Rust backend to scan folders
- Renders Material-UI layout with AppBar and Container
- Displays loading states and error messages

Key functions:
- `handleSelectFolder()` (src/App.jsx:33) - Opens folder picker and triggers scan

#### TreemapChart.jsx (src/components/TreemapChart.jsx:1)
Treemap visualization component that:
- Renders interactive treemap using Recharts
- Supports drill-down navigation (click to explore folders)
- Shows breadcrumb navigation
- Displays tooltips with file/folder info
- Formats file sizes (Bytes, KB, MB, GB, TB)

Key functions:
- `formatBytes()` (src/components/TreemapChart.jsx:10) - Formats file sizes
- `CustomizedContent` (src/components/TreemapChart.jsx:18) - Custom treemap rendering
- `handleClick()` (src/components/TreemapChart.jsx:90) - Handles drill-down navigation

### Backend (Rust)

#### main.rs (src-tauri/src/main.rs:1)
Rust backend that:
- Scans directories recursively
- Calculates folder sizes
- Returns structured data to frontend
- Handles errors and permission issues
- Prevents infinite loops (skips symlinks)
- Limits recursion depth for performance

Key structures:
- `FileNode` (src-tauri/src/main.rs:8) - Represents file/folder with size and children

Key functions:
- `scan_folder()` (src-tauri/src/main.rs:95) - Tauri command exposed to frontend
- `scan_directory()` (src-tauri/src/main.rs:29) - Recursive directory scanning
- `get_file_size()` (src-tauri/src/main.rs:22) - Gets file size safely

Configuration:
- `MAX_DEPTH = 5` (src-tauri/src/main.rs:99) - Maximum recursion depth
- `MAX_CHILDREN = 100` (src-tauri/src/main.rs:78) - Max items per folder

## Data Flow

```
User clicks "Select Folder"
    ↓
Tauri Dialog API opens native folder picker
    ↓
User selects folder → path sent to Rust backend
    ↓
Rust scans directory recursively (up to 5 levels)
    ↓
Returns JSON with folder structure and sizes
    ↓
React receives data and updates state
    ↓
TreemapChart renders visualization
    ↓
User can click boxes to drill down
```

## Key Features

### 1. Recursive File Scanning
- Scans up to 5 levels deep (configurable)
- Calculates cumulative folder sizes
- Skips symbolic links to prevent infinite loops
- Handles permission errors gracefully

### 2. Interactive Treemap
- Visual representation where size = area
- Color-coded by depth and position
- Click to drill down into folders
- Breadcrumb navigation to go back
- Tooltips show exact sizes

### 3. Performance Optimizations
- Limits recursion depth (MAX_DEPTH = 5)
- Limits children per folder (MAX_CHILDREN = 100)
- Groups excess items as "Other"
- Sorts by size (largest first)
- Efficient Rust-based scanning

### 4. Material Design UI
- Clean, modern interface
- Responsive layout
- Loading states with spinner
- Error handling with alerts
- Professional color scheme

## Configuration

### Adjust Scan Depth
Edit `src-tauri/src/main.rs` line 99:
```rust
const MAX_DEPTH: usize = 5;  // Change to scan deeper
```

### Change Max Items Per Folder
Edit `src-tauri/src/main.rs` line 78:
```rust
const MAX_CHILDREN: usize = 100;  // Show more items
```

### Customize Colors
Edit `src/components/TreemapChart.jsx` lines 4-8:
```javascript
const COLORS = [
  '#8dd3c7', '#ffffb3', // Add or modify colors
  // ...
];
```

### Adjust Window Size
Edit `src-tauri/tauri.conf.json` lines 30-35:
```json
"width": 1200,
"height": 800,
"minWidth": 800,
"minHeight": 600
```

## Build Process

### Development
1. Vite dev server starts (port 1420)
2. Tauri watches for changes
3. Hot reload for React changes
4. Rust recompilation for backend changes

### Production
1. Vite builds frontend → `dist/`
2. Tauri compiles Rust backend
3. Bundles app with WebView
4. Creates platform-specific installer

## Extending the App

### Add New Tauri Commands
1. Add function in `src-tauri/src/main.rs`
2. Mark with `#[tauri::command]`
3. Register in `invoke_handler!` macro
4. Call from frontend with `invoke('command_name', { args })`

### Add More Visualizations
1. Install new chart library: `bun add <library>`
2. Create component in `src/components/`
3. Import and use in `App.jsx`

### Improve Performance
1. Increase/decrease MAX_DEPTH
2. Adjust MAX_CHILDREN
3. Add caching for repeated scans
4. Use lazy loading for large datasets

## Common Issues & Solutions

### Slow Scanning
- Reduce MAX_DEPTH in main.rs
- Skip certain directories (add filter in Rust)
- Use SSD instead of network drives

### Too Many Items
- Reduce MAX_CHILDREN
- Add filtering options in UI
- Implement search functionality

### Memory Usage
- Limit MAX_DEPTH
- Clear previous scans before new ones
- Use pagination for very large folders

## Future Enhancements

Potential features to add:
- [ ] Export treemap as image
- [ ] Save/load scan results
- [ ] Compare two folders
- [ ] Filter by file type
- [ ] Search within results
- [ ] Dark mode toggle
- [ ] Multiple visualization types
- [ ] Folder size history tracking

---

Built with ❤️ using Tauri, Rust, React, and Bun

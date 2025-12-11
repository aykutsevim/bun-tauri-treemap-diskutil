// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use dashmap::DashMap;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::Window;
use walkdir::WalkDir;

#[derive(Debug, Serialize, Deserialize, Clone)]
struct FileNode {
    name: String,
    path: String,
    size: u64,
    is_directory: bool,
    has_children: bool,
    is_expanded: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    children: Option<Vec<FileNode>>,
}

#[derive(Debug, Serialize, Clone)]
struct ScanProgress {
    files_scanned: u64,
    directories_scanned: u64,
    total_bytes: u64,
    current_path: String,
}

#[derive(Debug, Clone)]
struct CacheEntry {
    node: FileNode,
    timestamp: u64,
}

type Cache = Arc<DashMap<String, CacheEntry>>;

struct AppState {
    cache: Cache,
}

fn get_file_size(path: &Path) -> u64 {
    if path.is_file() {
        fs::metadata(path).map(|m| m.len()).unwrap_or(0)
    } else {
        0
    }
}

fn get_timestamp() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs()
}

// Full recursive scan with progress updates
fn scan_directory_recursive(
    path: &Path,
    window: Option<&Window>,
    counters: &mut (u64, u64, u64), // (files, dirs, bytes)
    max_depth: usize,
    current_depth: usize,
) -> Result<FileNode, String> {
    let name = path
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("Unknown")
        .to_string();

    let path_str = path.to_string_lossy().to_string();

    if path.is_file() {
        let size = get_file_size(path);
        counters.0 += 1; // increment file count
        counters.2 += size; // increment bytes

        // Emit progress every 100 files
        if counters.0 % 100 == 0 {
            if let Some(win) = window {
                let _ = win.emit(
                    "scan-progress",
                    ScanProgress {
                        files_scanned: counters.0,
                        directories_scanned: counters.1,
                        total_bytes: counters.2,
                        current_path: path_str.clone(),
                    },
                );
            }
        }

        return Ok(FileNode {
            name,
            path: path_str,
            size,
            is_directory: false,
            has_children: false,
            is_expanded: true,
            children: None,
        });
    }

    if !path.is_dir() {
        return Err("Path is not a directory or file".to_string());
    }

    counters.1 += 1; // increment directory count

    // Emit progress for directories too
    if counters.1 % 50 == 0 {
        if let Some(win) = window {
            let _ = win.emit(
                "scan-progress",
                ScanProgress {
                    files_scanned: counters.0,
                    directories_scanned: counters.1,
                    total_bytes: counters.2,
                    current_path: path_str.clone(),
                },
            );
        }
    }

    let mut children = Vec::new();
    let mut total_size = 0u64;

    // Read directory entries
    match fs::read_dir(path) {
        Ok(entries) => {
            for entry in entries {
                if let Ok(entry) = entry {
                    let entry_path = entry.path();

                    // Skip symbolic links to avoid infinite loops
                    if let Ok(metadata) = fs::symlink_metadata(&entry_path) {
                        if metadata.file_type().is_symlink() {
                            continue;
                        }
                    }

                    // If we've reached max depth, just list immediate children without recursing
                    if current_depth >= max_depth {
                        let is_dir = entry_path.is_dir();
                        let child_name = entry_path
                            .file_name()
                            .and_then(|n| n.to_str())
                            .unwrap_or("Unknown")
                            .to_string();
                        let child_path_str = entry_path.to_string_lossy().to_string();

                        if is_dir {
                            // For directories at max depth, calculate total size without building tree
                            let dir_size = WalkDir::new(&entry_path)
                                .into_iter()
                                .filter_map(|e| e.ok())
                                .filter(|e| e.file_type().is_file())
                                .filter_map(|e| fs::metadata(e.path()).ok())
                                .map(|m| m.len())
                                .sum();
                            total_size += dir_size;

                            children.push(FileNode {
                                name: child_name,
                                path: child_path_str,
                                size: dir_size,
                                is_directory: true,
                                has_children: true,
                                is_expanded: false,
                                children: None,
                            });
                        } else {
                            // Files at max depth
                            let file_size = get_file_size(&entry_path);
                            total_size += file_size;

                            children.push(FileNode {
                                name: child_name,
                                path: child_path_str,
                                size: file_size,
                                is_directory: false,
                                has_children: false,
                                is_expanded: true,
                                children: None,
                            });
                        }
                    } else {
                        // Below max depth: recurse normally
                        match scan_directory_recursive(&entry_path, window, counters, max_depth, current_depth + 1) {
                            Ok(node) => {
                                total_size += node.size;
                                children.push(node);
                            }
                            Err(_) => {
                                // Skip entries that can't be read (permission denied, etc.)
                                continue;
                            }
                        }
                    }
                }
            }
        }
        Err(e) => {
            return Err(format!("Failed to read directory: {}", e));
        }
    }

    // Sort children by size (largest first)
    children.sort_by(|a, b| b.size.cmp(&a.size));

    // Limit children for UI performance
    const MAX_CHILDREN: usize = 100;
    if children.len() > MAX_CHILDREN {
        let other_size: u64 = children[MAX_CHILDREN..].iter().map(|c| c.size).sum();
        let other_count = children.len() - MAX_CHILDREN;
        children.truncate(MAX_CHILDREN);
        if other_size > 0 {
            children.push(FileNode {
                name: format!("Other ({} items)", other_count),
                path: format!("{}/__other__", path_str),
                size: other_size,
                is_directory: false,
                has_children: false,
                is_expanded: true,
                children: None,
            });
        }
    }

    Ok(FileNode {
        name,
        path: path_str,
        size: total_size,
        is_directory: true,
        has_children: !children.is_empty(),
        is_expanded: true,
        children: if children.is_empty() {
            None
        } else {
            Some(children)
        },
    })
}

#[tauri::command]
async fn scan_folder(
    path: String,
    max_depth: usize,
    window: Window,
    state: tauri::State<'_, AppState>,
) -> Result<FileNode, String> {
    let path_buf = PathBuf::from(&path);

    if !path_buf.exists() {
        return Err("Path does not exist".to_string());
    }

    // Validate max_depth
    let max_depth = max_depth.clamp(1, 10);

    // Check cache first (include depth in cache key)
    let cache_key = format!("{}:{}", path, max_depth);
    if let Some(cached) = state.cache.get(&cache_key) {
        let age = get_timestamp() - cached.timestamp;
        // Cache valid for 5 minutes
        if age < 300 {
            return Ok(cached.node.clone());
        }
    }

    // Clone window for the blocking task
    let window_clone = window.clone();

    // Perform full recursive scan with progress
    let result = tokio::task::spawn_blocking(move || {
        let mut counters = (0u64, 0u64, 0u64); // (files, dirs, bytes)
        scan_directory_recursive(&path_buf, Some(&window_clone), &mut counters, max_depth, 0)
    })
    .await
    .map_err(|e| e.to_string())??;

    // Cache the result
    state.cache.insert(
        cache_key,
        CacheEntry {
            node: result.clone(),
            timestamp: get_timestamp(),
        },
    );

    let _ = window.emit("scan-complete", ());

    Ok(result)
}

#[tauri::command]
fn clear_cache(state: tauri::State<'_, AppState>) -> Result<(), String> {
    state.cache.clear();
    Ok(())
}

fn main() {
    tauri::Builder::default()
        .manage(AppState {
            cache: Arc::new(DashMap::new()),
        })
        .invoke_handler(tauri::generate_handler![
            scan_folder,
            clear_cache
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

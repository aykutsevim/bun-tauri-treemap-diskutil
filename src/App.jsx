import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Box,
  Paper,
  CircularProgress,
  Alert,
  LinearProgress,
  Chip,
  Slider,
} from '@mui/material';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import { open } from '@tauri-apps/api/dialog';
import { invoke } from '@tauri-apps/api/tauri';
import { listen } from '@tauri-apps/api/event';
import TreemapChart from './components/TreemapChart';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function App() {
  const [folderData, setFolderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedPath, setSelectedPath] = useState('');
  const [progress, setProgress] = useState(null);
  const [maxDepth, setMaxDepth] = useState(3);

  useEffect(() => {
    const setupListeners = async () => {
      // Listen for scan progress
      const progressUnlisten = await listen('scan-progress', (event) => {
        setProgress(event.payload);
      });

      const completeUnlisten = await listen('scan-complete', () => {
        setProgress(null);
      });

      return () => {
        progressUnlisten();
        completeUnlisten();
      };
    };

    setupListeners();
  }, []);

  const handleSelectFolder = async () => {
    try {
      setError(null);
      const selected = await open({
        directory: true,
        multiple: false,
        title: 'Select a folder to analyze',
      });

      if (selected) {
        setSelectedPath(selected);
        setLoading(true);
        setProgress({ files_scanned: 0, directories_scanned: 0, total_bytes: 0, current_path: selected });

        // Call Tauri backend to scan folder (full recursive scan)
        const data = await invoke('scan_folder', { path: selected, maxDepth });
        setFolderData(data);
        setLoading(false);
        setProgress(null);
      }
    } catch (err) {
      console.error('Error scanning folder:', err);
      setError(err.toString());
      setLoading(false);
      setProgress(null);
    }
  };

  const handleClearCache = async () => {
    try {
      await invoke('clear_cache');
      setFolderData(null);
      setSelectedPath('');
    } catch (err) {
      console.error('Error clearing cache:', err);
      setError(err.toString());
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <AppBar position="static" elevation={2}>
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Folder Treemap Visualizer
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mr: 3, minWidth: 200 }}>
              <Typography variant="body2" sx={{ mr: 2, minWidth: 90 }}>
                Max Depth: {maxDepth}
              </Typography>
              <Slider
                value={maxDepth}
                onChange={(e, newValue) => setMaxDepth(newValue)}
                min={1}
                max={10}
                step={1}
                marks
                disabled={loading}
                sx={{ width: 120, color: 'white' }}
              />
            </Box>
            {folderData && (
              <Button
                color="inherit"
                startIcon={<DeleteSweepIcon />}
                onClick={handleClearCache}
                disabled={loading}
                sx={{ mr: 2 }}
              >
                Clear Cache
              </Button>
            )}
            <Button
              color="inherit"
              startIcon={<FolderOpenIcon />}
              onClick={handleSelectFolder}
              disabled={loading}
            >
              Select Folder
            </Button>
          </Toolbar>
        </AppBar>

        <Container maxWidth={false} sx={{ flexGrow: 1, py: 3, height: 'calc(100vh - 64px)' }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {loading ? (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                gap: 2,
              }}
            >
              <CircularProgress size={60} />
              <Typography variant="h6" sx={{ mt: 2 }}>
                Scanning folder...
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3, maxWidth: '80%', wordBreak: 'break-all' }}>
                {selectedPath}
              </Typography>

              {progress && (
                <Paper elevation={3} sx={{ p: 3, width: '100%', maxWidth: 600 }}>
                  <Box sx={{ mb: 2 }}>
                    <LinearProgress />
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                    <Chip
                      label={`${progress.files_scanned} files`}
                      color="primary"
                      size="small"
                    />
                    <Chip
                      label={`${progress.directories_scanned} dirs`}
                      color="secondary"
                      size="small"
                    />
                    <Chip
                      label={formatBytes(progress.total_bytes)}
                      color="info"
                      size="small"
                    />
                  </Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      display: 'block',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {progress.current_path}
                  </Typography>
                </Paper>
              )}
            </Box>
          ) : folderData ? (
            <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
              <Typography variant="h6" gutterBottom>
                {selectedPath}
              </Typography>
              <TreemapChart data={folderData} />
            </Paper>
          ) : (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
              }}
            >
              <FolderOpenIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h5" color="text.secondary">
                Select a folder to visualize
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Click the "Select Folder" button to get started
              </Typography>
            </Box>
          )}
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default App;

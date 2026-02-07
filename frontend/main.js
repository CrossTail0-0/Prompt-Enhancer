// main.js (Electron main process)
const { app, BrowserWindow, globalShortcut, clipboard, Menu, Tray, nativeImage, ipcMain, Notification } = require('electron');
const path = require('path');

let mainWindow;
let tray = null;
let isAppVisible = false;

function createHiddenWindow() {
  // Create hidden window
  mainWindow = new BrowserWindow({
    width: 400,
    height: 200,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    skipTaskbar: true,
    frame: false,
    alwaysOnTop: false
  });

  mainWindow.loadFile('index.html');
  
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
    return false;
  });

  createTray();
}

function createTray() {
  try {
    // Create simple colored square as tray icon
    const img = nativeImage.createEmpty();
    const width = 64;
    const height = 64;
    
    // Create a simple gradient icon
    const buffer = Buffer.alloc(width * height * 4);
    
    // Fill with blue color (0x667eea)
    for (let i = 0; i < width * height * 4; i += 4) {
      buffer[i] = 102;     // R
      buffer[i + 1] = 126; // G
      buffer[i + 2] = 234; // B
      buffer[i + 3] = 255; // A
    }
    
    const trayIcon = nativeImage.createFromBuffer(buffer, { width, height });
    
    tray = new Tray(trayIcon);
    tray.setToolTip('Prompt Enhancer\nCtrl+Shift+P to enhance selected text');
    
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Show App',
        click: () => showAppWindow()
      },
      {
        label: 'Enhance Selection (Ctrl+Shift+P)',
        click: () => enhanceSelectedText()
      },
      {
        label: 'Enhance from Clipboard',
        click: () => enhanceFromClipboard()
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => {
          app.isQuitting = true;
          app.quit();
        }
      }
    ]);
    
    tray.setContextMenu(contextMenu);
    tray.on('double-click', () => showAppWindow());
    
    console.log('✅ Tray created successfully');
    
  } catch (error) {
    console.error('Error creating tray:', error);
  }
}

function showAppWindow() {
  if (mainWindow) {
    mainWindow.show();
    mainWindow.focus();
    isAppVisible = true;
  }
}

function hideAppWindow() {
  if (mainWindow) {
    mainWindow.hide();
    isAppVisible = false;
  }
}

function showNotification(message, type = 'info') {
  console.log(`[${type.toUpperCase()}] ${message}`);
  
  // Show native system notification
  try {
    const notification = new Notification({
      title: 'Prompt Enhancer',
      body: message,
      icon: path.join(__dirname, 'icon.png'),
      silent: false,
      urgency: type === 'error' ? 'critical' : 'normal'
    });
    notification.show();
  } catch (error) {
    console.error('Notification error:', error);
  }
  
  // Also send to renderer if window exists
  if (mainWindow) {
    mainWindow.webContents.send('show-notification', {
      message: message,
      type: type
    });
  }
}

async function enhanceAndCopy(text) {
  try {
    console.log('📝 Enhancing text:', text.substring(0, 100) + '...');
    
    showNotification('Sent to LLM...', 'info');
    
    const response = await fetch('http://127.0.0.1:5000/enhance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    if (data.success && data.enhanced_prompt) {
      clipboard.writeText(data.enhanced_prompt);
      
      console.log('✅ Text enhanced and copied to clipboard');
      showNotification('✓ New prompt clipped to clipboard!', 'success');
      
      if (mainWindow && isAppVisible) {
        mainWindow.webContents.send('update-display', {
          original: text,
          enhanced: data.enhanced_prompt
        });
      }
      
      return data.enhanced_prompt;
    } else {
      const errorMsg = data.error || 'Enhancement failed';
      throw new Error(errorMsg);
    }
  } catch (error) {
    console.error('❌ Error in enhanceAndCopy:', error);
    showNotification(`✕ Error: ${error.message}`, 'error');
    throw error;
  }
}

async function enhanceSelectedText() {
  try {
    console.log('🔥 Enhance selected text triggered');
    
    let selectedText;
    
    try {
      // Try to read selection (works on Linux/macOS and some Windows apps)
      selectedText = clipboard.readText('selection');
      console.log('📋 Got text from selection clipboard');
    } catch (e) {
      console.log('Selection clipboard not available, trying fallback method...');
      
      // Fallback: try to paste into hidden window to capture clipboard content
      if (mainWindow && mainWindow.webContents) {
        selectedText = await mainWindow.webContents.executeJavaScript(`
          (async () => {
            try {
              // Create temporary textarea
              const textarea = document.createElement('textarea');
              textarea.style.position = 'fixed';
              textarea.style.left = '-9999px';
              textarea.style.top = '0';
              document.body.appendChild(textarea);
              textarea.focus();
              
              // Try to paste (this gets clipboard content)
              document.execCommand('paste');
              
              await new Promise(resolve => setTimeout(resolve, 100));
              
              const text = textarea.value;
              document.body.removeChild(textarea);
              return text;
            } catch(err) {
              return '';
            }
          })()
        `);
        console.log('📋 Got text from paste fallback method');
      }
    }
    
    if (!selectedText || !selectedText.trim()) {
      console.log('⚠️ No text selected');
      showNotification('Select text first, then press Ctrl+Shift+P', 'warning');
      return;
    }

    console.log('📋 Text to enhance:', selectedText.substring(0, 50) + '...');
    await enhanceAndCopy(selectedText);
    
  } catch (error) {
    console.error('Error in enhanceSelectedText:', error);
    showNotification(`Error: ${error.message}`, 'error');
  }
}

async function enhanceFromClipboard() {
  try {
    const clipboardText = clipboard.readText();
    if (clipboardText && clipboardText.trim()) {
      await enhanceAndCopy(clipboardText);
    } else {
      showNotification('Clipboard is empty', 'error');
    }
  } catch (error) {
    console.error('Error enhancing from clipboard:', error);
  }
}

function registerGlobalShortcut() {
  const ret = globalShortcut.register('CommandOrControl+Shift+P', async () => {
    console.log('🔔 Global shortcut Ctrl+Shift+P triggered');
    await enhanceSelectedText();
  });
  
  if (ret) {
    console.log('✅ Global shortcut registered successfully');
  } else {
    console.error('❌ Failed to register global shortcut');
    showNotification('Error: Could not register Ctrl+Shift+P shortcut', 'error');
  }
}

// IPC Handlers
ipcMain.on('enhance-text', async (event, text) => {
  try {
    const enhanced = await enhanceAndCopy(text);
    event.reply('enhancement-complete', {
      success: true,
      text: enhanced
    });
  } catch (error) {
    event.reply('enhancement-complete', {
      success: false,
      error: error.message
    });
  }
});

ipcMain.on('show-window', () => {
  showAppWindow();
});

ipcMain.on('hide-window', () => {
  hideAppWindow();
});

// Initialization
app.whenReady().then(() => {
  console.log('🚀 Prompt Enhancer starting...');
  
  const gotTheLock = app.requestSingleInstanceLock();
  
  if (!gotTheLock) {
    console.log('Another instance is already running, quitting...');
    app.quit();
    return;
  }
  
  app.on('second-instance', () => {
    if (mainWindow) {
      showAppWindow();
    }
  });
  
  createHiddenWindow();
  registerGlobalShortcut();
  
  console.log('✅ Prompt Enhancer is running in background');
  console.log('📋 Use Ctrl+Shift+P to enhance selected text anywhere');
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  if (tray) tray.destroy();
});

app.on('window-all-closed', (event) => {
  event.preventDefault();
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
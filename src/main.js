const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
require('dotenv').config();

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 500,
    icon: path.join(__dirname, '../assets/dmw-seal.ico'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    },
    show: false,
    backgroundColor: '#f5f5f5'
  });

  // Load the login page
  mainWindow.loadFile(path.join(__dirname, 'renderer/pages/login.html'));

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.maximize();
  });

  // Remove native application menu bar
  Menu.setApplicationMenu(null);

  // Handle window close
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Development mode
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

function createMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Dashboard',
          accelerator: 'CmdOrCtrl+H',
          click: () => {
            mainWindow.loadFile(path.join(__dirname, 'renderer/pages/dashboard.html'));
          }
        },
        { type: 'separator' },
        {
          label: 'Logout',
          accelerator: 'CmdOrCtrl+L',
          click: () => {
            mainWindow.loadFile(path.join(__dirname, 'renderer/pages/login.html'));
          }
        },
        { type: 'separator' },
        {
          label: 'Exit',
          accelerator: 'CmdOrCtrl+Q',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'Cases',
      submenu: [
        {
          label: 'New Case Entry',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            mainWindow.loadFile(path.join(__dirname, 'renderer/pages/entry-form.html'));
          }
        },
        {
          label: 'View All Cases',
          accelerator: 'CmdOrCtrl+Shift+C',
          click: () => {
            mainWindow.loadFile(path.join(__dirname, 'renderer/pages/cases-list.html'));
          }
        }
      ]
    },
    {
      label: 'Forms',
      submenu: [
        {
          label: 'LAD Form',
          click: () => {
            mainWindow.loadFile(path.join(__dirname, 'renderer/pages/lad-form.html'));
          }
        },
        {
          label: 'Pre-Employment Complaint',
          click: () => {
            mainWindow.loadFile(path.join(__dirname, 'renderer/pages/pre-employment-form.html'));
          }
        },
        {
          label: 'Post-Employment Complaint',
          click: () => {
            mainWindow.loadFile(path.join(__dirname, 'renderer/pages/post-employment-form.html'));
          }
        },
        {
          label: 'SENA Form',
          click: () => {
            mainWindow.loadFile(path.join(__dirname, 'renderer/pages/sena-form.html'));
          }
        },
        {
          label: 'Mediation Form',
          click: () => {
            mainWindow.loadFile(path.join(__dirname, 'renderer/pages/mediation-form.html'));
          }
        }
      ]
    },
    {
      label: 'Reports',
      submenu: [
        {
          label: 'SPRS Report',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            mainWindow.loadFile(path.join(__dirname, 'renderer/pages/sprs-report.html'));
          }
        },
        {
          label: 'Case Statistics',
          click: () => {
            mainWindow.loadFile(path.join(__dirname, 'renderer/pages/statistics.html'));
          }
        }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'User Guide',
          click: () => {
            mainWindow.loadFile(path.join(__dirname, 'renderer/pages/help.html'));
          }
        },
        { type: 'separator' },
        {
          label: 'About',
          click: () => {
            const { dialog } = require('electron');
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'About MWPTD System',
              message: 'MWPTD Case Management System',
              detail: 'Version 1.0.0\n\nDepartment of Migrant Workers\nCARAGA Region XIII\n\n© 2026 All Rights Reserved'
            });
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// App event handlers
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers - Import handlers
require('./ipc/case-handlers');
require('./ipc/form-handlers');
require('./ipc/report-handlers');
require('./ipc/auth-handlers');
require('./ipc/event-handlers');
require('./ipc/file-handlers');

// PDF Save handler
const fs = require('fs');
const os = require('os');
ipcMain.handle('save-pdf', async (event, options) => {
  const { dialog } = require('electron');
  const defaultName = (options && options.filename) ? options.filename : 'document.pdf';
  const isLandscape = (options && options.landscape === true);
  const { filePath, canceled } = await dialog.showSaveDialog(mainWindow, {
    title: 'Save as PDF',
    defaultPath: defaultName,
    filters: [{ name: 'PDF Files', extensions: ['pdf'] }]
  });
  if (canceled || !filePath) return { success: false };
  try {
    const win = BrowserWindow.fromWebContents(event.sender);
    const pageSize = (options && options.pageSize) ? options.pageSize : 'A4';
    const data = await win.webContents.printToPDF({
      margins: { marginType: 'printableArea' },
      pageSize: pageSize,
      printBackground: true,
      landscape: isLandscape,
      preferCSSPageSize: true,
      scaleFactor: 100
    });
    fs.writeFileSync(filePath, data);
    return { success: true, filePath };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

// PDF Preview handler
ipcMain.handle('preview-pdf', async (event, options) => {
  try {
    const win = BrowserWindow.fromWebContents(event.sender);
    const isLandscape = (options && options.landscape === true);
    const pageSize = (options && options.pageSize) ? options.pageSize : 'A4';
    const data = await win.webContents.printToPDF({
      margins: { marginType: 'printableArea' },
      pageSize: pageSize,
      printBackground: true,
      landscape: isLandscape,
      preferCSSPageSize: true,
      scaleFactor: 100
    });
    const tmpPath = path.join(os.tmpdir(), 'mediation-preview-' + Date.now() + '.pdf');
    fs.writeFileSync(tmpPath, data);
    const previewWin = new BrowserWindow({
      width: 1100,
      height: 780,
      title: 'Print Preview',
      webPreferences: { plugins: true, nodeIntegration: false, contextIsolation: true }
    });
    previewWin.setMenu(null);
    previewWin.loadURL('file:///' + tmpPath.replace(/\\/g, '/'));
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

console.log('🚀 MWPTD System started successfully');

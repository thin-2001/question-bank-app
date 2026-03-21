const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');

// Thêm vào đầu file main.js
process.env['ELECTRON_DISABLE_SECURITY_WARNINGS'] = 'true';

//chatGPT thêm đoạn này để cố định thư mục lưu trữ dữ liệu người dùng
const fixedUserDataPath = path.join(
  app.getPath("appData"),
  "QuestionBankData"
);

app.setPath("userData", fixedUserDataPath);
// hết phần này là để cố định thư mục lưu trữ dữ liệu người dùng

// Sửa đường dẫn database - quan trọng!
const Database = require(path.join(__dirname, 'database.js'));

let mainWindow;
let db;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: app.isPackaged 
    ? path.join(__dirname, 'preload.js')  // Production
    : path.join(__dirname, '../electron/preload.js'), // Development
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: false
    },
    icon: path.join(__dirname, '../build/icon.png')
  });

  const isDev = !app.isPackaged; // Sửa cách detect dev mode

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    // Sửa đường dẫn load file production
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    // Tạm thời mở DevTools để debug
    //mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  try {
    db = new Database();
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
  }

  createWindow();

  // IPC Handlers
  ipcMain.handle('db:getAll', async () => {
    try {
      return await db.getAll();
    } catch (error) {
      console.error('Error in db:getAll:', error);
      return [];
    }
  });

  ipcMain.handle('db:save', async (event, question) => {
    try {
      return await db.save(question);
    } catch (error) {
      console.error('Error in db:save:', error);
      throw error;
    }
  });

  ipcMain.handle('db:delete', async (event, id) => {
    try {
      return await db.delete(id);
    } catch (error) {
      console.error('Error in db:delete:', error);
      throw error;
    }
  });

  ipcMain.handle('db:backup', async () => {
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: "Sao lưu database",
      defaultPath: "question-bank-backup.db",
      filters: [{ name: "Database", extensions: ["db"] }]
    });

    if (canceled || !filePath) return null;

    return db.backup(filePath);
  });

  ipcMain.handle('db:clearAll', async () => {
    try {
      return await db.clearAll();
    } catch (error) {
      console.error('Error in db:clearAll:', error);
      throw error;
    }
  });

  ipcMain.handle('db:restore-merge', async () => {
    try {
      const { canceled, filePaths } = await dialog.showOpenDialog({
        title: "Khôi phục database",
        filters: [{ name: "Database", extensions: ["db"] }],
        properties: ['openFile']
      });
      
      if (canceled || !filePaths || filePaths.length === 0) {
        return null;
      }
      
      await db.restoreMerge(filePaths[0]);
      return true;
    } catch (error) {
      console.error('Error in db:restore-merge:', error);
      return false;
    }
  });

  ipcMain.handle('app:saveExamFiles', async (event, data) => {
    const { examFilename, examContent, ansFilename, ansContent, ext } = data;
    const fs = require('fs');
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: "Lưu Đề thi & Đáp án",
      defaultPath: examFilename,
      filters: [{ name: ext === 'doc' ? "Word Document" : "Text Document", extensions: [ext] }]
    });

    if (canceled || !filePath) return false;

    try {
      fs.writeFileSync(filePath, examContent);
      const dir = Object.keys(path).length > 0 ? path.dirname(filePath) : require('path').dirname(filePath);
      const ansPath = require('path').join(dir, ansFilename);
      fs.writeFileSync(ansPath, ansContent);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (db && db.db) {
      db.db.close();
    }
    app.quit();
  }
});

app.on('before-quit', () => {
  if (db && db.db) {
    db.db.close();
  }
});
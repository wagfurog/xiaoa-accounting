import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import {
  initDatabase,
  addExpense,
  getTodayTotal,
  getTodayCount,
  getExpenses,
  getMonthlyStats,
  getMonthlyDetailStats,
  deleteExpense,
  closeDatabase,
} from './database'

let mainWindow: BrowserWindow | null = null
let dbInitialized = false

async function ensureDatabase() {
  if (!dbInitialized) {
    await initDatabase()
    dbInitialized = true
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 420,
    height: 720,
    minWidth: 360,
    minHeight: 600,
    title: '小A记账',
    resizable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  // 开发模式加载 Vite 开发服务器，生产模式加载打包后的文件
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// ---------- 注册 IPC 处理函数 ----------
function registerIpcHandlers() {
  ipcMain.handle('db:addExpense', (_event, input) => {
    return addExpense(input)
  })

  ipcMain.handle('db:getTodayTotal', () => {
    return getTodayTotal()
  })

  ipcMain.handle('db:getTodayCount', () => {
    return getTodayCount()
  })

  ipcMain.handle('db:getExpenses', (_event, filter) => {
    return getExpenses(filter || {})
  })

  ipcMain.handle('db:getMonthlyStats', (_event, month) => {
    return getMonthlyStats(month)
  })

  ipcMain.handle('db:getMonthlyDetailStats', (_event, month, category_l1) => {
    return getMonthlyDetailStats(month, category_l1)
  })

  ipcMain.handle('db:deleteExpense', (_event, id) => {
    return deleteExpense(id)
  })
}

// ---------- App 生命周期 ----------
app.whenReady().then(async () => {
  await ensureDatabase()
  registerIpcHandlers()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  // macOS 保留数据库连接，以备用户从 Dock 重新打开窗口
  if (process.platform !== 'darwin') {
    closeDatabase()
    app.quit()
  }
})

app.on('before-quit', () => {
  closeDatabase()
})

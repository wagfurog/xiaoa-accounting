import { contextBridge, ipcRenderer } from 'electron'

/** 暴露给渲染进程的安全 API */
contextBridge.exposeInMainWorld('electronAPI', {
  addExpense: (input: {
    amount: number
    category_l1: string
    category_l2: string
    date: string
    note?: string
  }) => ipcRenderer.invoke('db:addExpense', input),

  getTodayTotal: () => ipcRenderer.invoke('db:getTodayTotal'),

  getTodayCount: () => ipcRenderer.invoke('db:getTodayCount'),

  getExpenses: (filter?: {
    category_l1?: string
    month?: string
    page?: number
    pageSize?: number
  }) => ipcRenderer.invoke('db:getExpenses', filter),

  getMonthlyStats: (month: string) =>
    ipcRenderer.invoke('db:getMonthlyStats', month),

  getMonthlyDetailStats: (month: string, category_l1: string) =>
    ipcRenderer.invoke('db:getMonthlyDetailStats', month, category_l1),

  deleteExpense: (id: number) =>
    ipcRenderer.invoke('db:deleteExpense', id),
})

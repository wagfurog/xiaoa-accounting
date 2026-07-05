import { useState, useCallback } from 'react'
import type { Expense, ExpenseInput, ExpenseFilter, MonthlyStat } from '../types'

/**
 * 封装 Electron IPC 调用，统一 try-catch
 */
async function dbCall<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    if (!window.electronAPI) {
      console.error('electronAPI 未初始化，请在 Electron 环境中运行')
      return null
    }
    return await fn()
  } catch (err) {
    console.error('数据库操作失败:', err)
    return null
  }
}

/** 记账相关 Hook */
export function useExpenseActions() {
  const [loading, setLoading] = useState(false)

  const addExpense = useCallback(async (input: ExpenseInput): Promise<number | null> => {
    setLoading(true)
    const id = await dbCall(() => window.electronAPI.addExpense(input))
    setLoading(false)
    return id
  }, [])

  const deleteExpense = useCallback(async (id: number): Promise<boolean> => {
    setLoading(true)
    const result = await dbCall(() => window.electronAPI.deleteExpense(id))
    setLoading(false)
    return result !== null
  }, [])

  return { addExpense, deleteExpense, loading }
}

/** 今日概览 Hook */
export function useTodayOverview() {
  const [total, setTotal] = useState<number>(0)
  const [count, setCount] = useState<number>(0)
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    const [t, c] = await Promise.all([
      dbCall(() => window.electronAPI.getTodayTotal()),
      dbCall(() => window.electronAPI.getTodayCount()),
    ])
    setTotal(t ?? 0)
    setCount(c ?? 0)
    setLoading(false)
  }, [])

  return { total, count, loading, refresh }
}

/** 历史记录 Hook */
export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async (filter?: ExpenseFilter) => {
    setLoading(true)
    const result = await dbCall(() => window.electronAPI.getExpenses(filter))
    setExpenses(result ?? [])
    setLoading(false)
  }, [])

  return { expenses, loading, refresh }
}

/** 月度统计 Hook */
export function useMonthlyStats() {
  const [stats, setStats] = useState<MonthlyStat[]>([])
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async (month: string) => {
    setLoading(true)
    const result = await dbCall(() => window.electronAPI.getMonthlyStats(month))
    setStats(result ?? [])
    setLoading(false)
  }, [])

  return { stats, loading, refresh }
}

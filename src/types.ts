/** 一条支出记录 */
export interface Expense {
  id: number
  amount: number
  category_l1: string
  category_l2: string
  date: string
  note: string
  created_at: string
}

/** 添加支出时的输入 */
export interface ExpenseInput {
  amount: number
  category_l1: string
  category_l2: string
  date: string
  note?: string
}

/** 支出列表筛选条件 */
export interface ExpenseFilter {
  category_l1?: string
  month?: string
  page?: number
  pageSize?: number
}

/** 月度统计项 */
export interface MonthlyStat {
  category_l1: string
  total: number
}

/** 二级分类 */
export interface CategoryL2 {
  name: string
  emoji: string
}

/** 一级分类 */
export interface CategoryL1 {
  name: string
  emoji: string
  children: CategoryL2[]
}

/** Electron IPC API 类型 */
export interface ElectronAPI {
  addExpense(input: ExpenseInput): Promise<number>
  getTodayTotal(): Promise<number>
  getTodayCount(): Promise<number>
  getExpenses(filter?: ExpenseFilter): Promise<Expense[]>
  getMonthlyStats(month: string): Promise<MonthlyStat[]>
  getMonthlyDetailStats(month: string, category_l1: string): Promise<{ category_l2: string; total: number }[]>
  deleteExpense(id: number): Promise<void>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

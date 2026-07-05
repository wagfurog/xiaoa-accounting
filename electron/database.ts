import initSqlJs, { Database as SqlJsDatabase, SqlJsStatic } from 'sql.js'
import path from 'path'
import fs from 'fs'
import { app } from 'electron'

let db: SqlJsDatabase
let SQL: SqlJsStatic

/** 获取数据库文件路径（用户数据目录下） */
function getDbPath(): string {
  const userDataPath = app.getPath('userData')
  return path.join(userDataPath, 'xiaoa-accounting.db')
}

/** 将数据库内容写入磁盘 */
function saveToDisk(): void {
  const dbPath = getDbPath()
  const data = db.export()
  const buffer = Buffer.from(data)
  fs.writeFileSync(dbPath, buffer)
}

/** 初始化数据库连接并建表 */
export async function initDatabase(): Promise<void> {
  SQL = await initSqlJs()
  const dbPath = getDbPath()

  // 尝试从磁盘加载已有数据库，否则创建新库
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath)
    db = new SQL.Database(fileBuffer)
  } else {
    db = new SQL.Database()
  }

  // 建表
  db.run(`
    CREATE TABLE IF NOT EXISTS expenses (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      amount      REAL    NOT NULL,
      category_l1 TEXT    NOT NULL,
      category_l2 TEXT    NOT NULL,
      date        TEXT    NOT NULL,
      note        TEXT    DEFAULT '',
      created_at  TEXT    DEFAULT (datetime('now','localtime'))
    )
  `)
  saveToDisk()
}

export interface Expense {
  id: number
  amount: number
  category_l1: string
  category_l2: string
  date: string
  note: string
  created_at: string
}

export interface ExpenseInput {
  amount: number
  category_l1: string
  category_l2: string
  date: string
  note?: string
}

export interface ExpenseFilter {
  category_l1?: string
  month?: string
  page?: number
  pageSize?: number
}

export interface MonthlyStat {
  category_l1: string
  total: number
}

/** 辅助：将 db.exec 结果转为对象数组 */
function rowsToObjects<T>(result: { columns: string[]; values: unknown[][] }[]): T[] {
  if (!result || result.length === 0) return []
  const { columns, values } = result[0]
  return values.map(row => {
    const obj: Record<string, unknown> = {}
    columns.forEach((col, i) => {
      obj[col] = row[i]
    })
    return obj as T
  })
}

// ---------- CRUD 操作 ----------

/** 添加一条支出记录，返回新记录的 id */
export function addExpense(input: ExpenseInput): number {
  db.run(
    `INSERT INTO expenses (amount, category_l1, category_l2, date, note)
     VALUES ($amount, $category_l1, $category_l2, $date, $note)`,
    {
      $amount: input.amount,
      $category_l1: input.category_l1,
      $category_l2: input.category_l2,
      $date: input.date,
      $note: input.note || '',
    }
  )

  // sql.js 中获取最后插入的 rowid
  const result = db.exec('SELECT last_insert_rowid() as id')
  const id = result[0].values[0][0] as number
  saveToDisk()
  return id
}

/** 查询今日总支出 */
export function getTodayTotal(): number {
  const today = new Date().toISOString().slice(0, 10)
  const result = db.exec('SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE date = $date', {
    $date: today,
  })
  if (!result || result.length === 0) return 0
  return result[0].values[0][0] as number
}

/** 查询今日记录数 */
export function getTodayCount(): number {
  const today = new Date().toISOString().slice(0, 10)
  const result = db.exec('SELECT COUNT(*) as cnt FROM expenses WHERE date = $date', {
    $date: today,
  })
  if (!result || result.length === 0) return 0
  return result[0].values[0][0] as number
}

/** 查询支出列表（支持筛选和分页） */
export function getExpenses(filter: ExpenseFilter = {}): Expense[] {
  const conditions: string[] = []
  const params: Record<string, string | number> = {}

  if (filter.category_l1) {
    conditions.push('category_l1 = $category_l1')
    params.$category_l1 = filter.category_l1
  }

  if (filter.month) {
    conditions.push("strftime('%Y-%m', date) = $month")
    params.$month = filter.month
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const page = filter.page || 1
  const pageSize = filter.pageSize || 50
  const offset = (page - 1) * pageSize

  const result = db.exec(
    `SELECT * FROM expenses
     ${where}
     ORDER BY date DESC, created_at DESC
     LIMIT $limit OFFSET $offset`,
    { ...params, $limit: pageSize, $offset: offset }
  )
  return rowsToObjects<Expense>(result)
}

/** 查询月度统计（按一级分类汇总） */
export function getMonthlyStats(month: string): MonthlyStat[] {
  const result = db.exec(
    `SELECT category_l1, SUM(amount) as total
     FROM expenses
     WHERE strftime('%Y-%m', date) = $month
     GROUP BY category_l1
     ORDER BY total DESC`,
    { $month: month }
  )
  return rowsToObjects<MonthlyStat>(result)
}

/** 查询某月某大类下各二级分类的汇总 */
export function getMonthlyDetailStats(month: string, category_l1: string): { category_l2: string; total: number }[] {
  const result = db.exec(
    `SELECT category_l2, SUM(amount) as total
     FROM expenses
     WHERE strftime('%Y-%m', date) = $month AND category_l1 = $category_l1
     GROUP BY category_l2
     ORDER BY total DESC`,
    { $month: month, $category_l1: category_l1 }
  )
  return rowsToObjects<{ category_l2: string; total: number }>(result)
}

/** 删除一条记录 */
export function deleteExpense(id: number): void {
  db.run('DELETE FROM expenses WHERE id = $id', { $id: id })
  saveToDisk()
}

/** 关闭数据库 */
export function closeDatabase(): void {
  if (db) {
    saveToDisk()
    db.close()
  }
}

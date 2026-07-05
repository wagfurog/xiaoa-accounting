import { useEffect, useState, useCallback } from 'react'
import { useExpenses, useExpenseActions } from '../hooks/useDatabase'
import { categories, getAllL1Names, getL1Emoji, getL2Emoji } from '../categories'
import './ExpenseList.css'

export default function ExpenseList() {
  const { expenses, loading, refresh } = useExpenses()
  const { deleteExpense } = useExpenseActions()

  const [filterL1, setFilterL1] = useState('')
  const [filterMonth, setFilterMonth] = useState('')
  const [toast, setToast] = useState('')
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const doRefresh = useCallback(() => {
    refresh({
      category_l1: filterL1 || undefined,
      month: filterMonth || undefined,
    })
  }, [refresh, filterL1, filterMonth])

  useEffect(() => {
    doRefresh()
  }, [doRefresh])

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 2000)
  }

  async function handleDelete(id: number) {
    setDeletingId(id)
    const ok = await deleteExpense(id)
    setDeletingId(null)
    if (ok) {
      showToast('已删除')
      doRefresh()
    } else {
      showToast('删除失败')
    }
  }

  function formatDate(dateStr: string): string {
    const d = new Date(dateStr)
    const now = new Date()
    const yesterday = new Date(now)
    yesterday.setDate(yesterday.getDate() - 1)

    const dateOnly = dateStr
    const todayStr = now.toISOString().slice(0, 10)
    const yesterdayStr = yesterday.toISOString().slice(0, 10)

    if (dateOnly === todayStr) return '今天'
    if (dateOnly === yesterdayStr) return '昨天'

    return d.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' })
  }

  // 按日期分组
  const grouped = new Map<string, typeof expenses>()
  expenses.forEach(e => {
    const list = grouped.get(e.date) || []
    list.push(e)
    grouped.set(e.date, list)
  })

  return (
    <div className="expense-list-page">
      {toast && <div className="toast">{toast}</div>}

      <div className="page-header">
        <h1 className="page-title">支出记录</h1>
        <p className="page-subtitle">共 {expenses.length} 条记录</p>
      </div>

      {/* 筛选栏 */}
      <div className="filter-bar">
        <select
          className="filter-select"
          value={filterL1}
          onChange={e => setFilterL1(e.target.value)}
        >
          <option value="">全部分类</option>
          {getAllL1Names().map(name => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
        <input
          type="month"
          className="filter-month"
          value={filterMonth}
          onChange={e => setFilterMonth(e.target.value)}
          placeholder="选择月份"
        />
        {(filterL1 || filterMonth) && (
          <button
            className="btn btn-sm"
            onClick={() => { setFilterL1(''); setFilterMonth('') }}
          >
            清除筛选
          </button>
        )}
      </div>

      {/* 列表 */}
      {loading ? (
        <div className="empty-state">
          <p>加载中...</p>
        </div>
      ) : expenses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>还没有支出记录</p>
          <p>去首页记一笔吧～</p>
        </div>
      ) : (
        <div className="expense-list">
          {Array.from(grouped.entries()).map(([date, items]) => (
            <div key={date} className="date-group">
              <div className="date-group-header">
                <span>{formatDate(date)}</span>
                <span className="date-sum">
                  ¥{items.reduce((sum, e) => sum + e.amount, 0).toFixed(2)}
                </span>
              </div>
              {items.map(expense => (
                <div key={expense.id} className="expense-item card">
                  <div className="expense-left">
                    <span className="expense-icon">
                      {getL2Emoji(expense.category_l1, expense.category_l2)}
                    </span>
                    <div className="expense-info">
                      <div className="expense-category">
                        {expense.category_l2}
                      </div>
                      <div className="expense-meta">
                        <span className="expense-l1">{getL1Emoji(expense.category_l1)} {expense.category_l1}</span>
                        {expense.note && <span className="expense-note"> · {expense.note}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="expense-right">
                    <span className="expense-amount">-¥{expense.amount.toFixed(2)}</span>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(expense.id)}
                      disabled={deletingId === expense.id}
                      title="删除"
                    >
                      {deletingId === expense.id ? '⏳' : '🗑️'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

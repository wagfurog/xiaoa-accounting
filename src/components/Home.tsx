import { useEffect, useCallback } from 'react'
import { useTodayOverview } from '../hooks/useDatabase'
import AddExpense from './AddExpense'
import './Home.css'

export default function Home() {
  const { total, count, loading, refresh } = useTodayOverview()

  useEffect(() => {
    refresh()
  }, [refresh])

  const handleSuccess = useCallback(() => {
    refresh()
  }, [refresh])

  return (
    <div className="home">
      {/* 页面标题 */}
      <div className="page-header">
        <h1 className="page-title">小A记账</h1>
        <p className="page-subtitle">每一笔，都算数</p>
      </div>

      {/* 今日概览卡片 */}
      <div className="today-card card">
        <div className="today-header">
          <span className="today-label">今日支出</span>
          <span className="today-date">
            {new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' })}
          </span>
        </div>
        <div className="today-amount">
          <span className="currency">¥</span>
          <span className="value">{loading ? '--' : total.toFixed(2)}</span>
        </div>
        <div className="today-footer">
          <span className="today-count">
            共 <strong>{loading ? '--' : count}</strong> 笔记录
          </span>
        </div>
      </div>

      {/* 快捷记账 */}
      <div className="quick-add card">
        <h2 className="section-title">✏️ 记一笔</h2>
        <AddExpense onSuccess={handleSuccess} />
      </div>
    </div>
  )
}

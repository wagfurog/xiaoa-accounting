import { useState } from 'react'
import Home from './components/Home'
import ExpenseList from './components/ExpenseList'
import Statistics from './components/Statistics'
import ErrorBoundary from './components/ErrorBoundary'

type Tab = 'home' | 'list' | 'stats'

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home')

  return (
    <div className="app">
      {/* 主内容区 */}
      <main className="main-content">
        <ErrorBoundary>
          {activeTab === 'home' && <Home />}
          {activeTab === 'list' && <ExpenseList />}
          {activeTab === 'stats' && <Statistics />}
        </ErrorBoundary>
      </main>

      {/* 底部导航栏 */}
      <nav className="bottom-nav">
        <button
          className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => setActiveTab('home')}
        >
          <span className="nav-icon">🏠</span>
          <span className="nav-label">首页</span>
        </button>
        <button
          className={`nav-item ${activeTab === 'list' ? 'active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          <span className="nav-icon">📋</span>
          <span className="nav-label">记录</span>
        </button>
        <button
          className={`nav-item ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          <span className="nav-icon">📊</span>
          <span className="nav-label">统计</span>
        </button>
      </nav>
    </div>
  )
}

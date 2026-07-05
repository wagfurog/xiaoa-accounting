import { useState } from 'react'
import { categories } from '../categories'
import { useExpenseActions } from '../hooks/useDatabase'
import './AddExpense.css'

interface Props {
  onSuccess?: () => void
}

export default function AddExpense({ onSuccess }: Props) {
  const { addExpense, loading } = useExpenseActions()

  const [amount, setAmount] = useState('')
  const [selectedL1, setSelectedL1] = useState('')
  const [selectedL2, setSelectedL2] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [note, setNote] = useState('')
  const [toast, setToast] = useState('')

  const activeL1 = categories.find(c => c.name === selectedL1)

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 2000)
  }

  async function handleSubmit() {
    const numAmount = parseFloat(amount)
    if (isNaN(numAmount) || numAmount <= 0) {
      showToast('请输入有效的金额')
      return
    }
    if (!selectedL1 || !selectedL2) {
      showToast('请选择支出分类')
      return
    }

    const id = await addExpense({
      amount: Math.round(numAmount * 100) / 100, // 保留两位小数
      category_l1: selectedL1,
      category_l2: selectedL2,
      date,
      note: note.trim(),
    })

    if (id !== null) {
      showToast('✅ 记账成功')
      setAmount('')
      setSelectedL1('')
      setSelectedL2('')
      setNote('')
      setDate(new Date().toISOString().slice(0, 10))
      onSuccess?.()
    } else {
      showToast('❌ 保存失败，请重试')
    }
  }

  return (
    <div className="add-expense">
      {toast && <div className="toast">{toast}</div>}

      {/* 金额输入 */}
      <div className="amount-section">
        <label className="amount-label">金额</label>
        <div className="amount-input-wrapper">
          <span className="currency-sign">¥</span>
          <input
            type="number"
            className="amount-input"
            placeholder="0.00"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            inputMode="decimal"
            autoFocus
          />
        </div>
      </div>

      {/* 一级分类选择 */}
      <div className="category-section">
        <label className="section-label">分类</label>
        {!selectedL1 ? (
          <div className="category-grid">
            {categories.map(cat => (
              <button
                key={cat.name}
                className="category-btn l1-btn"
                onClick={() => setSelectedL1(cat.name)}
              >
                <span className="cat-emoji">{cat.emoji}</span>
                <span className="cat-name">{cat.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="selected-category">
            <div className="l1-selected" onClick={() => { setSelectedL1(''); setSelectedL2('') }}>
              <span>{activeL1?.emoji}</span>
              <span>{selectedL1}</span>
              <span className="change-hint">（点击切换）</span>
            </div>
            <div className="category-grid l2-grid">
              {activeL1?.children.map(child => (
                <button
                  key={child.name}
                  className={`category-btn l2-btn ${selectedL2 === child.name ? 'selected' : ''}`}
                  onClick={() => setSelectedL2(child.name)}
                >
                  <span className="cat-emoji">{child.emoji}</span>
                  <span className="cat-name">{child.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 日期 */}
      <div className="form-row">
        <label className="section-label">日期</label>
        <input
          type="date"
          className="input date-input"
          value={date}
          onChange={e => setDate(e.target.value)}
        />
      </div>

      {/* 备注 */}
      <div className="form-row">
        <label className="section-label">备注（可选）</label>
        <input
          type="text"
          className="input"
          placeholder="例如：和同事拼单"
          value={note}
          onChange={e => setNote(e.target.value)}
          maxLength={100}
        />
      </div>

      {/* 保存按钮 */}
      <button
        className="btn btn-primary btn-block submit-btn"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? '保存中...' : '💰 记录这笔支出'}
      </button>
    </div>
  )
}

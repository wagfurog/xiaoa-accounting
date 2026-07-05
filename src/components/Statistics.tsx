import { useEffect, useState, useCallback, useMemo } from 'react'
import ReactEChartsCore from 'echarts-for-react/lib/core'
import * as echarts from 'echarts/core'
import { PieChart, BarChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { useMonthlyStats } from '../hooks/useDatabase'
import { categories, getL1Emoji } from '../categories'
import './Statistics.css'

// 按需注册 ECharts 组件以减小打包体积
echarts.use([
  PieChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  CanvasRenderer,
])

/** 分类颜色映射 */
const CATEGORY_COLORS = [
  '#4F6EF7', '#FF6B6B', '#00B894', '#FDCB6E', '#E17055',
  '#6C5CE7', '#00CEC9', '#FD79A8', '#636E72', '#A29BFE',
]

function getCurrentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export default function Statistics() {
  const { stats, loading, refresh } = useMonthlyStats()
  const [month, setMonth] = useState(getCurrentMonth)

  useEffect(() => {
    refresh(month)
  }, [month, refresh])

  const totalMonth = useMemo(
    () => stats.reduce((sum, s) => sum + s.total, 0),
    [stats]
  )

  // 饼图配置
  const pieOption = useMemo(() => {
    if (stats.length === 0) return null
    return {
      tooltip: {
        trigger: 'item' as const,
        formatter: (params: { name: string; value: number; percent: number }) =>
          `${params.name}<br/>¥${params.value.toFixed(2)} (${params.percent}%)`,
      },
      legend: {
        bottom: 0,
        textStyle: { fontSize: 11 },
        itemWidth: 10,
        itemHeight: 10,
      },
      series: [
        {
          type: 'pie',
          radius: ['50%', '75%'],
          center: ['50%', '45%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 6,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: {
            show: true,
            position: 'outside',
            formatter: (p: { name: string; percent: number }) =>
              `{name|${p.name}}\n{val|${p.percent}%}`,
            rich: {
              name: { fontSize: 11, color: '#636E72' },
              val: { fontSize: 13, fontWeight: 'bold', color: '#2D3436' },
            },
          },
          labelLine: {
            length: 20,
            length2: 24,
            lineStyle: { color: '#B2BEC3' },
          },
          data: stats.map((s, i) => ({
            value: s.total,
            name: s.category_l1,
            itemStyle: { color: CATEGORY_COLORS[i % CATEGORY_COLORS.length] },
          })),
        },
      ],
    }
  }, [stats])

  // 柱状图配置
  const barOption = useMemo(() => {
    if (stats.length === 0) return null
    return {
      tooltip: {
        trigger: 'axis' as const,
        formatter: (params: { name: string; value: number }[]) =>
          `${params[0].name}<br/>¥${params[0].value.toFixed(2)}`,
      },
      grid: {
        left: 8,
        right: 16,
        top: 8,
        bottom: 24,
      },
      xAxis: {
        type: 'category',
        data: stats.map(s => s.category_l1),
        axisLabel: {
          fontSize: 10,
          color: '#636E72',
          interval: 0,
        },
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#E8ECF1' } },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          fontSize: 10,
          color: '#B2BEC3',
          formatter: (v: number) => `¥${v}`,
        },
        splitLine: { lineStyle: { color: '#F0F2F5', type: 'dashed' } },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [
        {
          type: 'bar',
          data: stats.map((s, i) => ({
            value: s.total,
            itemStyle: {
              color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
              borderRadius: [6, 6, 0, 0],
            },
          })),
          barWidth: 22,
          emphasis: {
            itemStyle: { opacity: 0.8 },
          },
        },
      ],
    }
  }, [stats])

  const prevMonth = useCallback(() => {
    const [y, m] = month.split('-').map(Number)
    if (m === 1) setMonth(`${y - 1}-12`)
    else setMonth(`${y}-${String(m - 1).padStart(2, '0')}`)
  }, [month])

  const nextMonth = useCallback(() => {
    const [y, m] = month.split('-').map(Number)
    if (m === 12) setMonth(`${y + 1}-01`)
    else setMonth(`${y}-${String(m + 1).padStart(2, '0')}`)
  }, [month])

  const monthLabel = useMemo(() => {
    const [y, m] = month.split('-')
    return `${y}年${parseInt(m)}月`
  }, [month])

  return (
    <div className="statistics-page">
      <div className="page-header">
        <h1 className="page-title">月度统计</h1>
        <p className="page-subtitle">了解你的花钱习惯</p>
      </div>

      {/* 月份切换 */}
      <div className="month-picker">
        <button onClick={prevMonth}>◀</button>
        <span className="month-label">{monthLabel}</span>
        <button
          onClick={nextMonth}
          disabled={month === getCurrentMonth()}
        >▶</button>
      </div>

      {/* 月度总支出 */}
      <div className="month-total card">
        <span className="month-total-label">本月总支出</span>
        <span className="month-total-value">
          ¥{loading ? '--' : totalMonth.toFixed(2)}
        </span>
      </div>

      {/* 图表区 */}
      {loading ? (
        <div className="empty-state">
          <p>加载中...</p>
        </div>
      ) : stats.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <p>{monthLabel}还没有支出记录</p>
        </div>
      ) : (
        <>
          {/* 饼图 */}
          <div className="chart-card card">
            <h3 className="chart-title">分类占比</h3>
            {pieOption && (
              <ReactEChartsCore
                echarts={echarts}
                option={pieOption}
                style={{ height: 280 }}
                notMerge
              />
            )}
          </div>

          {/* 柱状图 */}
          <div className="chart-card card">
            <h3 className="chart-title">分类排行</h3>
            {barOption && (
              <ReactEChartsCore
                echarts={echarts}
                option={barOption}
                style={{ height: 220 }}
                notMerge
              />
            )}
          </div>

          {/* 分类明细列表 */}
          <div className="stats-detail card">
            <h3 className="chart-title">支出明细</h3>
            {stats.map((s, i) => (
              <div key={s.category_l1} className="stats-row">
                <span className="stats-dot" style={{ background: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }} />
                <span className="stats-name">
                  {getL1Emoji(s.category_l1)} {s.category_l1}
                </span>
                <span className="stats-value">¥{s.total.toFixed(2)}</span>
                <span className="stats-percent">
                  {totalMonth > 0 ? ((s.total / totalMonth) * 100).toFixed(1) : 0}%
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

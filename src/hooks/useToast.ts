import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * Toast 提示 Hook
 * 自动处理组件卸载时的定时器清理，避免内存泄漏
 */
export function useToast(duration = 2000) {
  const [message, setMessage] = useState('')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  const show = useCallback((msg: string) => {
    setMessage(msg)
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }
    timerRef.current = setTimeout(() => {
      if (mountedRef.current) {
        setMessage('')
      }
      timerRef.current = null
    }, duration)
  }, [duration])

  return { message, show }
}

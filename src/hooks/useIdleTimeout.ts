import { useEffect, useRef, useState, useCallback } from 'react'

interface UseIdleTimeoutOptions {
  timeoutMs?: number
  warningMs?: number
  onTimeout: () => void
  onWarning?: () => void
  isActive?: boolean
  throttleMs?: number
}

interface UseIdleTimeoutReturn {
  isWarning: boolean
  resetTimer: () => void
}

/**
 * Enterprise-grade inactivity timeout hook.
 * Listens to user activity events with throttling to protect performance.
 */
export function useIdleTimeout({
  timeoutMs = 30 * 60 * 1000, // 30 minutes
  warningMs = 28 * 60 * 1000, // 28 minutes
  onTimeout,
  onWarning,
  isActive = true,
  throttleMs = 1000,
}: UseIdleTimeoutOptions): UseIdleTimeoutReturn {
  const [isWarning, setIsWarning] = useState<boolean>(false)
  const timeoutId = useRef<ReturnType<typeof setTimeout> | null>(null)
  const warningId = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastActiveTime = useRef<number>(0)
  const throttleTimeoutId = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimers = useCallback(() => {
    if (timeoutId.current) {
      clearTimeout(timeoutId.current)
      timeoutId.current = null
    }
    if (warningId.current) {
      clearTimeout(warningId.current)
      warningId.current = null
    }
  }, [])

  const resetTimer = useCallback(() => {
    clearTimers()
    setIsWarning(false)
    lastActiveTime.current = Date.now()

    if (!isActive) return

    if (warningMs && warningMs < timeoutMs) {
      warningId.current = setTimeout(() => {
        setIsWarning(true)
        if (onWarning) onWarning()
      }, warningMs)
    }

    timeoutId.current = setTimeout(() => {
      onTimeout()
    }, timeoutMs)
  }, [clearTimers, isActive, warningMs, timeoutMs, onWarning, onTimeout])

  useEffect(() => {
    if (!isActive) {
      clearTimers()
      setIsWarning(false)
      return
    }

    resetTimer()

    const handleActivity = () => {
      // Throttle rapid events like mousemove or touchmove
      const now = Date.now()
      if (now - lastActiveTime.current > throttleMs) {
        resetTimer()
      } else if (!throttleTimeoutId.current) {
        throttleTimeoutId.current = setTimeout(() => {
          throttleTimeoutId.current = null
          resetTimer()
        }, throttleMs)
      }
    }

    const events: (keyof WindowEventMap)[] = ['mousemove', 'keydown', 'wheel', 'touchstart']

    events.forEach((event) => {
      window.addEventListener(event, handleActivity, { passive: true })
    })

    return () => {
      clearTimers()
      if (throttleTimeoutId.current) {
        clearTimeout(throttleTimeoutId.current)
        throttleTimeoutId.current = null
      }
      events.forEach((event) => {
        window.removeEventListener(event, handleActivity)
      })
    }
  }, [isActive, resetTimer, clearTimers, throttleMs])

  return {
    isWarning,
    resetTimer,
  }
}

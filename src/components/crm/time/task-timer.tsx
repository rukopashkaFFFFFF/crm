"use client"

import { useState, useEffect, useCallback } from "react"
import { Play, Square, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

const TIMER_KEY_PREFIX = "crm_timer_"

interface ActiveTimer {
  taskId: string
  taskTitle: string
  startedAt: string
}

interface Props {
  taskId: string
  taskTitle: string
  onStop: (hours: number) => void
}

export function TaskTimer({ taskId, taskTitle, onStop }: Props) {
  const [elapsed, setElapsed] = useState(0)
  const [active, setActive] = useState<ActiveTimer | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem(TIMER_KEY_PREFIX + taskId)
    if (stored) {
      try {
        const t: ActiveTimer = JSON.parse(stored)
        setActive(t)
        const started = new Date(t.startedAt).getTime()
        setElapsed((Date.now() - started) / 3600000)
      } catch { localStorage.removeItem(TIMER_KEY_PREFIX + taskId) }
    }
  }, [taskId])

  useEffect(() => {
    if (!active) { setElapsed(0); return }
    const interval = setInterval(() => {
      const started = new Date(active.startedAt).getTime()
      setElapsed((Date.now() - started) / 3600000)
    }, 1000)
    return () => clearInterval(interval)
  }, [active])

  function handleStart() {
    const timer: ActiveTimer = { taskId, taskTitle, startedAt: new Date().toISOString() }
    localStorage.setItem(TIMER_KEY_PREFIX + taskId, JSON.stringify(timer))
    setActive(timer)
    setElapsed(0)
    toast.success("Timer started")
  }

  function handleStop() {
    localStorage.removeItem(TIMER_KEY_PREFIX + taskId)
    const hours = Math.round(elapsed * 100) / 100
    setActive(null)
    setElapsed(0)
    onStop(hours)
    toast.success(`Logged ${hours.toFixed(2)}h`)
  }

  const formatElapsed = () => {
    const h = Math.floor(elapsed)
    const m = Math.floor((elapsed - h) * 60)
    const s = Math.floor(((elapsed - h) * 60 - m) * 60)
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
  }

  return (
    <div className="flex items-center gap-2">
      {active ? (
        <>
          <span className="text-sm font-mono tabular-nums text-green-600">{formatElapsed()}</span>
          <Button size="sm" variant="outline" onClick={handleStop}>
            <Square className="mr-1 h-3 w-3" /> Stop
          </Button>
        </>
      ) : (
        <Button size="sm" variant="outline" onClick={handleStart}>
          <Play className="mr-1 h-3 w-3" /> Track Time
        </Button>
      )}
    </div>
  )
}

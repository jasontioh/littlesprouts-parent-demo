import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

interface ReadContextValue {
  readIds: Set<string>
  markRead: (id: string) => void
  markAllRead: (ids: string[]) => void
}

const ReadContext = createContext<ReadContextValue | null>(null)

export function ReadProvider({ children }: { children: ReactNode }) {
  const [readIds, setReadIds] = useState<Set<string>>(new Set())

  const markRead = useCallback((id: string) => {
    setReadIds((prev) => {
      if (prev.has(id)) return prev
      const next = new Set(prev)
      next.add(id)
      return next
    })
  }, [])

  const markAllRead = useCallback((ids: string[]) => {
    setReadIds((prev) => {
      const next = new Set(prev)
      ids.forEach((id) => next.add(id))
      return next
    })
  }, [])

  return (
    <ReadContext.Provider value={{ readIds, markRead, markAllRead }}>
      {children}
    </ReadContext.Provider>
  )
}

export function useRead() {
  const ctx = useContext(ReadContext)
  if (!ctx) throw new Error('useRead must be used inside ReadProvider')
  return ctx
}

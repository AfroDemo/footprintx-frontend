import { createContext, useContext } from 'react'
import type { ToastMessage } from '@/types'

export type ToastInput = Omit<ToastMessage, 'id'>

export interface ToastContextValue {
  pushToast: (toast: ToastInput) => void
  dismissToast: (id: string) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

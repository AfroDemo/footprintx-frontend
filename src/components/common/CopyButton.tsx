import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { copyToClipboard } from '@/services/export'
import { useToast } from '@/context/toast-context'
import { cn } from '@/utils/cn'

interface CopyButtonProps {
  value: string
  label?: string
  successMessage?: string
  className?: string
}

export function CopyButton({ value, label = 'Copy', successMessage, className }: CopyButtonProps) {
  const { pushToast } = useToast()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const handleCopy = async () => {
    const success = await copyToClipboard(value)
    if (success) {
      setCopied(true)
      pushToast({
        title: successMessage ?? 'Copied to clipboard',
        description: value.length > 64 ? `${value.slice(0, 61)}…` : value,
        variant: 'info',
      })
    } else {
      pushToast({
        title: 'Clipboard unavailable',
        description: 'Your browser blocked clipboard access. Select the text and copy manually.',
        variant: 'warning',
      })
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn('icon-btn', copied && 'text-verified', className)}
      aria-label={label}
      title={label}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  )
}

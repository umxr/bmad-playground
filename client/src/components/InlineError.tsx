import { useState, useEffect } from 'react'

interface InlineErrorProps {
  message: string
  onRetry: () => void
}

export function InlineError({ message, onRetry }: InlineErrorProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  function handleRetry() {
    setVisible(false)
    setTimeout(onRetry, 100)
  }

  return (
    <div
      role="alert"
      className={`text-warm-error text-sm mt-2 transition-opacity duration-100 ${visible ? 'opacity-100' : 'opacity-0'}`}
    >
      {message} —{' '}
      <button
        type="button"
        onClick={handleRetry}
        className="underline hover:opacity-80 active:opacity-70 focus-visible:ring-2 focus-visible:ring-warm-accent focus-visible:ring-offset-2 inline-flex items-center min-h-[44px] min-w-[44px]"
      >
        retry
      </button>
    </div>
  )
}

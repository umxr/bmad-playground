import { useState, useRef, useEffect } from 'react'

interface TaskInputProps {
  onAdd: (text: string) => void
}

export function TaskInput({ onAdd }: TaskInputProps) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const isDesktop = window.matchMedia('(min-width: 640px)').matches
    if (isDesktop) {
      inputRef.current?.focus()
    }
  }, [])

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      const trimmed = value.trim()
      if (!trimmed) return
      onAdd(trimmed)
      setValue('')
      inputRef.current?.focus()
    }
  }

  return (
    <div className="bg-warm-surface border border-warm-border rounded-lg focus-within:border-warm-accent">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="What needs to be done?"
        aria-label="Add a new task"
        className="w-full h-12 px-4 bg-transparent text-warm-text placeholder:text-warm-text-secondary outline-none"
      />
    </div>
  )
}

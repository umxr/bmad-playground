import { useState } from 'react'
import type { Todo } from '../types/todo'

interface TaskItemProps {
  todo: Todo
  onToggle: (id: string, completed: boolean) => void
  onDelete: (id: string) => void
  isTogglePending?: boolean
}

export function TaskItem({ todo, onToggle, onDelete, isTogglePending }: TaskItemProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  function handleDeleteClick() {
    if (isDeleting) return
    setIsDeleting(true)
    setTimeout(() => onDelete(todo.id), 100)
  }

  return (
    <li
      className="group bg-warm-surface border border-warm-border hover:border-warm-border-hover rounded-lg px-4 py-4 min-h-14 flex items-center gap-3 transition-colors duration-150"
      style={isDeleting ? { opacity: 0, transition: 'opacity 100ms' } : undefined}
    >
      <button
        role="checkbox"
        aria-checked={todo.completed}
        aria-label={`Mark "${todo.text}" as ${todo.completed ? 'incomplete' : 'complete'}`}
        onClick={() => onToggle(todo.id, !todo.completed)}
        disabled={isTogglePending}
        className="flex-shrink-0 flex items-center justify-center p-0 min-w-[44px] min-h-[44px] focus-visible:ring-2 focus-visible:ring-warm-accent focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span
          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
            todo.completed
              ? 'bg-warm-accent border-warm-accent'
              : 'bg-transparent border-warm-border'
          }`}
        >
          {todo.completed && (
            <svg
              className="w-3 h-3 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={3}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </span>
      </button>

      <span
        className={`flex-1 break-words transition-all duration-150 ${
          todo.completed ? 'line-through opacity-40' : 'text-warm-text'
        }`}
      >
        {todo.text}
      </span>

      <button
        aria-label={`Delete task: ${todo.text}`}
        onClick={handleDeleteClick}
        disabled={isDeleting}
        className="flex-shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center text-warm-text-secondary hover:text-warm-text opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-warm-accent focus-visible:ring-offset-2 transition-opacity duration-150 disabled:cursor-not-allowed"
      >
        <span aria-hidden="true" className="text-lg leading-none">
          ×
        </span>
      </button>
    </li>
  )
}

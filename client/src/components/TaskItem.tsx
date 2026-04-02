import type { Todo } from '../types/todo'

interface TaskItemProps {
  todo: Todo
}

export function TaskItem({ todo }: TaskItemProps) {
  return (
    <li className="bg-warm-surface border border-warm-border rounded-lg px-4 py-4 min-h-14 flex items-center">
      <span className="text-warm-text break-words">{todo.text}</span>
    </li>
  )
}

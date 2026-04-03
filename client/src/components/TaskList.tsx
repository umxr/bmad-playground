import type { Todo } from '../types/todo'
import { TaskItem } from './TaskItem'
import { SkeletonLoader } from './SkeletonLoader'

interface TaskListProps {
  todos: Todo[]
  onToggle: (id: string, completed: boolean) => void
  onDelete: (id: string) => void
  pendingToggleId?: string
  showSkeleton?: boolean
}

export function TaskList({ todos, onToggle, onDelete, pendingToggleId, showSkeleton }: TaskListProps) {
  return (
    <ul role="list" aria-label={showSkeleton ? 'Loading tasks' : 'Task list'} className="flex flex-col gap-2">
      {showSkeleton ? (
        <SkeletonLoader />
      ) : (
        todos.map((todo) => (
          <TaskItem
            key={todo.id}
            todo={todo}
            onToggle={onToggle}
            onDelete={onDelete}
            isTogglePending={pendingToggleId === todo.id}
          />
        ))
      )}
    </ul>
  )
}

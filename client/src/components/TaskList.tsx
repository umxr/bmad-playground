import type { Todo } from '../types/todo'
import type { TaskError } from '../App'
import { TaskItem } from './TaskItem'
import { InlineError } from './InlineError'
import { SkeletonLoader } from './SkeletonLoader'
import React from 'react'

interface TaskListProps {
  todos: Todo[]
  onToggle: (id: string, completed: boolean) => void
  onDelete: (id: string) => void
  pendingToggleId?: string
  showSkeleton?: boolean
  taskErrors?: Map<string, TaskError>
}

export function TaskList({
  todos,
  onToggle,
  onDelete,
  pendingToggleId,
  showSkeleton,
  taskErrors,
}: TaskListProps) {
  return (
    <ul
      role="list"
      aria-label={showSkeleton ? 'Loading tasks' : 'Task list'}
      className="flex flex-col gap-2"
    >
      {showSkeleton ? (
        <SkeletonLoader />
      ) : (
        todos.map((todo) => {
          const taskError = taskErrors?.get(todo.id)
          return (
            <React.Fragment key={todo.id}>
              <TaskItem
                todo={todo}
                onToggle={onToggle}
                onDelete={onDelete}
                isTogglePending={pendingToggleId === todo.id}
                deleteError={taskError?.type === 'delete'}
              />
              {taskError && (
                <li role="none">
                  <InlineError message={taskError.message} onRetry={taskError.retry} />
                </li>
              )}
            </React.Fragment>
          )
        })
      )}
    </ul>
  )
}

import type { Todo } from '../types/todo'
import { TaskItem } from './TaskItem'

interface TaskListProps {
  todos: Todo[]
}

export function TaskList({ todos }: TaskListProps) {
  return (
    <ul role="list" aria-label="Task list" className="flex flex-col gap-2">
      {todos.map((todo) => (
        <TaskItem key={todo.id} todo={todo} />
      ))}
    </ul>
  )
}

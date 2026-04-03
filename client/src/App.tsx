import { useState, useEffect, useRef } from 'react'
import { TaskInput } from './components/TaskInput'
import { TaskList } from './components/TaskList'
import { EmptyState } from './components/EmptyState'
import { InlineError } from './components/InlineError'
import { useTodos } from './hooks/useTodos'
import { useCreateTodo } from './hooks/useCreateTodo'
import { useToggleTodo } from './hooks/useToggleTodo'
import { useDeleteTodo } from './hooks/useDeleteTodo'

function App() {
  const { data: todos = [], isLoading, error, refetch } = useTodos()
  const createTodo = useCreateTodo()
  const toggleTodo = useToggleTodo()
  const deleteTodo = useDeleteTodo()
  const [showSkeleton, setShowSkeleton] = useState(false)
  const lastAddedText = useRef('')

  useEffect(() => {
    if (!isLoading) {
      setShowSkeleton(false)
      return
    }
    const timer = setTimeout(() => setShowSkeleton(true), 100)
    return () => clearTimeout(timer)
  }, [isLoading])

  function handleAdd(text: string) {
    lastAddedText.current = text
    createTodo.mutate(text)
  }

  function handleToggle(id: string, completed: boolean) {
    toggleTodo.mutate({ id, completed })
  }

  function handleDelete(id: string) {
    deleteTodo.mutate(id)
  }

  return (
    <div className="bg-warm-bg min-h-screen">
      <main className="mx-auto max-w-[640px] px-4 sm:px-6 py-8">
        <h1 className="text-xl font-semibold text-warm-text mb-6">My Tasks</h1>
        <div className="mb-4">
          <TaskInput onAdd={handleAdd} />
        </div>
        {createTodo.error && (
          <InlineError message="Couldn't add task" onRetry={() => createTodo.mutate(lastAddedText.current)} />
        )}
        {error && (
          <InlineError message="Couldn't load tasks" onRetry={() => refetch()} />
        )}
        {!isLoading && !error && todos.length === 0 && <EmptyState />}
        <TaskList
          todos={todos}
          onToggle={handleToggle}
          onDelete={handleDelete}
          pendingToggleId={toggleTodo.isPending ? toggleTodo.variables?.id : undefined}
          showSkeleton={showSkeleton && todos.length === 0}
        />
        {toggleTodo.error && (
          <InlineError
            message="Couldn't update task"
            onRetry={() => { if (toggleTodo.variables) toggleTodo.mutate(toggleTodo.variables) }}
          />
        )}
        {deleteTodo.error && (
          <InlineError
            message="Couldn't delete task"
            onRetry={() => { if (deleteTodo.variables) deleteTodo.mutate(deleteTodo.variables) }}
          />
        )}
      </main>
    </div>
  )
}

export default App

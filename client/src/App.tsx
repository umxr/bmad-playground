import { useState, useEffect, useRef, useCallback } from 'react'
import { TaskInput } from './components/TaskInput'
import { TaskList } from './components/TaskList'
import { EmptyState } from './components/EmptyState'
import { InlineError } from './components/InlineError'
import { useTodos } from './hooks/useTodos'
import { useCreateTodo } from './hooks/useCreateTodo'
import { useToggleTodo } from './hooks/useToggleTodo'
import { useDeleteTodo } from './hooks/useDeleteTodo'

export interface TaskError {
  type: 'toggle' | 'delete'
  message: string
  retry: () => void
}

function App() {
  const { data: todos = [], isLoading, error, refetch } = useTodos()
  const createTodo = useCreateTodo()
  const toggleTodo = useToggleTodo()
  const deleteTodo = useDeleteTodo()
  const [showSkeleton, setShowSkeleton] = useState(false)
  const lastAddedText = useRef('')
  const [taskErrors, setTaskErrors] = useState<Map<string, TaskError>>(new Map())

  useEffect(() => {
    if (!isLoading) return
    const timer = setTimeout(() => setShowSkeleton(true), 100)
    return () => {
      clearTimeout(timer)
      setShowSkeleton(false)
    }
  }, [isLoading])

  const clearTaskError = useCallback((id: string) => {
    setTaskErrors((prev) => {
      if (!prev.has(id)) return prev
      const next = new Map(prev)
      next.delete(id)
      return next
    })
  }, [])

  function handleAdd(text: string) {
    lastAddedText.current = text
    createTodo.mutate(text)
  }

  function handleToggle(id: string, completed: boolean) {
    clearTaskError(id)
    toggleTodo.mutate(
      { id, completed },
      {
        onError: () => {
          setTaskErrors((prev) => {
            const next = new Map(prev)
            next.set(id, {
              type: 'toggle',
              message: "Couldn't update",
              retry: () => handleToggle(id, completed),
            })
            return next
          })
        },
      }
    )
  }

  function handleDelete(id: string) {
    clearTaskError(id)
    deleteTodo.mutate(id, {
      onError: () => {
        setTaskErrors((prev) => {
          const next = new Map(prev)
          next.set(id, {
            type: 'delete',
            message: "Couldn't delete",
            retry: () => handleDelete(id),
          })
          return next
        })
      },
    })
  }

  return (
    <div className="bg-warm-bg min-h-screen">
      <main className="mx-auto max-w-[640px] px-4 sm:px-6 py-8">
        <h1 className="text-xl font-semibold text-warm-text mb-6">My Tasks</h1>
        <div className="mb-4">
          <TaskInput onAdd={handleAdd} />
        </div>
        {createTodo.error && (
          <InlineError
            message="Couldn't add task"
            onRetry={() => createTodo.mutate(lastAddedText.current)}
          />
        )}
        {error && <InlineError message="Couldn't load tasks" onRetry={() => refetch()} />}
        {!isLoading && !error && todos.length === 0 && <EmptyState />}
        <TaskList
          todos={todos}
          onToggle={handleToggle}
          onDelete={handleDelete}
          pendingToggleId={toggleTodo.isPending ? toggleTodo.variables?.id : undefined}
          showSkeleton={showSkeleton && todos.length === 0}
          taskErrors={taskErrors}
        />
      </main>
    </div>
  )
}

export default App

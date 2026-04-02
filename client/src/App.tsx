import { TaskInput } from './components/TaskInput'
import { TaskList } from './components/TaskList'
import { useTodos } from './hooks/useTodos'
import { useCreateTodo } from './hooks/useCreateTodo'

function App() {
  const { data: todos = [] } = useTodos()
  const createTodo = useCreateTodo()

  function handleAdd(text: string) {
    createTodo.mutate(text)
  }

  return (
    <div className="bg-warm-bg min-h-screen">
      <main className="mx-auto max-w-[640px] px-4 sm:px-6 py-8">
        <h1 className="text-xl font-semibold text-warm-text mb-6">My Tasks</h1>
        <div className="mb-4">
          <TaskInput onAdd={handleAdd} />
        </div>
        <TaskList todos={todos} />
      </main>
    </div>
  )
}

export default App

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { TaskList } from './TaskList'
import type { Todo } from '../types/todo'
import type { TaskError } from '../App'

const mockTodos: Todo[] = [
  { id: '1', text: 'Buy groceries', completed: false, createdAt: '2026-04-01T10:00:00.000Z' },
  { id: '2', text: 'Fix login bug', completed: false, createdAt: '2026-04-01T09:00:00.000Z' },
]

describe('TaskList', () => {
  it('renders a TaskItem for each todo', () => {
    render(<TaskList todos={mockTodos} onToggle={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('Buy groceries')).toBeInTheDocument()
    expect(screen.getByText('Fix login bug')).toBeInTheDocument()
  })

  it('renders a ul with aria-label "Task list"', () => {
    render(<TaskList todos={mockTodos} onToggle={vi.fn()} onDelete={vi.fn()} />)
    const list = screen.getByRole('list', { name: 'Task list' })
    expect(list).toBeInTheDocument()
    expect(list.tagName).toBe('UL')
  })

  it('renders the correct number of list items', () => {
    render(<TaskList todos={mockTodos} onToggle={vi.fn()} onDelete={vi.fn()} />)
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
  })

  it('renders nothing when todos array is empty', () => {
    render(<TaskList todos={[]} onToggle={vi.fn()} onDelete={vi.fn()} />)
    const list = screen.getByRole('list', { name: 'Task list' })
    expect(list).toBeInTheDocument()
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
  })

  it('forwards onToggle handler to TaskItem', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    render(<TaskList todos={mockTodos} onToggle={onToggle} onDelete={vi.fn()} />)
    await user.click(screen.getAllByRole('checkbox')[0])
    expect(onToggle).toHaveBeenCalledWith('1', true)
  })

  it('forwards onDelete handler to TaskItem', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(<TaskList todos={mockTodos} onToggle={vi.fn()} onDelete={onDelete} />)
    await user.click(screen.getByLabelText('Delete task: Buy groceries'))
    await waitFor(() => {
      expect(onDelete).toHaveBeenCalledWith('1')
    })
  })

  it('renders skeleton loader when showSkeleton is true', () => {
    render(<TaskList todos={[]} onToggle={vi.fn()} onDelete={vi.fn()} showSkeleton />)
    const list = screen.getByRole('list', { name: 'Loading tasks' })
    expect(list).toBeInTheDocument()
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(3)
    items.forEach((item) => {
      expect(item).toHaveClass('animate-pulse')
    })
  })

  it('renders todo items when showSkeleton is false', () => {
    render(<TaskList todos={mockTodos} onToggle={vi.fn()} onDelete={vi.fn()} showSkeleton={false} />)
    expect(screen.getByRole('list', { name: 'Task list' })).toBeInTheDocument()
    expect(screen.getByText('Buy groceries')).toBeInTheDocument()
  })

  it('renders InlineError below a task when taskErrors has an entry for that task', () => {
    const taskErrors = new Map<string, TaskError>()
    taskErrors.set('1', { message: "Couldn't update", retry: vi.fn() })

    render(
      <TaskList
        todos={mockTodos}
        onToggle={vi.fn()}
        onDelete={vi.fn()}
        taskErrors={taskErrors}
      />,
    )

    const alert = screen.getByRole('alert')
    expect(alert).toBeInTheDocument()
    expect(alert.textContent).toContain("Couldn't update")
  })

  it('renders multiple InlineErrors for different tasks', () => {
    const taskErrors = new Map<string, TaskError>()
    taskErrors.set('1', { message: "Couldn't update", retry: vi.fn() })
    taskErrors.set('2', { message: "Couldn't delete", retry: vi.fn() })

    render(
      <TaskList
        todos={mockTodos}
        onToggle={vi.fn()}
        onDelete={vi.fn()}
        taskErrors={taskErrors}
      />,
    )

    const alerts = screen.getAllByRole('alert')
    expect(alerts).toHaveLength(2)
    expect(screen.getByText(/Couldn't update/)).toBeInTheDocument()
    expect(screen.getByText(/Couldn't delete/)).toBeInTheDocument()
  })

  it('calls retry callback when retry button is clicked on per-task error', async () => {
    const user = userEvent.setup()
    const retry = vi.fn()
    const taskErrors = new Map<string, TaskError>()
    taskErrors.set('1', { message: "Couldn't update", retry })

    render(
      <TaskList
        todos={mockTodos}
        onToggle={vi.fn()}
        onDelete={vi.fn()}
        taskErrors={taskErrors}
      />,
    )

    await user.click(screen.getByRole('button', { name: /retry/i }))
    // InlineError fades out then calls onRetry after 100ms
    await waitFor(() => {
      expect(retry).toHaveBeenCalledOnce()
    })
  })

  it('does not render InlineError when taskErrors is empty', () => {
    const taskErrors = new Map<string, TaskError>()

    render(
      <TaskList
        todos={mockTodos}
        onToggle={vi.fn()}
        onDelete={vi.fn()}
        taskErrors={taskErrors}
      />,
    )

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

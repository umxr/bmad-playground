import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { TaskItem } from './TaskItem'
import type { Todo } from '../types/todo'

const activeTodo: Todo = {
  id: '123',
  text: 'Buy groceries',
  completed: false,
  createdAt: '2026-04-01T10:00:00.000Z',
}

const completedTodo: Todo = {
  id: '456',
  text: 'Fix login bug',
  completed: true,
  createdAt: '2026-04-01T09:00:00.000Z',
}

const defaultProps = {
  onToggle: vi.fn(),
  onDelete: vi.fn(),
}

describe('TaskItem', () => {
  it('renders the todo text', () => {
    render(<TaskItem todo={activeTodo} {...defaultProps} />)
    expect(screen.getByText('Buy groceries')).toBeInTheDocument()
  })

  it('renders as a list item element', () => {
    render(<TaskItem todo={activeTodo} {...defaultProps} />)
    const li = screen.getByRole('listitem')
    expect(li).toBeInTheDocument()
    expect(li).toHaveTextContent('Buy groceries')
  })

  it('renders checkbox with aria-checked false for active todo', () => {
    render(<TaskItem todo={activeTodo} {...defaultProps} />)
    const checkbox = screen.getByRole('checkbox')
    expect(checkbox).toHaveAttribute('aria-checked', 'false')
  })

  it('renders checkbox with aria-checked true for completed todo', () => {
    render(<TaskItem todo={completedTodo} {...defaultProps} />)
    const checkbox = screen.getByRole('checkbox')
    expect(checkbox).toHaveAttribute('aria-checked', 'true')
  })

  it('calls onToggle(id, true) when clicking active checkbox', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    render(<TaskItem todo={activeTodo} onToggle={onToggle} onDelete={vi.fn()} />)
    await user.click(screen.getByRole('checkbox'))
    expect(onToggle).toHaveBeenCalledWith('123', true)
  })

  it('calls onToggle(id, false) when clicking completed checkbox', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    render(<TaskItem todo={completedTodo} onToggle={onToggle} onDelete={vi.fn()} />)
    await user.click(screen.getByRole('checkbox'))
    expect(onToggle).toHaveBeenCalledWith('456', false)
  })

  it('calls onDelete(id) after fade-out delay when clicking delete button', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(<TaskItem todo={activeTodo} onToggle={vi.fn()} onDelete={onDelete} />)
    await user.click(screen.getByLabelText('Delete task: Buy groceries'))
    expect(onDelete).not.toHaveBeenCalled()
    await waitFor(() => {
      expect(onDelete).toHaveBeenCalledWith('123')
    })
  })

  it('disables checkbox when isTogglePending is true', () => {
    render(<TaskItem todo={activeTodo} onToggle={vi.fn()} onDelete={vi.fn()} isTogglePending />)
    expect(screen.getByRole('checkbox')).toBeDisabled()
  })

  it('disables delete button after clicking it', async () => {
    const user = userEvent.setup()
    render(<TaskItem todo={activeTodo} onToggle={vi.fn()} onDelete={vi.fn()} />)
    const deleteBtn = screen.getByLabelText('Delete task: Buy groceries')
    await user.click(deleteBtn)
    expect(deleteBtn).toBeDisabled()
  })

  it('applies strikethrough and opacity for completed todo', () => {
    render(<TaskItem todo={completedTodo} {...defaultProps} />)
    const text = screen.getByText('Fix login bug')
    expect(text).toHaveClass('line-through')
    expect(text).toHaveClass('opacity-40')
  })

  it('does not apply strikethrough for active todo', () => {
    render(<TaskItem todo={activeTodo} {...defaultProps} />)
    const text = screen.getByText('Buy groceries')
    expect(text).not.toHaveClass('line-through')
    expect(text).not.toHaveClass('opacity-40')
  })

  it('delete button has correct aria-label', () => {
    render(<TaskItem todo={activeTodo} {...defaultProps} />)
    expect(screen.getByLabelText('Delete task: Buy groceries')).toBeInTheDocument()
  })

  it('checkbox has descriptive aria-label for active todo', () => {
    render(<TaskItem todo={activeTodo} {...defaultProps} />)
    expect(screen.getByLabelText('Mark "Buy groceries" as complete')).toBeInTheDocument()
  })

  it('checkbox has descriptive aria-label for completed todo', () => {
    render(<TaskItem todo={completedTodo} {...defaultProps} />)
    expect(screen.getByLabelText('Mark "Fix login bug" as incomplete')).toBeInTheDocument()
  })
})

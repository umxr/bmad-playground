import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { TaskList } from './TaskList'
import type { Todo } from '../types/todo'

const mockTodos: Todo[] = [
  { id: '1', text: 'Buy groceries', completed: false, createdAt: '2026-04-01T10:00:00.000Z' },
  { id: '2', text: 'Fix login bug', completed: false, createdAt: '2026-04-01T09:00:00.000Z' },
]

describe('TaskList', () => {
  it('renders a TaskItem for each todo', () => {
    render(<TaskList todos={mockTodos} />)
    expect(screen.getByText('Buy groceries')).toBeInTheDocument()
    expect(screen.getByText('Fix login bug')).toBeInTheDocument()
  })

  it('renders a ul with aria-label "Task list"', () => {
    render(<TaskList todos={mockTodos} />)
    const list = screen.getByRole('list', { name: 'Task list' })
    expect(list).toBeInTheDocument()
    expect(list.tagName).toBe('UL')
  })

  it('renders the correct number of list items', () => {
    render(<TaskList todos={mockTodos} />)
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
  })

  it('renders nothing when todos array is empty', () => {
    render(<TaskList todos={[]} />)
    const list = screen.getByRole('list', { name: 'Task list' })
    expect(list).toBeInTheDocument()
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
  })
})

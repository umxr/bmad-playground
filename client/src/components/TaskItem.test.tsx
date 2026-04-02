import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { TaskItem } from './TaskItem'
import type { Todo } from '../types/todo'

const mockTodo: Todo = {
  id: '123',
  text: 'Buy groceries',
  completed: false,
  createdAt: '2026-04-01T10:00:00.000Z',
}

describe('TaskItem', () => {
  it('renders the todo text', () => {
    render(<TaskItem todo={mockTodo} />)
    expect(screen.getByText('Buy groceries')).toBeInTheDocument()
  })

  it('renders as a list item element', () => {
    render(<TaskItem todo={mockTodo} />)
    const li = screen.getByRole('listitem')
    expect(li).toBeInTheDocument()
    expect(li).toHaveTextContent('Buy groceries')
  })
})

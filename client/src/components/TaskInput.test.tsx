import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { TaskInput } from './TaskInput'

describe('TaskInput', () => {
  it('renders with placeholder "What needs to be done?"', () => {
    render(<TaskInput onAdd={vi.fn()} />)
    expect(screen.getByPlaceholderText('What needs to be done?')).toBeInTheDocument()
  })

  it('has aria-label "Add a new task"', () => {
    render(<TaskInput onAdd={vi.fn()} />)
    expect(screen.getByLabelText('Add a new task')).toBeInTheDocument()
  })

  it('calls onAdd with trimmed text on Enter', async () => {
    const onAdd = vi.fn()
    const user = userEvent.setup()
    render(<TaskInput onAdd={onAdd} />)

    const input = screen.getByPlaceholderText('What needs to be done?')
    await user.type(input, '  Fix login bug  {Enter}')
    expect(onAdd).toHaveBeenCalledWith('Fix login bug')
  })

  it('does NOT call onAdd on Enter with empty input', async () => {
    const onAdd = vi.fn()
    const user = userEvent.setup()
    render(<TaskInput onAdd={onAdd} />)

    const input = screen.getByPlaceholderText('What needs to be done?')
    await user.click(input)
    await user.keyboard('{Enter}')
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('does NOT call onAdd on Enter with whitespace-only input', async () => {
    const onAdd = vi.fn()
    const user = userEvent.setup()
    render(<TaskInput onAdd={onAdd} />)

    const input = screen.getByPlaceholderText('What needs to be done?')
    await user.type(input, '   {Enter}')
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('clears input after successful submit', async () => {
    const onAdd = vi.fn()
    const user = userEvent.setup()
    render(<TaskInput onAdd={onAdd} />)

    const input = screen.getByPlaceholderText('What needs to be done?')
    await user.type(input, 'Buy milk{Enter}')
    expect(input).toHaveValue('')
  })
})

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { InlineError } from './InlineError'

describe('InlineError', () => {
  it('renders the error message', () => {
    render(<InlineError message="Couldn't load tasks" onRetry={vi.fn()} />)
    expect(screen.getByText(/Couldn't load tasks/)).toBeInTheDocument()
  })

  it('renders with role="alert" for screen reader announcement', () => {
    render(<InlineError message="Couldn't load tasks" onRetry={vi.fn()} />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('renders an underlined retry button with type="button"', () => {
    render(<InlineError message="Couldn't load tasks" onRetry={vi.fn()} />)
    const retryBtn = screen.getByRole('button', { name: /retry/i })
    expect(retryBtn).toBeInTheDocument()
    expect(retryBtn).toHaveClass('underline')
    expect(retryBtn).toHaveAttribute('type', 'button')
  })

  it('calls onRetry after fade-out delay when retry button is clicked', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(<InlineError message="Couldn't load tasks" onRetry={onRetry} />)
    await user.click(screen.getByRole('button', { name: /retry/i }))
    expect(onRetry).not.toHaveBeenCalled()
    await waitFor(() => {
      expect(onRetry).toHaveBeenCalledOnce()
    })
  })

  it('displays error text in warm-error color at text-sm size', () => {
    render(<InlineError message="Couldn't load tasks" onRetry={vi.fn()} />)
    const alert = screen.getByRole('alert')
    expect(alert).toHaveClass('text-warm-error')
    expect(alert).toHaveClass('text-sm')
  })

  it('retry button has focus-visible ring styles', () => {
    render(<InlineError message="Couldn't load tasks" onRetry={vi.fn()} />)
    const retryBtn = screen.getByRole('button', { name: /retry/i })
    expect(retryBtn).toHaveClass('focus-visible:ring-2')
  })

  it('mounts with opacity-0 for fade-in transition', () => {
    render(<InlineError message="Couldn't load tasks" onRetry={vi.fn()} />)
    const alert = screen.getByRole('alert')
    expect(alert).toHaveClass('opacity-0')
  })

  it('retry button meets 44x44px minimum touch target size', () => {
    render(<InlineError message="Couldn't load tasks" onRetry={vi.fn()} />)
    const retryBtn = screen.getByRole('button', { name: /retry/i })
    expect(retryBtn).toHaveClass('min-h-[44px]')
    expect(retryBtn).toHaveClass('min-w-[44px]')
  })

  it('retry button has active state for tap feedback', () => {
    render(<InlineError message="Couldn't load tasks" onRetry={vi.fn()} />)
    const retryBtn = screen.getByRole('button', { name: /retry/i })
    expect(retryBtn.className).toContain('active:opacity-70')
  })
})

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import App from './App'

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
}

function renderApp() {
  const queryClient = createTestQueryClient()
  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>,
  )
}

const mockTodos = [
  { id: '1', text: 'Buy groceries', completed: false, createdAt: '2026-04-01T10:00:00.000Z' },
  { id: '2', text: 'Fix login bug', completed: true, createdAt: '2026-04-01T09:00:00.000Z' },
]

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([]),
    }),
  )
})

afterEach(() => {
  vi.useRealTimers()
})

describe('App', () => {
  it('renders heading', async () => {
    renderApp()
    expect(screen.getByText('My Tasks')).toBeInTheDocument()
  })

  it('renders task input', () => {
    renderApp()
    expect(screen.getByPlaceholderText('What needs to be done?')).toBeInTheDocument()
  })

  it('renders task list', () => {
    renderApp()
    expect(screen.getByRole('list')).toBeInTheDocument()
  })

  it('shows EmptyState when todos are empty and not loading', async () => {
    renderApp()
    await waitFor(() => {
      expect(screen.queryByText(/Couldn't load tasks/)).not.toBeInTheDocument()
    })
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
  })

  it('does not show skeleton when fetch resolves within 100ms', async () => {
    renderApp()
    await waitFor(() => {
      expect(screen.queryAllByRole('listitem')).toHaveLength(0)
    })
    const items = screen.queryAllByRole('listitem')
    items.forEach((item) => {
      expect(item).not.toHaveClass('animate-pulse')
    })
  })

  it('shows skeleton when fetch takes longer than 100ms', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockReturnValue(new Promise(() => {})),
    )
    renderApp()
    vi.advanceTimersByTime(150)
    await waitFor(() => {
      const items = screen.getAllByRole('listitem')
      expect(items.length).toBe(3)
      items.forEach((item) => {
        expect(item).toHaveClass('animate-pulse')
      })
    })
  })

  it('shows InlineError when fetch fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: 'Server error' }),
      }),
    )
    renderApp()
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
      expect(screen.getByText(/Couldn't load tasks/)).toBeInTheDocument()
    })
  })

  it('shows retry button in InlineError on fetch failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: 'Server error' }),
      }),
    )
    renderApp()
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument()
    })
  })

  it('renders task list when todos exist', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve([
            { id: '1', text: 'Test task', completed: false, createdAt: '2026-04-01T10:00:00.000Z' },
          ]),
      }),
    )
    renderApp()
    await waitFor(() => {
      expect(screen.getByText('Test task')).toBeInTheDocument()
    })
  })
})

describe('Per-task error display', () => {
  it('shows InlineError below task when toggle fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        if (init?.method === 'PATCH') {
          return Promise.resolve({
            ok: false,
            json: () => Promise.resolve({ error: 'Network error' }),
          })
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTodos),
        })
      }),
    )

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderApp()

    await waitFor(() => {
      expect(screen.getByText('Buy groceries')).toBeInTheDocument()
    })

    await user.click(screen.getAllByRole('checkbox')[0])

    await waitFor(() => {
      expect(screen.getByText(/Couldn't update/)).toBeInTheDocument()
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })

  it('shows InlineError below task when delete fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        if (init?.method === 'DELETE') {
          return Promise.resolve({
            ok: false,
            json: () => Promise.resolve({ error: 'Delete failed' }),
          })
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTodos),
        })
      }),
    )

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderApp()

    await waitFor(() => {
      expect(screen.getByText('Buy groceries')).toBeInTheDocument()
    })

    await user.click(screen.getByLabelText('Delete task: Buy groceries'))

    await waitFor(() => {
      expect(screen.getByText(/Couldn't delete/)).toBeInTheDocument()
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })

  it('shows multiple per-task errors simultaneously', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        if (init?.method === 'PATCH') {
          return Promise.resolve({
            ok: false,
            json: () => Promise.resolve({ error: 'Toggle failed' }),
          })
        }
        if (init?.method === 'DELETE') {
          return Promise.resolve({
            ok: false,
            json: () => Promise.resolve({ error: 'Delete failed' }),
          })
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTodos),
        })
      }),
    )

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderApp()

    await waitFor(() => {
      expect(screen.getByText('Buy groceries')).toBeInTheDocument()
    })

    // Toggle first task
    await user.click(screen.getAllByRole('checkbox')[0])

    await waitFor(() => {
      expect(screen.getByText(/Couldn't update/)).toBeInTheDocument()
    })

    // Delete second task
    await user.click(screen.getByLabelText('Delete task: Fix login bug'))

    await waitFor(() => {
      const alerts = screen.getAllByRole('alert')
      expect(alerts.length).toBeGreaterThanOrEqual(2)
      expect(screen.getByText(/Couldn't update/)).toBeInTheDocument()
      expect(screen.getByText(/Couldn't delete/)).toBeInTheDocument()
    })
  })

  it('clears per-task error on successful retry', async () => {
    let patchCallCount = 0
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        if (init?.method === 'PATCH') {
          patchCallCount++
          if (patchCallCount === 1) {
            return Promise.resolve({
              ok: false,
              json: () => Promise.resolve({ error: 'Toggle failed' }),
            })
          }
          // Second attempt succeeds
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ ...mockTodos[0], completed: true }),
          })
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTodos),
        })
      }),
    )

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderApp()

    await waitFor(() => {
      expect(screen.getByText('Buy groceries')).toBeInTheDocument()
    })

    // Toggle — first attempt fails
    await user.click(screen.getAllByRole('checkbox')[0])

    await waitFor(() => {
      expect(screen.getByText(/Couldn't update/)).toBeInTheDocument()
    })

    // Click retry
    await user.click(screen.getByRole('button', { name: /retry/i }))

    // After retry, error should clear (retry callback clears the taskError)
    await waitFor(() => {
      expect(screen.queryByText(/Couldn't update/)).not.toBeInTheDocument()
    })
  })
})

describe('Keyboard tab order', () => {
  it('moves focus through input, checkbox, delete for each task', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockTodos),
      }),
    )

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderApp()

    await waitFor(() => {
      expect(screen.getByText('Buy groceries')).toBeInTheDocument()
    })

    const input = screen.getByPlaceholderText('What needs to be done?')
    input.focus()
    expect(document.activeElement).toBe(input)

    // Tab to first task checkbox
    await user.tab()
    expect(document.activeElement).toBe(screen.getAllByRole('checkbox')[0])

    // Tab to first task delete
    await user.tab()
    expect(document.activeElement).toBe(screen.getByLabelText('Delete task: Buy groceries'))

    // Tab to second task checkbox
    await user.tab()
    expect(document.activeElement).toBe(screen.getAllByRole('checkbox')[1])

    // Tab to second task delete
    await user.tab()
    expect(document.activeElement).toBe(screen.getByLabelText('Delete task: Fix login bug'))
  })
})

describe('TaskList per-task error rendering', () => {
  it('renders InlineError below the correct TaskItem', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        if (init?.method === 'PATCH') {
          return Promise.resolve({
            ok: false,
            json: () => Promise.resolve({ error: 'Toggle failed' }),
          })
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTodos),
        })
      }),
    )

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderApp()

    await waitFor(() => {
      expect(screen.getByText('Buy groceries')).toBeInTheDocument()
    })

    await user.click(screen.getAllByRole('checkbox')[0])

    await waitFor(() => {
      // The error should exist within the task list
      const alert = screen.getByRole('alert')
      expect(alert).toBeInTheDocument()
      expect(alert.textContent).toContain("Couldn't update")
      // The alert should be inside the task list (ul), not outside it
      const taskList = screen.getByRole('list', { name: 'Task list' })
      expect(taskList.contains(alert)).toBe(true)
    })
  })
})

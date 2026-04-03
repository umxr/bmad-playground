import { render, screen, waitFor } from '@testing-library/react'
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
    // EmptyState is a spacer div — verify no skeleton and no task items
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
  })

  it('does not show skeleton when fetch resolves within 100ms', async () => {
    renderApp()
    // Don't advance past 100ms — fetch resolves immediately (mocked)
    await waitFor(() => {
      expect(screen.queryAllByRole('listitem')).toHaveLength(0)
    })
    // No skeleton items should have appeared
    const items = screen.queryAllByRole('listitem')
    items.forEach((item) => {
      expect(item).not.toHaveClass('animate-pulse')
    })
  })

  it('shows skeleton when fetch takes longer than 100ms', async () => {
    // Make fetch hang
    vi.stubGlobal(
      'fetch',
      vi.fn().mockReturnValue(new Promise(() => {})),
    )
    renderApp()
    // Advance past the 100ms threshold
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

import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { EmptyState } from './EmptyState'

describe('EmptyState', () => {
  it('renders without crashing', () => {
    render(<EmptyState />)
  })

  it('contains no interactive elements', () => {
    render(<EmptyState />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.queryAllByRole('link')).toHaveLength(0)
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
  })

  it('contains no images or icons', () => {
    render(<EmptyState />)
    expect(screen.queryAllByRole('img')).toHaveLength(0)
  })
})

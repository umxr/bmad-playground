import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { SkeletonLoader } from './SkeletonLoader'

describe('SkeletonLoader', () => {
  it('renders 3 skeleton items', () => {
    render(<SkeletonLoader />)
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(3)
  })

  it('each skeleton item has animate-pulse class', () => {
    render(<SkeletonLoader />)
    const items = screen.getAllByRole('listitem')
    items.forEach((item) => {
      expect(item).toHaveClass('animate-pulse')
    })
  })

  it('each skeleton item matches TaskItem dimensions', () => {
    render(<SkeletonLoader />)
    const items = screen.getAllByRole('listitem')
    items.forEach((item) => {
      expect(item).toHaveClass('rounded-lg')
      expect(item).toHaveClass('min-h-14')
    })
  })

  it('renders as list items (for use inside ul)', () => {
    render(
      <ul>
        <SkeletonLoader />
      </ul>,
    )
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(3)
  })
})

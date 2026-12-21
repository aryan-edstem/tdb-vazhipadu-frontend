import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button, Card, EmptyState, ErrorState, LoadingState, PageHeader } from '.'

describe('Button', () => {
  it('is a non-submitting button by default and passes clicks through', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Add</Button>)
    const button = screen.getByRole('button', { name: 'Add' })
    expect(button).toHaveAttribute('type', 'button')
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('supports variants, sizes and submit buttons', () => {
    render(
      <Button type="submit" variant="danger" size="sm" className="w-full">
        Cancel order
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Cancel order' })
    expect(button).toHaveAttribute('type', 'submit')
    expect(button).toHaveClass('bg-red-700', 'min-h-9', 'w-full')
  })
})

describe('states', () => {
  it('announces loading', () => {
    render(<LoadingState label="Loading offerings…" />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading offerings…')
  })

  it('shows an error with a retry action', async () => {
    const onRetry = vi.fn()
    render(<ErrorState title="Could not load" message="Network error" onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Could not loadNetwork error')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('shows an error without a retry action', () => {
    render(<ErrorState title="Something went wrong" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows an empty state with optional detail', () => {
    const { rerender } = render(<EmptyState title="No offerings match">Try another name.</EmptyState>)
    expect(screen.getByText('Try another name.')).toBeInTheDocument()
    rerender(<EmptyState title="Nothing here" />)
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
  })
})

describe('layout', () => {
  it('renders a page header with description and actions, and a card', () => {
    render(
      <Card data-testid="card">
        <PageHeader id="h" title="Orders" description="Look up orders." actions={<Button>Export</Button>} />
      </Card>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toHaveAttribute('id', 'h')
    expect(screen.getByText('Look up orders.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument()
    expect(screen.getByTestId('card')).toHaveClass('rounded-xl')
  })
})

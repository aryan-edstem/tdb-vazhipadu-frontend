import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '../App'
import { createMockApi } from '../api'
import { createTestApi, renderWithProviders } from '../test/render'

/** A mock API whose calls fail while `state.fail` is true — for error and retry tests. */
function flakyApi(state: { fail: boolean }) {
  return createMockApi({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0.5, random: () => (state.fail ? 0 : 0.99) })
}

async function pickTemple(user: ReturnType<typeof renderWithProviders>['user'], name: RegExp) {
  await user.click(await screen.findByRole('radio', { name }))
  return screen.findByRole('list', { name: 'Offerings' })
}

describe('Booking page — offerings list', () => {
  it('asks for a temple, then lists its offerings with prices', async () => {
    const { user } = renderWithProviders(<App />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading temples…')
    expect(await screen.findByText('Choose a temple to see its offerings.')).toBeInTheDocument()

    const list = await pickTemple(user, /Ettumanoor Mahadeva Temple/)
    expect(screen.getByRole('heading', { name: 'Offerings at Ettumanoor Mahadeva Temple' })).toBeInTheDocument()
    const pushpanjali = within(list).getByRole('heading', { name: 'Pushpanjali' }).closest('li')!
    expect(pushpanjali).toHaveTextContent('Price: ₹30')
    expect(within(list).getAllByRole('listitem')).toHaveLength(8)
  })

  it('shows a loading state while offerings load', async () => {
    const { user } = renderWithProviders(<App />, { api: createTestApi({ minDelayMs: 50, maxDelayMs: 50 }) })
    await user.click(await screen.findByRole('radio', { name: /Vaikom/ }))
    expect(screen.getByRole('status')).toHaveTextContent('Loading offerings for Vaikom Mahadeva Temple…')
    expect(await screen.findByRole('list', { name: 'Offerings' })).toBeInTheDocument()
  })

  it('does not offer inactive offerings for booking', async () => {
    const { user } = renderWithProviders(<App />)
    const list = await pickTemple(user, /Ettumanoor/)
    expect(within(list).queryByText('Bhagavathi Seva')).not.toBeInTheDocument()
    expect(within(list).queryByText('Thrimadhuram')).not.toBeInTheDocument()
  })

  it('typing "push" shows Pushpanjali and hides offerings that don’t match', async () => {
    const { user } = renderWithProviders(<App />)
    const list = await pickTemple(user, /Ettumanoor/)
    await user.type(screen.getByLabelText('Search offerings'), 'push')

    expect(within(list).getByRole('heading', { name: 'Pushpanjali' })).toBeInTheDocument()
    expect(within(list).getAllByRole('listitem')).toHaveLength(1)
    expect(within(list).queryByText('Archana')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('1 offering')
  })

  it('matches anywhere in the name, ignoring case', async () => {
    const { user } = renderWithProviders(<App />)
    const list = await pickTemple(user, /Vaikom/)
    await user.type(screen.getByLabelText('Search offerings'), 'PUSH')
    expect(within(list).getAllByRole('heading').map((h) => h.textContent)).toEqual([
      'Pushpanjali',
      'Shatru Samhara Pushpanjali',
    ])
    expect(screen.getByRole('status')).toHaveTextContent('2 offerings')
  })

  it('says when nothing matches, and the search can be cleared', async () => {
    const { user } = renderWithProviders(<App />)
    await pickTemple(user, /Ettumanoor/)
    const search = screen.getByLabelText('Search offerings')
    await user.type(search, 'xyz')

    expect(screen.queryByRole('list', { name: 'Offerings' })).not.toBeInTheDocument()
    expect(screen.getByText('No offerings match “xyz”.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(search).toHaveValue('')
    expect(within(screen.getByRole('list', { name: 'Offerings' })).getAllByRole('listitem')).toHaveLength(8)
  })

  it('starts a fresh search when another temple is picked', async () => {
    const { user } = renderWithProviders(<App />)
    await pickTemple(user, /Ettumanoor/)
    await user.type(screen.getByLabelText('Search offerings'), 'push')
    await user.click(screen.getByRole('radio', { name: /Ambalappuzha/ }))
    expect(await screen.findByRole('heading', { name: 'Offerings at Ambalappuzha Sree Krishna Temple' })).toBeInTheDocument()
    expect(screen.getByLabelText('Search offerings')).toHaveValue('')
  })

  it('shows an error with a way to try again when offerings fail to load', async () => {
    const state = { fail: false }
    const { user } = renderWithProviders(<App />, { api: flakyApi(state) })
    const radio = await screen.findByRole('radio', { name: /Ettumanoor/ })

    state.fail = true
    await user.click(radio)
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent("We couldn't load the offerings.")
    expect(alert).toHaveTextContent('Could not reach the server. Please try again.')

    state.fail = false
    await user.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: 'Pushpanjali' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows an error with a way to try again when temples fail to load', async () => {
    const state = { fail: true }
    const { user } = renderWithProviders(<App />, { api: flakyApi(state) })
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent("We couldn't load the temples.")

    state.fail = false
    await user.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('radio', { name: /Vaikom/ })).toBeInTheDocument()
  })

  it('keeps the chosen temple in the URL, so a refresh shows the same temple', async () => {
    renderWithProviders(<App />, { route: '/?temple=vaikom' })
    expect(await screen.findByRole('radio', { name: /Vaikom/ })).toBeChecked()
    expect(await screen.findByRole('heading', { name: 'Ksheeradhara' })).toBeInTheDocument()
  })

  it('ignores an unknown temple in the URL', async () => {
    renderWithProviders(<App />, { route: '/?temple=nowhere' })
    expect(await screen.findByText('Choose a temple to see its offerings.')).toBeInTheDocument()
    expect(screen.getAllByRole('radio').every((r) => !(r as HTMLInputElement).checked)).toBe(true)
  })

  it('explains when a temple has nothing bookable', async () => {
    const api = createTestApi({
      seed: {
        temples: [{ id: 'small', name: 'Small Shrine', location: 'Village' }],
        offerings: [{ id: 'small-archana', templeId: 'small', name: 'Archana', price: 50, active: false }],
        orders: [],
      },
    })
    const { user } = renderWithProviders(<App />, { api })
    await user.click(await screen.findByRole('radio', { name: /Small Shrine/ }))
    expect(await screen.findByText('No offerings can be booked at this temple right now.')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Offerings' })).not.toBeInTheDocument()
  })
})

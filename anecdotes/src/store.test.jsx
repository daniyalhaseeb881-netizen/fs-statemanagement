import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'

vi.mock('./services/anecdotes', () => ({
  default: {
    getAll: vi.fn(),
    createNew: vi.fn(),
    updateVote: vi.fn(),
    remove: vi.fn(),
  },
}))

import anecdoteService from './services/anecdotes'
import useAnecdoteStore from './store'
import AnecdoteList from './components/AnecdoteList'

beforeEach(() => {
  useAnecdoteStore.setState({
    anecdotes: [],
    filter: '',
    notification: null,
  })
  vi.clearAllMocks()
})

afterEach(() => {
  cleanup()
})

describe('Anecdotes store and components', () => {
  it('initializes state with anecdotes from backend', async () => {
    const mockAnecdotes = [
      { id: '1', content: 'First anecdote', votes: 2 },
      { id: '2', content: 'Second anecdote', votes: 5 },
    ]
    anecdoteService.getAll.mockResolvedValue(mockAnecdotes)

    await useAnecdoteStore.getState().actions.initializeAnecdotes()

    expect(useAnecdoteStore.getState().anecdotes).toEqual(mockAnecdotes)
  })

  it('AnecdoteList receives anecdotes sorted by votes', () => {
    useAnecdoteStore.setState({
      anecdotes: [
        { id: '1', content: 'Low votes anecdote', votes: 1 },
        { id: '2', content: 'High votes anecdote', votes: 5 },
      ],
    })

    const { container } = render(<AnecdoteList />)
    const text = container.textContent

    expect(text.indexOf('High votes anecdote')).toBeLessThan(
      text.indexOf('Low votes anecdote')
    )
  })

  it('AnecdoteList receives filtered anecdotes', () => {
    useAnecdoteStore.setState({
      anecdotes: [
        { id: '1', content: 'React is great', votes: 3 },
        { id: '2', content: 'Zustand is simple', votes: 4 },
      ],
      filter: 'Zustand',
    })

    render(<AnecdoteList />)

    expect(screen.getByText('Zustand is simple')).toBeDefined()
    expect(screen.queryByText('React is great')).toBeNull()
  })

  it('voting increases the number of votes for an anecdote', async () => {
    const anecdote = { id: '1', content: 'Vote for me', votes: 2 }
    useAnecdoteStore.setState({ anecdotes: [anecdote] })
    anecdoteService.updateVote.mockResolvedValue({ ...anecdote, votes: 3 })

    await useAnecdoteStore.getState().actions.voteAnecdote(anecdote)

    expect(useAnecdoteStore.getState().anecdotes[0].votes).toBe(3)
  })
})
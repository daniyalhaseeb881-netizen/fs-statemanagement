import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import anecdoteService from './services/anecdotes'

let timeoutId = null

const useAnecdoteStore = create((set, get) => ({
  anecdotes: [],
  filter: '',
  notification: null,
  actions: {
    notify: (message, seconds = 5) => {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
      set({ notification: message })
      timeoutId = setTimeout(() => {
        set({ notification: null })
      }, seconds * 1000)
    },
    initializeAnecdotes: async () => {
      const anecdotes = await anecdoteService.getAll()
      set({ anecdotes })
    },
    addAnecdote: async (content) => {
      const created = await anecdoteService.createNew(content)
      set((state) => ({ anecdotes: state.anecdotes.concat(created) }))
      get().actions.notify(`you created '${created.content}'`, 5)
    },
    voteAnecdote: async (anecdote) => {
      const current =
        get().anecdotes.find((a) => a.id === anecdote.id) || anecdote
      set((state) => ({
        anecdotes: state.anecdotes.map((a) =>
          a.id !== current.id ? a : { ...a, votes: a.votes + 1 }
        ),
      }))
      get().actions.notify(`you voted '${current.content}'`, 5)
      const updated = await anecdoteService.updateVote(current)
      set((state) => ({
        anecdotes: state.anecdotes.map((a) =>
          a.id !== updated.id
            ? a
            : { ...a, votes: Math.max(a.votes, updated.votes) }
        ),
      }))
    },
    deleteAnecdote: async (anecdote) => {
      await anecdoteService.remove(anecdote.id)
      set((state) => ({
        anecdotes: state.anecdotes.filter((a) => a.id !== anecdote.id),
      }))
      get().actions.notify(`you deleted '${anecdote.content}'`, 5)
    },
    setFilter: (filter) => set({ filter }),
  },
}))

export const useAnecdotes = () =>
  useAnecdoteStore(
    useShallow((state) =>
      state.anecdotes
        .filter((a) =>
          a.content.toLowerCase().includes(state.filter.toLowerCase())
        )
        .sort((a, b) => b.votes - a.votes)
    )
  )

export const useNotification = () =>
  useAnecdoteStore((state) => state.notification)

export const useAnecdoteActions = () =>
  useAnecdoteStore((state) => state.actions)
export default useAnecdoteStore
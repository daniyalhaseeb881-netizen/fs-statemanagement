import { useAnecdoteActions } from '../store'

const Filter = () => {
  const { setFilter } = useAnecdoteActions()

  const style = {
    marginBottom: 10,
  }

  return (
    <div style={style}>
      filter{' '}
      <input
        data-testid="filter"
        onChange={(event) => setFilter(event.target.value)}
      />
    </div>
  )
}

export default Filter
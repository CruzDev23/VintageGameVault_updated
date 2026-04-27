import { useState } from 'react'
import './FilterBar.css'

const platforms = [
  'NES',
  'SNES',
  'N64',
  'Genesis',
  'PS1',
  'GameBoy',
  'Master System',
  'Dreamcast',
  'Game Gear',
  'Saturn',
]

const genres = [
  'Action',
  'Adventure',
  'RPG',
  'Shooter',
  'Sports',
  'Strategy',
  'Platformer',
  'Puzzle',
  'Racing',
  'Fighting',
]

const FilterBar = ({ onFilterChange }) => {
  const [search, setSearch] = useState('')
  const [platform, setPlatform] = useState('')
  const [genre, setGenre] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  const submitFilters = (event) => {
    event.preventDefault()

    onFilterChange({
      search,
      platform,
      genre,
      minPrice,
      maxPrice,
    })
  }

  const resetFilters = () => {
    setSearch('')
    setPlatform('')
    setGenre('')
    setMinPrice('')
    setMaxPrice('')

    onFilterChange({
      search: '',
      platform: '',
      genre: '',
      minPrice: '',
      maxPrice: '',
    })
  }

  return (
    <form className="filter-bar" onSubmit={submitFilters}>
      <input
        className="filter-bar__input"
        type="text"
        placeholder="Search by title"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <select
        className="filter-bar__select"
        value={platform}
        onChange={(event) => setPlatform(event.target.value)}
      >
        <option value="">All platforms</option>
        {platforms.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <select
        className="filter-bar__select"
        value={genre}
        onChange={(event) => setGenre(event.target.value)}
      >
        <option value="">All genres</option>
        {genres.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <input
        className="filter-bar__input"
        type="number"
        min="0"
        placeholder="Min price"
        value={minPrice}
        onChange={(event) => setMinPrice(event.target.value)}
      />

      <input
        className="filter-bar__input"
        type="number"
        min="0"
        placeholder="Max price"
        value={maxPrice}
        onChange={(event) => setMaxPrice(event.target.value)}
      />

      <button className="filter-bar__button" type="submit">Apply</button>
      <button className="filter-bar__button filter-bar__button--clear" type="button" onClick={resetFilters}>
        Clear
      </button>
    </form>
  )
}

export default FilterBar
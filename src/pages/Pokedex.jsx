import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, X, Loader } from 'lucide-react'
import usePokeAPI from '../hooks/usePokeAPI'
import PokemonCard from '../components/Pokedex/PokemonCard'
import Pagination from '../components/Pokedex/Pagination'
import { getPokemonTypes } from '../services/pokeAPI'

const Pokedex = () => {
  const { 
    pokemonList, 
    loading, 
    error, 
    pagination, 
    fetchPokemonList, 
    searchPokemonByName,
    nextPage,
    previousPage,
    goToPage,
    changeItemsPerPage
  } = usePokeAPI()
  
  const [searchTerm, setSearchTerm] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [types, setTypes] = useState([])
  const [selectedType, setSelectedType] = useState('')
  const [sortOption, setSortOption] = useState('id_asc')
  const [typesLoading, setTypesLoading] = useState(true)
  
  // Fetch Pokemon types for filter
  useEffect(() => {
    const fetchTypes = async () => {
      try {
        setTypesLoading(true)
        const typesData = await getPokemonTypes()
        setTypes(typesData)
      } catch (error) {
        console.error('Error fetching Pokemon types:', error)
      } finally {
        setTypesLoading(false)
      }
    }
    
    fetchTypes()
  }, [])
  
  // Handle search
  const handleSearch = (e) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      searchPokemonByName(searchTerm)
    } else {
      fetchPokemonList() // Reset to default list if search is empty
    }
  }
  
  // Clear search
  const clearSearch = () => {
    setSearchTerm('')
    fetchPokemonList()
  }
  
  // Filter by type
  const handleTypeFilter = (type) => {
    setSelectedType(type)
    // In a real implementation, we would call an API endpoint to filter by type
    // For simplicity, we'll just fetch all Pokemon and filter on the client side
    if (type) {
      fetchPokemonList(1000, 0).then(() => {
        // The filtering will be done when rendering
      })
    } else {
      fetchPokemonList() // Reset to default list if filter is cleared
    }
  }
  
  // Handle sort change
  const handleSortChange = (e) => {
    setSortOption(e.target.value)
  }
  
  // Sort Pokemon list
  const sortPokemonList = (list) => {
    return [...list].sort((a, b) => {
      switch (sortOption) {
        case 'id_asc':
          return a.id - b.id
        case 'id_desc':
          return b.id - a.id
        case 'name_asc':
          return a.name.localeCompare(b.name)
        case 'name_desc':
          return b.name.localeCompare(a.name)
        default:
          return a.id - b.id
      }
    })
  }
  
  // Filter and sort Pokemon list
  const filteredAndSortedList = sortPokemonList(
    selectedType 
      ? pokemonList.filter(pokemon => 
          pokemon.types.some(type => type.type.name === selectedType)
        )
      : pokemonList
  )

  // Toggle filters
  const toggleFilters = () => {
    setShowFilters(!showFilters)
  }
  
  return (
    <div className="text-white">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 neon-text">Pokédex</h1>
        
        {/* Search and Filter Bar */}
        <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearch} className="flex-1 flex">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search Pokémon by name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full py-2 px-4 pr-10 rounded-l-md bg-purple-900 border border-purple-700 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="bg-pink-600 hover:bg-pink-700 px-3 sm:px-4 rounded-r-md flex items-center"
            >
              <Search size={20} />
            </button>
          </form>
          
          <button
            onClick={toggleFilters}
            className="flex items-center justify-center px-3 sm:px-4 py-2 bg-purple-900 hover:bg-purple-800 rounded-md neon-border-secondary text-sm"
          >
            <Filter size={18} className="mr-2" />
            Filters
          </button>
        </div>
        
        {/* Filters Panel */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 sm:mb-6 p-3 sm:p-4 bg-purple-900 bg-opacity-70 rounded-md"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-base sm:text-lg font-semibold mb-2">Type</h3>
                {typesLoading ? (
                  <div className="flex items-center">
                    <Loader size={16} className="animate-spin mr-2" />
                    <span className="text-sm">Loading types...</span>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleTypeFilter('')}
                      className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm ${
                        selectedType === '' ? 'bg-cyan-500 text-black' : 'bg-purple-800'
                      }`}
                    >
                      All
                    </button>
                    {types.map(type => (
                      <button
                        key={type.name}
                        onClick={() => handleTypeFilter(type.name)}
                        className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm ${
                          selectedType === type.name ? 'bg-cyan-500 text-black' : 'bg-purple-800'
                        }`}
                        style={{
                          backgroundColor: selectedType === type.name ? 'var(--color-secondary)' : ''
                        }}
                      >
                        {type.name.charAt(0).toUpperCase() + type.name.slice(1)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <div>
                <h3 className="text-base sm:text-lg font-semibold mb-2">Sort By</h3>
                <select
                  value={sortOption}
                  onChange={handleSortChange}
                  className="w-full md:w-auto px-3 py-2 rounded-md bg-purple-800 border border-purple-700 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
                >
                  <option value="id_asc">ID (Ascending)</option>
                  <option value="id_desc">ID (Descending)</option>
                  <option value="name_asc">Name (A-Z)</option>
                  <option value="name_desc">Name (Z-A)</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}
        
        {/* Pokemon Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full retro-spin mb-4"></div>
              <p className="text-sm sm:text-base">Loading Pokémon...</p>
            </div>
          </div>
        ) : error ? (
          <div className="text-center text-red-500 p-4 bg-red-900 bg-opacity-30 rounded-md">
            <p className="mb-2">{error}</p>
            <p className="text-sm">Please try refreshing the page.</p>
          </div>
        ) : filteredAndSortedList.length === 0 ? (
          <div className="text-center p-4 bg-purple-900 bg-opacity-30 rounded-md">
            <p className="mb-2">No Pokémon found.</p> 
            <p className="text-sm">Try a different search or filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-6">
            {filteredAndSortedList.map(pokemon => (
              <PokemonCard key={pokemon.id} pokemon={pokemon} />
            ))}
          </div>
        )}
        
        {/* Pagination */}
        {!loading && filteredAndSortedList.length > 0 && !selectedType && (
          <div className="mt-6 sm:mt-8">
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onNextPage={nextPage}
              onPreviousPage={previousPage}
              onGoToPage={goToPage}
              onChangeItemsPerPage={changeItemsPerPage}
              itemsPerPage={pagination.limit}
            />
          </div>
        )}
      </motion.div>
    </div>
  )
}

export default Pokedex
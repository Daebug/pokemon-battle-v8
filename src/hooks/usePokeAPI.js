import { useState, useEffect, useCallback } from 'react'
import { getPokemonList, getPokemonDetails, getPokemonSpecies, getEvolutionChain, searchPokemon } from '../services/pokeAPI'

const usePokeAPI = () => {
  const [pokemonList, setPokemonList] = useState([])
  const [pokemon, setPokemon] = useState(null)
  const [species, setSpecies] = useState(null)
  const [evolution, setEvolution] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
    offset: 0,
    limit: 20
  })

  // Fetch Pokemon list with pagination
  const fetchPokemonList = useCallback(async (limit = 20, offset = 0) => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await getPokemonList(limit, offset)
      
      setPokemonList(data.results)
      setPagination({
        count: data.count,
        next: data.next,
        previous: data.previous,
        offset,
        limit
      })
      
      setLoading(false)
    } catch (err) {
      setError('Failed to fetch Pokemon list. Please try again.')
      setLoading(false)
      console.error('Error in fetchPokemonList:', err)
    }
  }, [])

  // Fetch a specific Pokemon by ID or name
  const fetchPokemon = useCallback(async (idOrName) => {
    try {
      setLoading(true)
      setError(null)
      setPokemon(null)
      setSpecies(null)
      setEvolution(null)
      
      const pokemonData = await getPokemonDetails(idOrName)
      setPokemon(pokemonData)
      
      // Fetch species data
      const speciesData = await getPokemonSpecies(idOrName)
      setSpecies(speciesData)
      
      // Fetch evolution chain
      if (speciesData.evolution_chain) {
        const evolutionData = await getEvolutionChain(speciesData.evolution_chain.url)
        setEvolution(evolutionData)
      }
      
      setLoading(false)
      return pokemonData
    } catch (err) {
      setError('Failed to fetch Pokemon details. Please try again.')
      setLoading(false)
      console.error('Error in fetchPokemon:', err)
      return null
    }
  }, [])

  // Search for Pokemon by name
  const searchPokemonByName = useCallback(async (searchTerm) => {
    try {
      setLoading(true)
      setError(null)
      
      const results = await searchPokemon(searchTerm)
      setPokemonList(results)
      setPagination({
        ...pagination,
        count: results.length
      })
      
      setLoading(false)
      return results
    } catch (err) {
      setError('Failed to search Pokemon. Please try again.')
      setLoading(false)
      console.error('Error in searchPokemonByName:', err)
      return []
    }
  }, [pagination])

  // Navigate to next page
  const nextPage = useCallback(() => {
    if (pagination.next) {
      const newOffset = pagination.offset + pagination.limit
      fetchPokemonList(pagination.limit, newOffset)
    }
  }, [pagination, fetchPokemonList])

  // Navigate to previous page
  const previousPage = useCallback(() => {
    if (pagination.previous) {
      const newOffset = Math.max(0, pagination.offset - pagination.limit)
      fetchPokemonList(pagination.limit, newOffset)
    }
  }, [pagination, fetchPokemonList])

  // Get current page number
  const currentPage = Math.floor(pagination.offset / pagination.limit) + 1
  
  // Get total number of pages
  const totalPages = Math.ceil(pagination.count / pagination.limit)

  // Go to a specific page
  const goToPage = useCallback((page) => {
    const pageNumber = parseInt(page, 10)
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      const newOffset = (pageNumber - 1) * pagination.limit
      fetchPokemonList(pagination.limit, newOffset)
    }
  }, [pagination.limit, totalPages, fetchPokemonList])

  // Change the number of items per page
  const changeItemsPerPage = useCallback((newLimit) => {
    const limit = parseInt(newLimit, 10)
    if (limit > 0) {
      fetchPokemonList(limit, 0) // Reset to first page with new limit
    }
  }, [fetchPokemonList])

  // Load initial data
  useEffect(() => {
    fetchPokemonList()
  }, [fetchPokemonList])

  return {
    pokemonList,
    pokemon,
    species,
    evolution,
    loading,
    error,
    pagination: {
      ...pagination,
      currentPage,
      totalPages
    },
    fetchPokemonList,
    fetchPokemon,
    searchPokemonByName,
    nextPage,
    previousPage,
    goToPage,
    changeItemsPerPage
  }
}

export default usePokeAPI
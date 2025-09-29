import axios from 'axios'

const BASE_URL = 'https://pokeapi.co/api/v2'
const CACHE_DURATION = 24 * 60 * 60 * 1000 // 24 hours in milliseconds

// Simple caching mechanism to avoid too many requests to the API
const cache = new Map()

const clearExpiredCache = () => {
  const now = Date.now()
  for (const [key, { timestamp }] of cache.entries()) {
    if (now - timestamp > CACHE_DURATION) {
      cache.delete(key)
    }
  }
}

// Check cache periodically
setInterval(clearExpiredCache, 60 * 60 * 1000) // Check every hour

const getFromCacheOrFetch = async (key, fetchFn) => {
  if (cache.has(key)) {
    const { data, timestamp } = cache.get(key)
    // If data is still valid, return it
    if (Date.now() - timestamp < CACHE_DURATION) {
      return data
    }
  }
  
  // Fetch fresh data
  const data = await fetchFn()
  cache.set(key, { data, timestamp: Date.now() })
  return data
}

export const getPokemonList = async (limit = 20, offset = 0) => {
  const cacheKey = `pokemon-list-${limit}-${offset}`
  return getFromCacheOrFetch(cacheKey, async () => {
    try {
      const response = await axios.get(`${BASE_URL}/pokemon`, {
        params: { limit, offset }
      })
      
      // Enrich with Pokemon details to get images and types
      const pokemonDetailsPromises = response.data.results.map(pokemon => {
        const pokemonId = pokemon.url.split('/').filter(Boolean).pop()
        return getPokemonDetails(pokemonId)
      })
      
      const pokemonDetails = await Promise.all(pokemonDetailsPromises)
      
      return {
        count: response.data.count,
        next: response.data.next,
        previous: response.data.previous,
        results: pokemonDetails
      }
    } catch (error) {
      console.error('Error fetching Pokemon list:', error)
      throw error
    }
  })
}

export const getPokemonDetails = async (idOrName) => {
  const cacheKey = `pokemon-details-${idOrName}`
  return getFromCacheOrFetch(cacheKey, async () => {
    try {
      const response = await axios.get(`${BASE_URL}/pokemon/${idOrName}`)
      return response.data
    } catch (error) {
      console.error(`Error fetching Pokemon details for ${idOrName}:`, error)
      throw error
    }
  })
}

export const getPokemonSpecies = async (idOrName) => {
  const cacheKey = `pokemon-species-${idOrName}`
  return getFromCacheOrFetch(cacheKey, async () => {
    try {
      const response = await axios.get(`${BASE_URL}/pokemon-species/${idOrName}`)
      return response.data
    } catch (error) {
      console.error(`Error fetching Pokemon species for ${idOrName}:`, error)
      throw error
    }
  })
}

export const getEvolutionChain = async (url) => {
  const id = url.split('/').filter(Boolean).pop()
  const cacheKey = `evolution-chain-${id}`
  return getFromCacheOrFetch(cacheKey, async () => {
    try {
      const response = await axios.get(url)
      return response.data
    } catch (error) {
      console.error(`Error fetching evolution chain:`, error)
      throw error
    }
  })
}

export const getPokemonTypes = async () => {
  const cacheKey = 'pokemon-types'
  return getFromCacheOrFetch(cacheKey, async () => {
    try {
      const response = await axios.get(`${BASE_URL}/type`)
      return response.data.results
    } catch (error) {
      console.error('Error fetching Pokemon types:', error)
      throw error
    }
  })
}

export const getPokemonTypeEffectiveness = async (typeName) => {
  const cacheKey = `type-effectiveness-${typeName}`
  return getFromCacheOrFetch(cacheKey, async () => {
    try {
      const response = await axios.get(`${BASE_URL}/type/${typeName}`)
      return response.data.damage_relations
    } catch (error) {
      console.error(`Error fetching type effectiveness for ${typeName}:`, error)
      throw error
    }
  })
}

export const searchPokemon = async (searchTerm) => {
  // First, try to get the Pokemon directly
  try {
    const pokemon = await getPokemonDetails(searchTerm.toLowerCase())
    return [pokemon]
  } catch (error) {
    // If not found directly, get a list and filter
    try {
      // Get a larger list to search through
      const response = await getPokemonList(100, 0)
      
      // Filter results that match the search term
      const filteredResults = response.results.filter(pokemon => 
        pokemon.name.includes(searchTerm.toLowerCase())
      )
      
      return filteredResults
    } catch (searchError) {
      console.error('Error searching Pokemon:', searchError)
      return []
    }
  }
}
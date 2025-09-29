import axios from 'axios'

const API_URL = 'http://localhost:3001'

// Initialize db.json with default data if needed
export const initializeDatabase = async () => {
  try {
    // Check if the database exists by trying to get teams
    const response = await axios.get(`${API_URL}/teams`)
    console.log('Database already initialized:', response.data)
    return response.data
  } catch (error) {
    console.log('Initializing database...')
    if (error.response && error.response.status === 404) {
      try {
        // Create default database structure
        const response = await axios.post(`${API_URL}/db`, {
          teams: [],
          favorites: [],
          battleHistory: []
        })
        console.log('Database initialized:', response.data)
        return response.data
      } catch (initError) {
        console.error('Error initializing database:', initError)
        throw new Error('Failed to initialize database')
      }
    } else {
      console.error('Error checking database:', error)
      throw error
    }
  }
}

// Helper function to handle API errors
const handleApiError = (action, error) => {
  console.error(`Error ${action}:`, error)
  if (error.response) {
    console.error('Response data:', error.response.data)
    console.error('Response status:', error.response.status)
  }
  throw error
}

// Teams API
export const getTeams = async () => {
  try {
    const response = await axios.get(`${API_URL}/teams`)
    return response.data
  } catch (error) {
    return handleApiError('fetching teams', error)
  }
}

export const createTeam = async (team) => {
  try {
    const response = await axios.post(`${API_URL}/teams`, team)
    return response.data
  } catch (error) {
    return handleApiError('creating team', error)
  }
}

export const updateTeam = async (teamId, team) => {
  try {
    const response = await axios.put(`${API_URL}/teams/${teamId}`, team)
    return response.data
  } catch (error) {
    return handleApiError(`updating team ${teamId}`, error)
  }
}

export const deleteTeam = async (teamId) => {
  try {
    await axios.delete(`${API_URL}/teams/${teamId}`)
    return true
  } catch (error) {
    return handleApiError(`deleting team ${teamId}`, error)
  }
}

// Favorites API
export const getFavorites = async () => {
  try {
    const response = await axios.get(`${API_URL}/favorites`)
    return response.data
  } catch (error) {
    return handleApiError('fetching favorites', error)
  }
}

export const addFavorite = async (pokemon) => {
  try {
    // First check if this pokemon ID already exists in favorites to avoid duplicates
    const existingFavs = await axios.get(`${API_URL}/favorites`)
    const existingPokemon = existingFavs.data.find(fav => fav.pokemonId === pokemon.id)
    
    if (existingPokemon) {
      console.log('Pokemon already in favorites:', pokemon.id)
      return existingPokemon
    }
    
    // Create a favorite entry with a separate pokemonId field for easier lookup
    const favoriteEntry = {
      pokemonId: pokemon.id,
      pokemon: pokemon
    }
    
    const response = await axios.post(`${API_URL}/favorites`, favoriteEntry)
    return response.data
  } catch (error) {
    return handleApiError('adding favorite', error)
  }
}

export const removeFavoriteById = async (id) => {
  try {
    // Delete the favorite record directly by its ID in the database
    await axios.delete(`${API_URL}/favorites/${id}`)
    return true
  } catch (error) {
    return handleApiError(`removing favorite with ID ${id}`, error)
  }
}

export const removeFavoriteByPokemonId = async (pokemonId) => {
  try {
    // Get all favorites
    const favorites = await getFavorites()
    
    // Find the favorite with the matching pokemonId
    const favoriteToRemove = favorites.find(fav => fav.pokemonId === pokemonId)
    
    if (!favoriteToRemove) {
      console.log(`No favorite found with Pokemon ID ${pokemonId}`)
      return false
    }
    
    console.log(`Found favorite with ID ${favoriteToRemove.id} for Pokemon ID ${pokemonId}`)
    
    // Remove the favorite using its database ID
    await axios.delete(`${API_URL}/favorites/${favoriteToRemove.id}`)
    return true
  } catch (error) {
    return handleApiError(`removing favorite for Pokemon ID ${pokemonId}`, error)
  }
}

// Battle History API
export const getBattleHistory = async () => {
  try {
    const response = await axios.get(`${API_URL}/battleHistory`)
    return response.data
  } catch (error) {
    return handleApiError('fetching battle history', error)
  }
}

export const addBattleHistory = async (battle) => {
  try {
    const response = await axios.post(`${API_URL}/battleHistory`, battle)
    return response.data
  } catch (error) {
    return handleApiError('adding battle history', error)
  }
}

export const clearBattleHistory = async () => {
  try {
    const history = await getBattleHistory()
    
    // Delete all history entries
    await Promise.all(history.map(entry => 
      axios.delete(`${API_URL}/battleHistory/${entry.id}`)
    ))
    
    return true
  } catch (error) {
    return handleApiError('clearing battle history', error)
  }
}
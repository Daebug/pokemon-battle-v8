import { createContext, useState, useEffect, useContext } from 'react'
import { 
  getFavorites, 
  addFavorite as addFavoriteToServer, 
  removeFavoriteByPokemonId,
  removeFavoriteById,
  initializeDatabase
} from '../services/jsonServer'

const FavoritesContext = createContext()

export const useFavorites = () => useContext(FavoritesContext)

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Initialize database and load favorites on mount
  useEffect(() => {
    const initializeAndLoad = async () => {
      try {
        setLoading(true)
        // Initialize the database if needed
        await initializeDatabase()
        
        // Load favorites from server
        const favoritesData = await getFavorites()
        
        // Extract the pokemon data from each favorite entry
        const processedFavorites = favoritesData.map(favorite => ({
          ...favorite.pokemon,
          // Store the favorite entry ID for easy reference when deleting
          favoriteId: favorite.id
        }))
        
        setFavorites(processedFavorites)
        setLoading(false)
      } catch (err) {
        console.error('Error initializing favorites:', err)
        setError('Failed to load favorites. Using local storage as fallback.')
        
        // Fallback to localStorage if server fails
        const storedFavorites = localStorage.getItem('pokemonFavorites')
        if (storedFavorites) {
          setFavorites(JSON.parse(storedFavorites))
        }
        setLoading(false)
      }
    }
    
    initializeAndLoad()
  }, [])
  
  // Save favorites to localStorage as a backup whenever they change
  useEffect(() => {
    localStorage.setItem('pokemonFavorites', JSON.stringify(favorites))
  }, [favorites])
  
  // Add a Pokemon to favorites
  const addFavorite = async (pokemon) => {
    if (!favorites.some(fav => fav.id === pokemon.id)) {
      try {
        // Add to server
        const addedFavorite = await addFavoriteToServer(pokemon)
        
        // Add the favoriteId for easy deletion later
        const pokemonWithFavoriteId = {
          ...pokemon,
          favoriteId: addedFavorite.id
        }
        
        // Update local state
        setFavorites([...favorites, pokemonWithFavoriteId])
        return true
      } catch (err) {
        console.error('Error adding favorite:', err)
        // Optimistic update even if server fails
        setFavorites([...favorites, pokemon])
        return false
      }
    }
    return true
  }
  
  // Remove a Pokemon from favorites - first approach: using stored favoriteId
  const removeFavorite = async (pokemonId) => {
    try {
      // Find the favorite in our local state to get its favoriteId
      const favoriteToRemove = favorites.find(fav => fav.id === pokemonId)
      
      if (!favoriteToRemove) {
        console.log(`Pokemon ID ${pokemonId} not found in favorites`)
        return false
      }
      
      // If we have the favoriteId, use it for direct removal
      if (favoriteToRemove.favoriteId) {
        console.log(`Removing favorite with ID ${favoriteToRemove.favoriteId} for Pokemon ID ${pokemonId}`)
        const success = await removeFavoriteById(favoriteToRemove.favoriteId)
        
        if (success) {
          // Update local state
          setFavorites(favorites.filter(pokemon => pokemon.id !== pokemonId))
          return true
        }
      } else {
        // If no favoriteId, try removing by Pokemon ID
        console.log(`Trying to remove favorite by Pokemon ID: ${pokemonId}`)
        const success = await removeFavoriteByPokemonId(pokemonId)
        
        if (success) {
          // Update local state
          setFavorites(favorites.filter(pokemon => pokemon.id !== pokemonId))
          return true
        }
      }
      
      console.log(`Failed to remove favorite for Pokemon ID ${pokemonId}, falling back to local removal`)
      // Update UI anyway for better UX even if server removal failed
      setFavorites(favorites.filter(pokemon => pokemon.id !== pokemonId))
      return false
    } catch (err) {
      console.error('Error removing favorite:', err)
      // Optimistic update even if server fails
      setFavorites(favorites.filter(pokemon => pokemon.id !== pokemonId))
      return false
    }
  }
  
  // Check if a Pokemon is favorited
  const isFavorite = (pokemonId) => {
    return favorites.some(pokemon => pokemon.id === pokemonId)
  }
  
  // Refresh favorites from server - fresh reload
  const refreshFavorites = async () => {
    try {
      setLoading(true)
      
      // Reload favorites from server
      const favoritesData = await getFavorites()
      
      // Process the data
      const processedFavorites = favoritesData.map(favorite => ({
        ...favorite.pokemon,
        favoriteId: favorite.id
      }))
      
      setFavorites(processedFavorites)
      setLoading(false)
      return true
    } catch (err) {
      console.error('Error refreshing favorites:', err)
      setLoading(false)
      return false
    }
  }

  // Clear all favorites
  const clearAllFavorites = async () => {
    try {
      setLoading(true)
      
      // Loop through favorites and remove each one
      const promises = favorites.map(fav => 
        fav.favoriteId ? removeFavoriteById(fav.favoriteId) : removeFavoriteByPokemonId(fav.id)
      )
      
      await Promise.all(promises)
      
      // Clear local state
      setFavorites([])
      setLoading(false)
      return true
    } catch (err) {
      console.error('Error clearing favorites:', err)
      setLoading(false)
      return false
    }
  }
  
  return (
    <FavoritesContext.Provider value={{ 
      favorites, 
      addFavorite, 
      removeFavorite, 
      isFavorite,
      refreshFavorites,
      clearAllFavorites,
      loading,
      error
    }}>
      {children}
    </FavoritesContext.Provider>
  )
}
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Search, X, Trash2, Loader, RefreshCw, Trash } from 'lucide-react'
import { useFavorites } from '../contexts/FavoritesContext'
import PokemonCard from '../components/Pokedex/PokemonCard'
import { Link } from 'react-router-dom'

const Favorites = () => {
  const { favorites, removeFavorite, loading, error, refreshFavorites, clearAllFavorites } = useFavorites()
  const [searchTerm, setSearchTerm] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deletingPokemonId, setDeletingPokemonId] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)
  const [refreshing, setRefreshing] = useState(false)
  const [confirmClearAll, setConfirmClearAll] = useState(false)
  const [isClearing, setIsClearing] = useState(false)
  
  // Handle search
  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
  }
  
  // Clear search
  const clearSearch = () => {
    setSearchTerm('')
  }
  
  // Filter Pokemon by search term
  const filteredFavorites = favorites.filter(pokemon => 
    pokemon.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pokemon.id.toString().includes(searchTerm)
  )
  
  // Open delete confirmation
  const openDeleteConfirm = (pokemonId) => {
    setDeletingPokemonId(pokemonId)
    setConfirmDelete(true)
    setDeleteError(null)
  }
  
  // Close delete confirmation
  const closeDeleteConfirm = () => {
    setConfirmDelete(false)
    setDeletingPokemonId(null)
    setDeleteError(null)
  }
  
  // Handle delete confirmation
  const handleDeleteConfirm = async () => {
    if (deletingPokemonId) {
      try {
        setIsDeleting(true)
        console.log(`Attempting to remove Pokemon ID: ${deletingPokemonId}`)
        const success = await removeFavorite(deletingPokemonId)
        
        if (!success) {
          setDeleteError('Failed to remove from favorites. Please try refreshing the page.')
          return
        }
        
        closeDeleteConfirm()
      } catch (error) {
        console.error('Error removing favorite:', error)
        setDeleteError('Failed to remove from favorites. Please try again.')
      } finally {
        setIsDeleting(false)
      }
    }
  }
  
  // Handle refresh favorites
  const handleRefresh = async () => {
    try {
      setRefreshing(true)
      await refreshFavorites()
    } catch (error) {
      console.error('Error refreshing favorites:', error)
    } finally {
      setRefreshing(false)
    }
  }
  
  // Handle clear all favorites
  const handleClearAll = async () => {
    try {
      setIsClearing(true)
      await clearAllFavorites()
      setConfirmClearAll(false)
    } catch (error) {
      console.error('Error clearing favorites:', error)
    } finally {
      setIsClearing(false)
    }
  }

  return (
    <div className="text-white">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Heart size={24} className="mr-2 sm:mr-3 text-pink-500" />
            <h1 className="text-2xl sm:text-3xl font-bold neon-text">Favorites</h1>
          </div>
          
          <div className="flex items-center space-x-2">
            {favorites.length > 0 && (
              <>
                <button 
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="flex items-center px-3 py-1.5 rounded-md bg-purple-800 hover:bg-purple-700 text-sm"
                >
                  {refreshing ? (
                    <Loader size={16} className="animate-spin mr-2" />
                  ) : (
                    <RefreshCw size={16} className="mr-2" />
                  )}
                  Refresh
                </button>
                
                <button 
                  onClick={() => setConfirmClearAll(true)}
                  disabled={refreshing || isClearing}
                  className="flex items-center px-3 py-1.5 rounded-md bg-red-800 hover:bg-red-700 text-sm"
                >
                  <Trash size={16} className="mr-2" />
                  Clear All
                </button>
              </>
            )}
          </div>
        </div>
        
        {/* Search Bar */}
        {favorites.length > 0 && (
          <div className="mb-6">
            <div className="relative max-w-md">
              <input
                type="text"
                placeholder="Search your favorites..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full py-2 px-4 pr-10 rounded-md bg-purple-900 border border-purple-700 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
              />
              {searchTerm && (
                <button
                  onClick={clearSearch}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              )}
              <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
          </div>
        )}
        
        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full retro-spin mb-4"></div>
              <p>Loading your favorites...</p>
            </div>
          </div>
        )}
        
        {/* Error State */}
        {error && !loading && (
          <div className="bg-red-900 bg-opacity-30 rounded-lg p-4 text-center">
            <p className="text-red-300 mb-2">{error}</p>
            <button 
              onClick={handleRefresh}
              className="px-4 py-2 bg-red-700 hover:bg-red-600 rounded-md inline-flex items-center"
            >
              <RefreshCw size={16} className="mr-2" />
              Try Again
            </button>
          </div>
        )}
        
        {/* Favorites List */}
        {!loading && !error && (
          <>
            {favorites.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-purple-900 bg-opacity-50 rounded-lg p-6 text-center"
              >
                <Heart size={64} className="mx-auto mb-4 text-gray-500" />
                <h2 className="text-xl font-semibold mb-2">No Favorites Yet</h2>
                <p className="text-gray-400 mb-4">
                  You haven't added any Pokémon to your favorites yet. Browse the Pokédex and click the heart icon to add favorites.
                </p>
                <Link to="/">
                  <button className="px-4 py-2 rounded-md bg-pink-600 hover:bg-pink-700">
                    Browse Pokédex
                  </button>
                </Link>
              </motion.div>
            ) : filteredFavorites.length === 0 ? (
              <div className="text-center p-4 bg-purple-900 bg-opacity-30 rounded-md">
                No Pokémon match your search. Try something else.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                {filteredFavorites.map(pokemon => (
                  <div key={pokemon.id} className="relative group">
                    <div className="relative">
                      <PokemonCard pokemon={pokemon} />
                      
                      {/* Delete Button */}
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="absolute top-2 right-2 p-2 rounded-full bg-black bg-opacity-70 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity z-20"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          openDeleteConfirm(pokemon.id);
                        }}
                      >
                        <Trash2 size={16} />
                      </motion.button>
                    </div>
                    
                    <div className="mt-2 flex justify-center">
                      <button
                        onClick={() => openDeleteConfirm(pokemon.id)}
                        className="px-2 py-1 text-xs bg-red-900 hover:bg-red-800 rounded-md flex items-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 size={12} className="mr-1" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </motion.div>
      
      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-purple-900 rounded-lg p-4 sm:p-6 max-w-sm w-full"
          >
            <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 neon-text-secondary">Remove from Favorites?</h3>
            <p className="mb-4 sm:mb-6 text-sm sm:text-base">
              Are you sure you want to remove this Pokémon from your favorites?
            </p>
            
            {deleteError && (
              <div className="mb-4 p-2 bg-red-900 bg-opacity-50 rounded-md">
                <p className="text-sm text-red-300">{deleteError}</p>
              </div>
            )}
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={closeDeleteConfirm}
                disabled={isDeleting}
                className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-md bg-gray-700 hover:bg-gray-600 text-sm sm:text-base"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-md bg-red-600 hover:bg-red-700 text-sm sm:text-base inline-flex items-center"
              >
                {isDeleting ? (
                  <>
                    <Loader size={16} className="animate-spin mr-2" />
                    Removing...
                  </>
                ) : (
                  'Remove'
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
      
      {/* Clear All Confirmation Modal */}
      {confirmClearAll && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-purple-900 rounded-lg p-4 sm:p-6 max-w-sm w-full"
          >
            <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 neon-text-secondary">Clear All Favorites?</h3>
            <p className="mb-4 sm:mb-6 text-sm sm:text-base">
              Are you sure you want to remove all Pokémon from your favorites? This action cannot be undone.
            </p>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setConfirmClearAll(false)}
                disabled={isClearing}
                className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-md bg-gray-700 hover:bg-gray-600 text-sm sm:text-base"
              >
                Cancel
              </button>
              <button
                onClick={handleClearAll}
                disabled={isClearing}
                className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-md bg-red-600 hover:bg-red-700 text-sm sm:text-base inline-flex items-center"
              >
                {isClearing ? (
                  <>
                    <Loader size={16} className="animate-spin mr-2" />
                    Clearing...
                  </>
                ) : (
                  'Clear All'
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default Favorites
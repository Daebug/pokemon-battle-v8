import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Users, Loader, X, AlertCircle } from 'lucide-react'
import { useFavorites } from '../../contexts/FavoritesContext'
import { useTeams } from '../../contexts/TeamsContext'
import { formatPokemonId, capitalize, getTypeColor } from '../../utils/formatUtils'

const PokemonCard = ({ pokemon }) => {
  const { isFavorite, addFavorite, removeFavorite, loading: favoritesLoading } = useFavorites()
  const { teams, addPokemonToTeam, loading: teamsLoading } = useTeams()
  const [isLoading, setIsLoading] = useState(true)
  const [showTeamSelector, setShowTeamSelector] = useState(false)
  const [teamActionLoading, setTeamActionLoading] = useState(false)
  const [favoriteActionLoading, setFavoriteActionLoading] = useState(false)
  const [actionError, setActionError] = useState(null)
  const [isFavorited, setIsFavorited] = useState(false)

  // Check if this pokemon is favorited on component mount and when favorites change
  useEffect(() => {
    setIsFavorited(isFavorite(pokemon.id))
  }, [pokemon.id, isFavorite])
  
  // Get primary type for background color
  const primaryType = pokemon.types[0].type.name
  const typeColor = getTypeColor(primaryType)
  
  // Handle favorite button click with loading state
  const handleFavoriteClick = async (e) => {
    e.preventDefault() // Prevent navigation
    e.stopPropagation() // Prevent event bubbling
    
    try {
      setFavoriteActionLoading(true)
      setActionError(null)
      
      let success = false;
      if (isFavorited) {
        console.log(`Removing Pokemon ${pokemon.id} (${pokemon.name}) from favorites`)
        success = await removeFavorite(pokemon.id)
      } else {
        console.log(`Adding Pokemon ${pokemon.id} (${pokemon.name}) to favorites`)
        success = await addFavorite(pokemon)
      }
      
      if (success) {
        // Toggle local state for immediate UI feedback
        setIsFavorited(!isFavorited)
      } else {
        setActionError('Server error. Try again.')
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      setActionError('Failed to update favorite. Please try again.')
    } finally {
      setFavoriteActionLoading(false)
    }
  }

  // Handle team button click
  const handleTeamButtonClick = (e) => {
    e.preventDefault() // Prevent navigation
    e.stopPropagation() // Prevent event bubbling
    setShowTeamSelector(!showTeamSelector)
    setActionError(null)
  }

  // Handle adding to a team with loading state
  const handleAddToTeam = async (e, teamId) => {
    e.preventDefault() // Prevent navigation
    e.stopPropagation() // Prevent event bubbling
    
    try {
      setTeamActionLoading(true)
      setActionError(null)

      const pokemonToAdd = {
        ...pokemon,
        id: pokemon.id,
        name: pokemon.name,
        sprites: pokemon.sprites,
        stats: pokemon.stats,
        types: pokemon.types
      };
      
      await addPokemonToTeam(teamId, pokemonToAdd)
      setShowTeamSelector(false)
    } catch (error) {
      console.error('Error adding to team:', error)
      setActionError('Failed to add to team. Please try again.')
    } finally {
      setTeamActionLoading(false)
    }
  }
  
  // Handle image load
  const handleImageLoad = () => {
    setIsLoading(false)
  }

  // Check if system is still loading
  const isSystemLoading = favoritesLoading || teamsLoading

  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-lg neon-border"
      style={{
        background: `linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.8)), linear-gradient(135deg, ${typeColor}, #11002b)`
      }}
    >
      <Link to={`/pokemon/${pokemon.id}`} className="block">
        {/* Pokemon ID and Favorite Button */}
        <div className="absolute top-2 left-2 right-2 flex justify-between items-center z-10">
          <span className="text-[10px] sm:text-xs font-semibold px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full bg-black bg-opacity-50">
            {formatPokemonId(pokemon.id)}
          </span>
          
          <div className="flex space-x-1">
            <motion.button
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
              onClick={handleFavoriteClick}
              disabled={isSystemLoading || favoriteActionLoading}
              className="p-1 rounded-full bg-black bg-opacity-50"
            >
              {favoriteActionLoading ? (
                <Loader size={16} className="animate-spin" />
              ) : (
                <Heart 
                  size={16} 
                  fill={isFavorited ? "#ff41a4" : "none"} 
                  color={isFavorited ? "#ff41a4" : "white"} 
                />
              )}
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
              onClick={handleTeamButtonClick}
              disabled={isSystemLoading || teamActionLoading}
              className="p-1 rounded-full bg-black bg-opacity-50"
            >
              {teamActionLoading ? (
                <Loader size={16} className="animate-spin" />
              ) : (
                <Users size={16} color="white" />
              )}
            </motion.button>
          </div>
        </div>
        
        {/* Pokemon Image */}
        <div className="relative pt-8 pb-4 flex justify-center items-center min-h-28 sm:min-h-32">
          {isLoading && (
            <div className="absolute inset-0 flex justify-center items-center">
              <div className="w-8 h-8 sm:w-10 sm:h-10 border-4 border-t-transparent border-purple-500 rounded-full retro-spin"></div>
            </div>
          )}
          <motion.img
            initial={{ opacity: 0 }}
            animate={{ opacity: isLoading ? 0 : 1 }}
            className="w-24 h-24 sm:w-32 sm:h-32 object-contain drop-shadow-xl pixel-art"
            src={pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default}
            alt={pokemon.name}
            onLoad={handleImageLoad}
          />
        </div>
        
        {/* Pokemon Info */}
        <div className="p-3 sm:p-4 bg-black bg-opacity-70">
          <h3 className="text-sm sm:text-lg font-bold text-center text-white truncate">
            {capitalize(pokemon.name)}
          </h3>
          
          {/* Pokemon Types */}
          <div className="mt-2 flex justify-center gap-1 sm:gap-2 flex-wrap">
            {pokemon.types.map(type => (
              <span
                key={type.type.name}
                className="px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold text-white"
                style={{ backgroundColor: getTypeColor(type.type.name) }}
              >
                {capitalize(type.type.name)}
              </span>
            ))}
          </div>
        </div>
      </Link>

      {/* Action Error Message */}
      {actionError && (
        <div className="absolute bottom-0 left-0 right-0 bg-red-800 bg-opacity-90 py-1 px-2 flex items-center justify-between">
          <div className="flex items-center">
            <AlertCircle size={12} className="mr-1" />
            <p className="text-[10px]">{actionError}</p>
          </div>
          <button onClick={() => setActionError(null)} className="text-gray-200 hover:text-white">
            <X size={12} />
          </button>
        </div>
      )}

      {/* Team Selector Dropdown */}
      {showTeamSelector && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="absolute left-0 right-0 bottom-0 bg-black bg-opacity-90 z-20 p-2"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="text-[10px] sm:text-xs mb-1 sm:mb-2 text-center">Add to team:</p>
          {teams.length === 0 ? (
            <p className="text-[10px] sm:text-xs text-gray-400 text-center">No teams available</p>
          ) : (
            <div className="max-h-24 sm:max-h-32 overflow-y-auto space-y-1">
              {teams.map(team => (
                <motion.button
                  key={team.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => handleAddToTeam(e, team.id)}
                  disabled={teamActionLoading || (team.pokemon && (team.pokemon.length >= 6 || team.pokemon.some(p => p.id === pokemon.id)))}
                  className={`w-full py-1 px-2 text-[10px] sm:text-xs rounded-md text-left truncate ${
                    teamActionLoading || (team.pokemon && (team.pokemon.length >= 6 || team.pokemon.some(p => p.id === pokemon.id)))
                      ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                      : 'bg-purple-700 hover:bg-purple-600'
                  }`}
                  title={
                    team.pokemon && team.pokemon.some(p => p.id === pokemon.id)
                      ? 'Already in team'
                      : team.pokemon && team.pokemon.length >= 6
                      ? 'Team is full'
                      : `Add to ${team.name}`
                  }
                >
                  {team.pokemon ? (
                    <>
                      {team.name} ({team.pokemon.length}/6)
                      {team.pokemon.some(p => p.id === pokemon.id) && " - Already added"}
                    </>
                  ) : (
                    `${team.name} (0/6)`
                  )}
                </motion.button>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  )
}

export default PokemonCard
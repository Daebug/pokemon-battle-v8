import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Heart, Users, Swords, Sparkles } from 'lucide-react'
import usePokeAPI from '../hooks/usePokeAPI'
import { useFavorites } from '../contexts/FavoritesContext'
import { useTeams } from '../contexts/TeamsContext'
import { 
  formatPokemonId, 
  capitalize, 
  getTypeColor, 
  formatStats,
  heightToFeetInches,
  weightToPounds,
  formatAbilityName,
  getSynthwaveGradient
} from '../utils/formatUtils'

const PokemonDetail = () => {
  const { id } = useParams()
  const { fetchPokemon, pokemon, species, evolution, loading, error } = usePokeAPI()
  const { isFavorite, addFavorite, removeFavorite } = useFavorites()
  const { teams, addPokemonToTeam } = useTeams()
  const [selectedTeam, setSelectedTeam] = useState('')
  const [showTeamSelector, setShowTeamSelector] = useState(false)
  const [activeTab, setActiveTab] = useState('stats')
  const [showShiny, setShowShiny] = useState(false)
  
  useEffect(() => {
    if (id) {
      fetchPokemon(id)
    }
  }, [id, fetchPokemon])
  
  // Handle favorite button click
  const handleFavoriteClick = () => {
    if (pokemon) {
      if (isFavorite(pokemon.id)) {
        removeFavorite(pokemon.id)
      } else {
        addFavorite(pokemon)
      }
    }
  }
  
  // Handle add to team
  const handleAddToTeam = () => {
    if (selectedTeam && pokemon) {
      // Make sure we're passing the full Pokemon object
      const pokemonToAdd = {
        ...pokemon,
        // Ensure we have these required properties
        id: pokemon.id,
        name: pokemon.name,
        sprites: pokemon.sprites,
        stats: pokemon.stats,
        types: pokemon.types
      };
      
      addPokemonToTeam(selectedTeam, pokemonToAdd);
      
      // Show confirmation
      alert(`${pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)} added to team!`);
      
      setShowTeamSelector(false);
      setSelectedTeam('');
    }
  }
  
  // Format evolution chain data
  const formatEvolutionChain = () => {
    if (!evolution) return []
    
    const evoChain = []
    let currentEvolution = evolution.chain
    
    // Process first evolution (base form)
    const baseSpeciesId = currentEvolution.species.url.split('/').filter(Boolean).pop()
    evoChain.push({
      id: baseSpeciesId,
      name: currentEvolution.species.name,
      isCurrent: parseInt(id) === parseInt(baseSpeciesId)
    })
    
    // Process subsequent evolutions
    while (currentEvolution.evolves_to.length > 0) {
      const nextEvolution = currentEvolution.evolves_to[0]
      const nextSpeciesId = nextEvolution.species.url.split('/').filter(Boolean).pop()
      
      // Get evolution details
      const evolutionDetails = nextEvolution.evolution_details[0]
      let evolutionMethod = ''
      
      if (evolutionDetails) {
        if (evolutionDetails.min_level) {
          evolutionMethod = `Level ${evolutionDetails.min_level}`
        } else if (evolutionDetails.item) {
          evolutionMethod = `Use ${capitalize(evolutionDetails.item.name.replace('-', ' '))}`
        } else if (evolutionDetails.trigger) {
          evolutionMethod = capitalize(evolutionDetails.trigger.name.replace('-', ' '))
        }
      }
      
      evoChain.push({
        id: nextSpeciesId,
        name: nextEvolution.species.name,
        isCurrent: parseInt(id) === parseInt(nextSpeciesId),
        evolutionMethod
      })
      
      currentEvolution = nextEvolution
    }
    
    return evoChain
  }
  
  // Process evolution chain
  const evolutionChain = formatEvolutionChain()
  
  // Get flavor text (description)
  const getFlavorText = () => {
    if (!species || !species.flavor_text_entries) return ''
    
    const englishEntry = species.flavor_text_entries.find(
      entry => entry.language.name === 'en'
    )
    
    return englishEntry ? englishEntry.flavor_text.replace(/\\f|\\n/g, ' ') : ''
  }
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full retro-spin"></div>
      </div>
    )
  }
  
  if (error || !pokemon) {
    return (
      <div className="text-center text-red-500 p-4 bg-red-900 bg-opacity-30 rounded-md">
        {error || 'Failed to load Pokémon data'}
      </div>
    )
  }
  
  // Primary type for styling
  const primaryType = pokemon.types[0].type.name
  
  return (
    <div>
      {/* Back Button and Page Title */}
      <div className="flex items-center mb-6">
        <Link to="/" className="mr-4 p-2 rounded-full bg-purple-900 hover:bg-purple-800">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold neon-text">
          {capitalize(pokemon.name)} {formatPokemonId(pokemon.id)}
        </h1>
      </div>
      
      {/* Pokemon Profile Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Pokemon Image */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="col-span-1 bg-black bg-opacity-50 rounded-lg overflow-hidden neon-border relative"
          style={{
            background: `radial-gradient(circle, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.8) 100%), ${getSynthwaveGradient(primaryType)}`
          }}
        >
          <div className="p-6 flex flex-col items-center">
            <motion.img
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 100 }}
              className="w-48 h-48 sm:w-64 sm:h-64 object-contain drop-shadow-2xl pixel-art"
              src={showShiny ? 
                   pokemon.sprites.other['official-artwork'].front_shiny || pokemon.sprites.front_shiny : 
                   pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default}
              alt={pokemon.name}
            />
            
            <div className="mt-4 flex justify-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowShiny(!showShiny)}
                className="p-2 rounded-full bg-purple-900 hover:bg-purple-800"
              >
                <Sparkles size={20} color={showShiny ? 'gold' : 'white'} />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleFavoriteClick}
                className="p-2 rounded-full bg-purple-900 hover:bg-purple-800"
              >
                <Heart 
                  size={20} 
                  fill={isFavorite(pokemon.id) ? "#ff41a4" : "none"} 
                  color={isFavorite(pokemon.id) ? "#ff41a4" : "white"} 
                />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowTeamSelector(!showTeamSelector)}
                className="p-2 rounded-full bg-purple-900 hover:bg-purple-800"
              >
                <Users size={20} />
              </motion.button>
              
              <Link to={`/battle?pokemon=${pokemon.id}`}>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="p-2 rounded-full bg-purple-900 hover:bg-purple-800"
                >
                  <Swords size={20} />
                </motion.button>
              </Link>
            </div>

            {/* Add to Team Button (larger for prominence) */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowTeamSelector(!showTeamSelector)}
              className="mt-6 px-4 py-2 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white flex items-center"
            >
              <Users size={18} className="mr-2" />
              Add to Team
            </motion.button>
            
            {/* Team Selector Dropdown */}
            {showTeamSelector && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-black bg-opacity-80 rounded-md w-full"
              >
                <h3 className="text-sm font-semibold mb-2">Add to Team:</h3>
                {teams.length === 0 ? (
                  <div>
                    <p className="text-sm text-gray-400 mb-3">No teams created yet.</p>
                    <Link to="/teams">
                      <button className="w-full py-2 rounded-md bg-pink-600 hover:bg-pink-700">
                        Create a Team
                      </button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {teams.map(team => (
                      <button
                        key={team.id}
                        onClick={() => {
                          setSelectedTeam(team.id);
                          handleAddToTeam();
                        }}
                        disabled={team.pokemon && (team.pokemon.length >= 6 || team.pokemon.some(p => p.id === pokemon.id))}
                        className={`w-full py-2 px-3 rounded-md text-left flex justify-between items-center ${
                          team.pokemon && (team.pokemon.length >= 6 || team.pokemon.some(p => p.id === pokemon.id))
                            ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                            : 'bg-purple-700 hover:bg-purple-600'
                        }`}
                      >
                        <span className="truncate pr-2">{team.name}</span>
                        <span className="text-xs whitespace-nowrap">
                          ({team.pokemon ? team.pokemon.length : 0}/6)
                          {team.pokemon && team.pokemon.some(p => p.id === pokemon.id) && " - Already added"}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
            
            {/* Pokemon Types */}
            <div className="mt-4 flex justify-center gap-2">
              {pokemon.types.map(type => (
                <span
                  key={type.type.name}
                  className="px-3 py-1 rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: getTypeColor(type.type.name) }}
                >
                  {capitalize(type.type.name)}
                </span>
              ))}
            </div>
            </div>
            
            {/* Basic Info */}
            <div className="mt-4 grid grid-cols-2 gap-4 w-full text-center">
              <div>
                <p className="text-xs text-gray-400">Height</p>
                <p className="font-semibold">{heightToFeetInches(pokemon.height)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Weight</p>
                <p className="font-semibold">{weightToPounds(pokemon.weight)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Abilities</p>
                <div>
                  {pokemon.abilities.map(ability => (
                    <span key={ability.ability.name} className="text-sm block">
                      {formatAbilityName(ability.ability.name)}
                      {ability.is_hidden && <span className="text-xs text-gray-400"> (Hidden)</span>}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400">Base Exp</p>
                <p className="font-semibold">{pokemon.base_experience || 'N/A'}</p>
              </div>
          </div>
        </motion.div>
        
        {/* Pokemon Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="col-span-1 lg:col-span-2 bg-black bg-opacity-50 rounded-lg neon-border overflow-hidden"
        >
          {/* Tabs */}
          <div className="flex border-b border-purple-800">
            <button
              onClick={() => setActiveTab('stats')}
              className={`px-4 py-3 text-sm font-medium ${
                activeTab === 'stats' ? 'bg-purple-900 text-white' : 'text-gray-400 hover:text-white hover:bg-purple-900'
              }`}
            >
              Stats
            </button>
            <button
              onClick={() => setActiveTab('evolution')}
              className={`px-4 py-3 text-sm font-medium ${
                activeTab === 'evolution' ? 'bg-purple-900 text-white' : 'text-gray-400 hover:text-white hover:bg-purple-900'
              }`}
            >
              Evolution
            </button>
            <button
              onClick={() => setActiveTab('moves')}
              className={`px-4 py-3 text-sm font-medium ${
                activeTab === 'moves' ? 'bg-purple-900 text-white' : 'text-gray-400 hover:text-white hover:bg-purple-900'
              }`}
            >
              Moves
            </button>
          </div>
          
          {/* Tab Content */}
          <div className="p-6">
            {/* Stats Tab */}
            {activeTab === 'stats' && (
              <div>
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-2 neon-text-secondary">About</h3>
                  <p className="text-gray-300">{getFlavorText()}</p>
                </div>
                
                <h3 className="text-lg font-semibold mb-4 neon-text-secondary">Base Stats</h3>
                <div className="space-y-4">
                  {formatStats(pokemon.stats).map(stat => (
                    <div key={stat.name} className="flex items-center">
                      <div className="w-20 text-sm font-medium">{stat.name}</div>
                      <div className="flex-1 ml-4">
                        <div className="h-2 w-full bg-gray-700 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${stat.percentage}%` }}
                            transition={{ duration: 1, delay: 0.1 }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: stat.color }}
                          ></motion.div>
                        </div>
                      </div>
                      <div className="w-12 text-right ml-4 text-sm font-medium">{stat.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Evolution Tab */}
            {activeTab === 'evolution' && (
              <div>
                <h3 className="text-lg font-semibold mb-4 neon-text-secondary">Evolution Chain</h3>
                {evolutionChain.length > 0 ? (
                  <div className="flex flex-col sm:flex-row items-center justify-center space-y-6 sm:space-y-0">
                    {evolutionChain.map((evo, index) => (
                      <div key={evo.id} className="flex flex-col items-center">
                        <Link 
                          to={`/pokemon/${evo.id}`}
                          className={`relative p-4 rounded-full ${
                            evo.isCurrent ? 'neon-border-secondary' : 'bg-purple-900'
                          }`}
                        >
                          <motion.img
                            whileHover={{ scale: 1.1 }}
                            className="w-24 h-24 object-contain pixel-art"
                            src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${evo.id}.png`}
                            alt={evo.name}
                          />
                        </Link>
                        <p className="mt-2 text-center font-medium">{capitalize(evo.name)}</p>
                        
                        {/* Evolution method arrow */}
                        {index < evolutionChain.length - 1 && (
                          <div className="flex flex-col sm:flex-row items-center my-2 sm:mx-6">
                            <div className="h-8 sm:h-0 w-0 sm:w-8 border-l-2 sm:border-l-0 sm:border-t-2 border-cyan-500"></div>
                            {evolutionChain[index + 1].evolutionMethod && (
                              <div className="py-1 px-2 text-xs bg-purple-900 rounded-md">
                                {evolutionChain[index + 1].evolutionMethod}
                              </div>
                            )}
                            <div className="h-8 sm:h-0 w-0 sm:w-8 border-l-2 sm:border-l-0 sm:border-t-2 border-cyan-500"></div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-gray-400">No evolution data available</p>
                )}
              </div>
            )}
            
            {/* Moves Tab */}
            {activeTab === 'moves' && (
              <div>
                <h3 className="text-lg font-semibold mb-4 neon-text-secondary">Moves</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {pokemon.moves.slice(0, 15).map(moveData => (
                    <div 
                      key={moveData.move.name}
                      className="p-3 bg-purple-900 bg-opacity-50 rounded-md border border-purple-700"
                    >
                      <p className="font-medium">{formatAbilityName(moveData.move.name)}</p>
                      <p className="text-xs text-gray-400">
                        {moveData.version_group_details[0]?.level_learned_at > 0 ? 
                          `Learned at level ${moveData.version_group_details[0].level_learned_at}` : 
                          moveData.version_group_details[0]?.move_learn_method.name === 'machine' ?
                          'Learned by TM/HM' :
                          'Special method'
                        }
                      </p>
                    </div>
                  ))}
                </div>
                {pokemon.moves.length > 15 && (
                  <p className="mt-4 text-center text-gray-400 text-sm">
                    Showing 15 of {pokemon.moves.length} moves
                  </p>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default PokemonDetail
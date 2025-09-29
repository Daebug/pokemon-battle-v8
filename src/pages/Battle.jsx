import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocation, useNavigate } from 'react-router-dom'
import { Swords, X, RefreshCcw, Zap, Shield, ArrowLeft, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import usePokeAPI from '../hooks/usePokeAPI'
import { useHistory } from '../contexts/HistoryContext'
import { useTeams } from '../contexts/TeamsContext'
import { 
  getPossibleMoves, 
  battleTurn, 
  selectAIMove,
  applyDifficulty 
} from '../utils/battleUtils'
import { capitalize, formatPokemonId, getTypeColor } from '../utils/formatUtils'

const Battle = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { addBattleToHistory } = useHistory()
  const { teams } = useTeams()
  const { 
    fetchPokemon, 
    pokemon: selectedPokemon, 
    pokemonList, 
    fetchPokemonList, 
    loading, 
    searchPokemonByName,
    pagination,
    nextPage,
    previousPage,
    changeItemsPerPage
  } = usePokeAPI()
  
  // Battle states
  const [playerPokemon, setPlayerPokemon] = useState(null)
  const [opponentPokemon, setOpponentPokemon] = useState(null)
  const [showPokemonSelector, setShowPokemonSelector] = useState(true)
  const [showOpponentSelector, setShowOpponentSelector] = useState(false)
  const [difficulty, setDifficulty] = useState('normal')
  const [battleStarted, setBattleStarted] = useState(false)
  const [battleEnded, setBattleEnded] = useState(false)
  const [winner, setWinner] = useState(null)
  const [battleLog, setBattleLog] = useState([])
  const [currentTurn, setCurrentTurn] = useState(0)
  const [playerMoves, setPlayerMoves] = useState([])
  const [isPlayerTurn, setIsPlayerTurn] = useState(true)
  const [animatingAttack, setAnimatingAttack] = useState(false)
  const [lastMoveResult, setLastMoveResult] = useState(null)
  
  // Search and pagination states
  const [searchTermPlayer, setSearchTermPlayer] = useState('')
  const [isSearchingPlayer, setIsSearchingPlayer] = useState(false)
  const [searchTermOpponent, setSearchTermOpponent] = useState('')
  const [isSearchingOpponent, setIsSearchingOpponent] = useState(false)
  
  // HP states
  const [playerMaxHP, setPlayerMaxHP] = useState(0)
  const [playerCurrentHP, setPlayerCurrentHP] = useState(0)
  const [opponentMaxHP, setOpponentMaxHP] = useState(0)
  const [opponentCurrentHP, setOpponentCurrentHP] = useState(0)
  
  // Check if a Pokemon ID was passed in the URL
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const pokemonId = params.get('pokemon')
    
    if (pokemonId) {
      fetchPokemon(pokemonId).then(pokemon => {
        if (pokemon) {
          setPlayerPokemon(pokemon)
          setShowPokemonSelector(false)
          setShowOpponentSelector(true)
        }
      })
    }
    
    // Load list of Pokemon for opponent selection
    // Fetch more Pokémon to give the user a better selection
    fetchPokemonList(50, 0)
  }, [location, fetchPokemon, fetchPokemonList])
  
  // Set up HP and moves when Pokemon are selected
  useEffect(() => {
    if (playerPokemon && opponentPokemon) {
      // Set player HP
      const playerHP = playerPokemon.stats.find(s => s.stat.name === 'hp').base_stat
      setPlayerMaxHP(playerHP)
      setPlayerCurrentHP(playerHP)
      
      // Set opponent HP
      const opponentHP = opponentPokemon.stats.find(s => s.stat.name === 'hp').base_stat
      setOpponentMaxHP(opponentHP)
      setOpponentCurrentHP(opponentHP)
      
      // Generate player moves
      setPlayerMoves(getPossibleMoves(playerPokemon))
      
      // Determine who goes first based on speed
      const playerSpeed = playerPokemon.stats.find(s => s.stat.name === 'speed').base_stat
      const opponentSpeed = opponentPokemon.stats.find(s => s.stat.name === 'speed').base_stat
      const playerFirst = playerSpeed >= opponentSpeed
      setIsPlayerTurn(playerFirst)
      
      // If opponent goes first and battle has started, trigger their attack
      if (!playerFirst && battleStarted && !battleEnded) {
        setTimeout(() => {
          handleOpponentMove();
        }, 1000);
      }
    }
  }, [playerPokemon, opponentPokemon, battleStarted])
  
  // Handle selecting player Pokemon
  const handleSelectPlayerPokemon = (pokemon) => {
    setPlayerPokemon(pokemon)
    setShowPokemonSelector(false)
    setShowOpponentSelector(true)
  }
  
  // Handle selecting opponent Pokemon
  const handleSelectOpponentPokemon = (pokemon) => {
    setOpponentPokemon(pokemon)
    setShowOpponentSelector(false)
    setBattleStarted(true)
  }
  
  // Handle random opponent
  const handleRandomOpponent = () => {
    if (pokemonList.length > 0) {
      const randomIndex = Math.floor(Math.random() * pokemonList.length)
      handleSelectOpponentPokemon(pokemonList[randomIndex])
    }
  }
  
  // Start a new battle
  const startNewBattle = () => {
    setBattleEnded(false)
    setWinner(null)
    setBattleLog([])
    setCurrentTurn(0)
    
    // Reset HP
    if (playerPokemon && opponentPokemon) {
      setPlayerCurrentHP(playerMaxHP)
      setOpponentCurrentHP(opponentMaxHP)
      
      // Determine who goes first based on speed
      const playerSpeed = playerPokemon.stats.find(s => s.stat.name === 'speed').base_stat
      const opponentSpeed = opponentPokemon.stats.find(s => s.stat.name === 'speed').base_stat
      const playerFirst = playerSpeed >= opponentSpeed
      setIsPlayerTurn(playerFirst)
      
      // Set battle started first so the useEffect can pick up on it
      setBattleStarted(true)
      
      // If opponent is faster, have them attack first after a short delay
      if (!playerFirst) {
        setTimeout(() => {
          handleOpponentMove();
        }, 1000);
      }
    } else {
      setBattleStarted(true)
    }
  }
  
  // Handle player move selection
  const handlePlayerMove = (move) => {
    if (animatingAttack || !isPlayerTurn || battleEnded) return
    
    setAnimatingAttack(true)
    
    // Calculate damage
    const adjustedOpponent = applyDifficulty(opponentPokemon, difficulty)
    const result = battleTurn(playerPokemon, adjustedOpponent, move)
    
    // Update opponent HP
    const newOpponentHP = Math.max(0, opponentCurrentHP - result.damage)
    
    // Add to battle log
    const logEntry = {
      turn: currentTurn + 1,
      attacker: 'player',
      attackerName: playerPokemon.name,
      defenderName: opponentPokemon.name,
      move: move.name,
      damage: result.damage,
      effectiveness: result.effectiveness,
      effectivenessText: result.effectivenessText,
      criticalText: result.criticalText
    }
    
    setBattleLog([...battleLog, logEntry])
    setLastMoveResult(result)
    setCurrentTurn(currentTurn + 1)
    
    // Apply damage after a short delay for animation
    setTimeout(() => {
      setOpponentCurrentHP(newOpponentHP)
      setAnimatingAttack(false)
      
      // Check if opponent fainted
      if (newOpponentHP === 0) {
        setBattleEnded(true)
        setWinner('player')
        
        // Add battle to history
        addBattleToHistory({
          type: '1v1',
          playerPokemon: {
            id: playerPokemon.id,
            name: playerPokemon.name,
            sprite: playerPokemon.sprites.front_default
          },
          opponentPokemon: {
            id: opponentPokemon.id,
            name: opponentPokemon.name,
            sprite: opponentPokemon.sprites.front_default
          },
          winner: 'player',
          difficulty,
          turns: currentTurn + 1
        })
      } else {
        // Switch to opponent's turn
        setIsPlayerTurn(false)
        
        // Opponent's move after a short delay
        setTimeout(() => {
          handleOpponentMove()
        }, 1000)
      }
    }, 1500)
  }
  
  // Handle opponent move
  const handleOpponentMove = () => {
    if (battleEnded) return
    
    setAnimatingAttack(true)
    
    // Select a move for the opponent
    const adjustedOpponent = applyDifficulty(opponentPokemon, difficulty)
    const opponentMove = selectAIMove(adjustedOpponent, playerPokemon)
    
    // Calculate damage
    const result = battleTurn(adjustedOpponent, playerPokemon, opponentMove)
    
    // Update player HP
    const newPlayerHP = Math.max(0, playerCurrentHP - result.damage)
    
    // Add to battle log
    const logEntry = {
      turn: currentTurn + 1,
      attacker: 'opponent',
      attackerName: opponentPokemon.name,
      defenderName: playerPokemon.name,
      move: opponentMove.name,
      damage: result.damage,
      effectiveness: result.effectiveness,
      effectivenessText: result.effectivenessText,
      criticalText: result.criticalText
    }
    
    setBattleLog([...battleLog, logEntry])
    setLastMoveResult(result)
    setCurrentTurn(currentTurn + 1)
    
    // Apply damage after a short delay for animation
    setTimeout(() => {
      setPlayerCurrentHP(newPlayerHP)
      setAnimatingAttack(false)
      
      // Check if player fainted
      if (newPlayerHP === 0) {
        setBattleEnded(true)
        setWinner('opponent')
        
        // Add battle to history
        addBattleToHistory({
          type: '1v1',
          playerPokemon: {
            id: playerPokemon.id,
            name: playerPokemon.name,
            sprite: playerPokemon.sprites.front_default
          },
          opponentPokemon: {
            id: opponentPokemon.id,
            name: opponentPokemon.name,
            sprite: opponentPokemon.sprites.front_default
          },
          winner: 'opponent',
          difficulty,
          turns: currentTurn + 1
        })
      } else {
        // Switch back to player's turn
        setIsPlayerTurn(true)
      }
    }, 1500)
  }
  
  // Calculate HP percentage
  const getHPPercentage = (current, max) => {
    return (current / max) * 100
  }
  
  // Get HP color based on percentage
  const getHPColor = (percentage) => {
    if (percentage > 50) return 'bg-green-500'
    if (percentage > 20) return 'bg-yellow-500'
    return 'bg-red-500'
  }
  
  // Render Pokemon selection screen
  const renderPokemonSelection = () => {
    // Handle search
    const handleSearch = (e) => {
      e.preventDefault();
      if (searchTermPlayer.trim()) {
        setIsSearchingPlayer(true);
        searchPokemonByName(searchTermPlayer).finally(() => {
          setIsSearchingPlayer(false);
        });
      } else {
        fetchPokemonList(pagination.limit, pagination.offset);
      }
    };

    // Clear search
    const clearSearch = () => {
      setSearchTermPlayer('');
      fetchPokemonList(pagination.limit, pagination.offset);
    };

    return (
      <div className="bg-purple-900 bg-opacity-50 rounded-lg p-4 sm:p-6">
        <h2 className="text-xl font-bold mb-4 neon-text-secondary">Select Your Pokémon</h2>
        
        {/* Search Bar */}
        <div className="mb-6">
          <form onSubmit={handleSearch} className="flex mb-4">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search Pokémon by name or ID..."
                value={searchTermPlayer}
                onChange={(e) => setSearchTermPlayer(e.target.value)}
                className="w-full py-2 px-4 pr-10 rounded-l-md bg-purple-900 border border-purple-700 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm sm:text-base"
              />
              {searchTermPlayer && (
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
              disabled={isSearchingPlayer}
            >
              <Search size={20} />
            </button>
          </form>
          
          {/* Pagination */}
          <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-2">
            <div className="flex justify-between w-full sm:w-auto items-center gap-2">
              <button
                onClick={previousPage}
                disabled={!pagination.previous || loading}
                className={`px-2 sm:px-3 py-1 rounded-md flex items-center text-xs sm:text-sm ${
                  !pagination.previous || loading ? 'bg-gray-700 cursor-not-allowed' : 'bg-purple-800 hover:bg-purple-700'
                }`}
              >
                <ChevronLeft size={16} className="mr-1" />
                Previous
              </button>
              
              <span className="text-xs sm:text-sm">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              
              <button
                onClick={nextPage}
                disabled={!pagination.next || loading}
                className={`px-2 sm:px-3 py-1 rounded-md flex items-center text-xs sm:text-sm ${
                  !pagination.next || loading ? 'bg-gray-700 cursor-not-allowed' : 'bg-purple-800 hover:bg-purple-700'
                }`}
              >
                Next
                <ChevronRight size={16} className="ml-1" />
              </button>
            </div>
            
            <div className="flex justify-end mt-2 sm:mt-0">
              <select
                value={pagination.limit}
                onChange={(e) => changeItemsPerPage(e.target.value)}
                className="bg-purple-900 border border-purple-700 text-white rounded-md px-2 py-1 text-xs sm:text-sm focus:outline-none"
              >
                <option value="20">20 per page</option>
                <option value="50">50 per page</option>
                <option value="100">100 per page</option>
              </select>
            </div>
          </div>
        </div>
        
        {loading || isSearchingPlayer ? (
          <div className="flex justify-center py-8">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full retro-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3 max-h-96 overflow-y-auto pr-2">
            {pokemonList.map(pokemon => (
              <motion.div
                key={pokemon.id}
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                className="bg-purple-800 bg-opacity-50 rounded-lg p-2 sm:p-3 cursor-pointer"
                onClick={() => handleSelectPlayerPokemon(pokemon)}
              >
                <img
                  src={pokemon.sprites.front_default}
                  alt={pokemon.name}
                  className="w-16 h-16 sm:w-24 sm:h-24 mx-auto pixel-art"
                />
                <p className="text-center font-medium truncate text-xs sm:text-sm">{capitalize(pokemon.name)}</p>
                <div className="flex justify-center mt-1 gap-1 flex-wrap">
                  {pokemon.types.map(type => (
                    <span
                      key={type.type.name}
                      className="px-1 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-xs"
                      style={{ backgroundColor: getTypeColor(type.type.name) }}
                    >
                      {capitalize(type.type.name)}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    )
  }
  
  // Render opponent selection screen
  const renderOpponentSelection = () => {
    // Handle search
    const handleSearch = (e) => {
      e.preventDefault();
      if (searchTermOpponent.trim()) {
        setIsSearchingOpponent(true);
        searchPokemonByName(searchTermOpponent).finally(() => {
          setIsSearchingOpponent(false);
        });
      } else {
        fetchPokemonList(pagination.limit, pagination.offset);
      }
    };

    // Clear search
    const clearSearch = () => {
      setSearchTermOpponent('');
      fetchPokemonList(pagination.limit, pagination.offset);
    };

    return (
      <div className="bg-purple-900 bg-opacity-50 rounded-lg p-4 sm:p-6">
        <h2 className="text-xl font-bold mb-4 neon-text-secondary">Select Opponent</h2>
        
        <div className="mb-6">
          <h3 className="text-md font-semibold mb-2">Difficulty</h3>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {['easy', 'normal', 'hard', 'expert'].map(level => (
              <button
                key={level}
                onClick={() => setDifficulty(level)}
                className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm ${
                  difficulty === level ? 'neon-border-secondary' : 'bg-purple-800'
                }`}
              >
                {capitalize(level)}
              </button>
            ))}
          </div>
        </div>
        
        <div className="mb-4 flex flex-wrap gap-3">
          <button
            onClick={handleRandomOpponent}
            className="px-3 sm:px-4 py-2 rounded-md bg-pink-600 hover:bg-pink-700 flex items-center text-xs sm:text-sm"
          >
            <RefreshCcw size={16} className="mr-2" />
            Random Opponent
          </button>
          
          <button
            onClick={() => {
              setShowOpponentSelector(false)
              setShowPokemonSelector(true)
            }}
            className="px-3 sm:px-4 py-2 rounded-md bg-gray-700 hover:bg-gray-600 flex items-center text-xs sm:text-sm"
          >
            <ArrowLeft size={16} className="mr-2" />
            Back
          </button>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <form onSubmit={handleSearch} className="flex mb-4">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search opponent by name or ID..."
                value={searchTermOpponent}
                onChange={(e) => setSearchTermOpponent(e.target.value)}
                className="w-full py-2 px-4 pr-10 rounded-l-md bg-purple-900 border border-purple-700 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm sm:text-base"
              />
              {searchTermOpponent && (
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
              disabled={isSearchingOpponent}
            >
              <Search size={20} />
            </button>
          </form>
          
          {/* Pagination */}
          <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-2">
            <div className="flex justify-between w-full sm:w-auto items-center gap-2">
              <button
                onClick={previousPage}
                disabled={!pagination.previous || loading}
                className={`px-2 sm:px-3 py-1 rounded-md flex items-center text-xs sm:text-sm ${
                  !pagination.previous || loading ? 'bg-gray-700 cursor-not-allowed' : 'bg-purple-800 hover:bg-purple-700'
                }`}
              >
                <ChevronLeft size={16} className="mr-1" />
                Previous
              </button>
              
              <span className="text-xs sm:text-sm">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              
              <button
                onClick={nextPage}
                disabled={!pagination.next || loading}
                className={`px-2 sm:px-3 py-1 rounded-md flex items-center text-xs sm:text-sm ${
                  !pagination.next || loading ? 'bg-gray-700 cursor-not-allowed' : 'bg-purple-800 hover:bg-purple-700'
                }`}
              >
                Next
                <ChevronRight size={16} className="ml-1" />
              </button>
            </div>
            
            <div className="flex justify-end mt-2 sm:mt-0">
              <select
                value={pagination.limit}
                onChange={(e) => changeItemsPerPage(e.target.value)}
                className="bg-purple-900 border border-purple-700 text-white rounded-md px-2 py-1 text-xs sm:text-sm focus:outline-none"
              >
                <option value="20">20 per page</option>
                <option value="50">50 per page</option>
                <option value="100">100 per page</option>
              </select>
            </div>
          </div>
        </div>
        
        {loading || isSearchingOpponent ? (
          <div className="flex justify-center py-8">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full retro-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3 max-h-96 overflow-y-auto pr-2">
            {pokemonList.map(pokemon => (
              <motion.div
                key={pokemon.id}
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                className="bg-purple-800 bg-opacity-50 rounded-lg p-2 sm:p-3 cursor-pointer"
                onClick={() => handleSelectOpponentPokemon(pokemon)}
              >
                <img
                  src={pokemon.sprites.front_default}
                  alt={pokemon.name}
                  className="w-16 h-16 sm:w-24 sm:h-24 mx-auto pixel-art"
                />
                <p className="text-center font-medium truncate text-xs sm:text-sm">{capitalize(pokemon.name)}</p>
                <div className="flex justify-center mt-1 gap-1 flex-wrap">
                  {pokemon.types.map(type => (
                    <span
                      key={type.type.name}
                      className="px-1 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-xs"
                      style={{ backgroundColor: getTypeColor(type.type.name) }}
                    >
                      {capitalize(type.type.name)}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    )
  }
  
  // Render battle screen
  const renderBattleScreen = () => {
    return (
      <div className="bg-purple-900 bg-opacity-50 rounded-lg p-4 sm:p-6 relative overflow-hidden">
        {/* Battle Grid Background */}
        <div className="absolute inset-0 synthwave-grid opacity-30"></div>
        
        <div className="relative">
          {/* Battle Header */}
          <div className="flex justify-between items-center mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold neon-text-secondary">Battle</h2>
            <div className="flex items-center space-x-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  navigate('/')
                }}
                className="p-1 sm:p-2 rounded-md bg-gray-700 hover:bg-gray-600"
              >
                <X size={16} />
              </motion.button>
            </div>
          </div>
          
          {/* Battle Arena */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6 relative">
            {/* Player Pokemon */}
            <div className="bg-black bg-opacity-30 rounded-lg p-3 sm:p-4">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <h3 className="font-bold text-sm sm:text-base">{capitalize(playerPokemon.name)}</h3>
                  <p className="text-[10px] sm:text-xs text-gray-400">{formatPokemonId(playerPokemon.id)}</p>
                </div>
                <div className="flex flex-wrap justify-end gap-1">
                  {playerPokemon.types.map(type => (
                    <span
                      key={type.type.name}
                      className="px-1 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-xs"
                      style={{ backgroundColor: getTypeColor(type.type.name) }}
                    >
                      {capitalize(type.type.name)}
                    </span>
                  ))}
                </div>
              </div>
              
              {/* HP Bar */}
              <div className="mb-3 sm:mb-4">
                <div className="flex justify-between text-[10px] sm:text-xs mb-1">
                  <span>HP</span>
                  <span>{playerCurrentHP}/{playerMaxHP}</span>
                </div>
                <div className="h-1.5 sm:h-2 w-full bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: '100%' }}
                    animate={{ width: `${getHPPercentage(playerCurrentHP, playerMaxHP)}%` }}
                    className={`h-full ${getHPColor(getHPPercentage(playerCurrentHP, playerMaxHP))}`}
                  ></motion.div>
                </div>
              </div>
              
              {/* Pokemon Image */}
              <div className="flex justify-center">
                <motion.img
                  animate={{
                    x: animatingAttack && !isPlayerTurn ? [0, -10, 10, -10, 0] : 0,
                    opacity: playerCurrentHP === 0 ? 0.5 : 1
                  }}
                  transition={{ duration: 0.5 }}
                  src={playerPokemon.sprites.back_default}
                  alt={playerPokemon.name}
                  className="w-24 h-24 sm:w-32 sm:h-32 object-contain pixel-art"
                />
              </div>
            </div>
            
            {/* Opponent Pokemon */}
            <div className="bg-black bg-opacity-30 rounded-lg p-3 sm:p-4">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <h3 className="font-bold text-sm sm:text-base">{capitalize(opponentPokemon.name)}</h3>
                  <p className="text-[10px] sm:text-xs text-gray-400">{formatPokemonId(opponentPokemon.id)}</p>
                </div>
                <div className="flex flex-wrap justify-end gap-1">
                  {opponentPokemon.types.map(type => (
                    <span
                      key={type.type.name}
                      className="px-1 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-xs"
                      style={{ backgroundColor: getTypeColor(type.type.name) }}
                    >
                      {capitalize(type.type.name)}
                    </span>
                  ))}
                </div>
              </div>
              
              {/* HP Bar */}
              <div className="mb-3 sm:mb-4">
                <div className="flex justify-between text-[10px] sm:text-xs mb-1">
                  <span>HP</span>
                  <span>{opponentCurrentHP}/{opponentMaxHP}</span>
                </div>
                <div className="h-1.5 sm:h-2 w-full bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: '100%' }}
                    animate={{ width: `${getHPPercentage(opponentCurrentHP, opponentMaxHP)}%` }}
                    className={`h-full ${getHPColor(getHPPercentage(opponentCurrentHP, opponentMaxHP))}`}
                  ></motion.div>
                </div>
              </div>
              
              {/* Pokemon Image */}
              <div className="flex justify-center">
                <motion.img
                  animate={{
                    x: animatingAttack && isPlayerTurn ? [0, -10, 10, -10, 0] : 0,
                    opacity: opponentCurrentHP === 0 ? 0.5 : 1
                  }}
                  transition={{ duration: 0.5 }}
                  src={opponentPokemon.sprites.front_default}
                  alt={opponentPokemon.name}
                  className="w-24 h-24 sm:w-32 sm:h-32 object-contain pixel-art"
                />
              </div>
            </div>
            
            {/* Battle Animation Overlay */}
            <AnimatePresence>
              {animatingAttack && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center z-10"
                >
                  <div className="bg-black bg-opacity-70 p-3 sm:p-4 rounded-md text-center">
                    <p className="font-bold text-sm sm:text-base">
                      {isPlayerTurn ? capitalize(playerPokemon.name) : capitalize(opponentPokemon.name)} used{' '}
                      <span className="neon-text">{lastMoveResult?.move}</span>!
                    </p>
                    {lastMoveResult?.effectivenessText && (
                      <p className="text-xs sm:text-sm mt-1">{lastMoveResult.effectivenessText}</p>
                    )}
                    {lastMoveResult?.criticalText && (
                      <p className="text-xs sm:text-sm mt-1 text-yellow-400">{lastMoveResult.criticalText}</p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Battle Controls */}
          <div className="bg-black bg-opacity-50 rounded-lg p-3 sm:p-4">
            {battleEnded ? (
              <div className="text-center">
                <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 neon-text">
                  {winner === 'player' ? 'You Win!' : 'You Lose!'}
                </h3>
                <p className="mb-4 text-sm sm:text-base">
                  {winner === 'player'
                    ? `${capitalize(playerPokemon.name)} defeated ${capitalize(opponentPokemon.name)}!`
                    : `${capitalize(opponentPokemon.name)} defeated ${capitalize(playerPokemon.name)}!`}
                </p>
                <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={startNewBattle}
                    className="px-3 sm:px-4 py-2 rounded-md bg-pink-600 hover:bg-pink-700 flex items-center text-xs sm:text-sm"
                  >
                    <RefreshCcw size={16} className="mr-2" />
                    Rematch
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setShowOpponentSelector(true)
                      setBattleStarted(false)
                      setBattleEnded(false)
                    }}
                    className="px-3 sm:px-4 py-2 rounded-md bg-purple-700 hover:bg-purple-600 flex items-center text-xs sm:text-sm"
                  >
                    <Swords size={16} className="mr-2" />
                    New Battle
                  </motion.button>
                </div>
              </div>
            ) : (
              <>
                <h3 className="font-bold mb-2 text-sm sm:text-base">
                  {isPlayerTurn ? 'Your Turn' : `${capitalize(opponentPokemon.name)}'s Turn`}
                </h3>
                
                {isPlayerTurn ? (
                  <div className="grid grid-cols-2 gap-2">
                    {playerMoves.map((move, index) => (
                      <motion.button
                        key={index}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handlePlayerMove(move)}
                        disabled={animatingAttack || !isPlayerTurn}
                        className={`px-3 sm:px-4 py-2 sm:py-3 rounded-md flex items-center justify-between text-xs sm:text-sm ${
                          animatingAttack || !isPlayerTurn
                            ? 'bg-gray-700 cursor-not-allowed'
                            : 'bg-purple-700 hover:bg-purple-600'
                        }`}
                        style={{
                          backgroundColor: !animatingAttack && isPlayerTurn ? getTypeColor(move.type) : undefined
                        }}
                      >
                        <span className="font-medium truncate">{move.name}</span>
                        <div className="flex items-center ml-1">
                          {index % 2 === 0 ? (
                            <Zap size={14} className="sm:ml-2" />
                          ) : (
                            <Shield size={14} className="sm:ml-2" />
                          )}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-3 sm:py-4">
                    <p className="text-sm sm:text-base">Waiting for opponent's move...</p>
                  </div>
                )}
              </>
            )}
          </div>
          
          {/* Battle Log */}
          <div className="mt-4 sm:mt-6">
            <h3 className="font-bold mb-2 text-sm sm:text-base">Battle Log</h3>
            <div className="bg-black bg-opacity-50 rounded-lg p-3 sm:p-4 max-h-32 sm:max-h-40 overflow-y-auto">
              {battleLog.length === 0 ? (
                <p className="text-center text-gray-500 text-xs sm:text-sm">Battle log will appear here...</p>
              ) : (
                <div className="space-y-1 sm:space-y-2">
                  {battleLog.map((log, index) => (
                    <div key={index} className="text-xs sm:text-sm">
                      <span className="text-gray-400">Turn {log.turn}:</span>{' '}
                      <span className={log.attacker === 'player' ? 'text-cyan-400' : 'text-pink-400'}>
                        {capitalize(log.attackerName)}
                      </span>{' '}
                      used <span className="font-bold">{log.move}</span> on{' '}
                      <span className={log.attacker === 'opponent' ? 'text-cyan-400' : 'text-pink-400'}>
                        {capitalize(log.defenderName)}
                      </span>
                      {log.damage > 0 ? (
                        <span> for <span className="text-red-400">{log.damage} damage</span></span>
                      ) : (
                        <span> but it <span className="text-gray-400">had no effect</span></span>
                      )}
                      {log.criticalText && <span className="text-yellow-400"> (Critical hit!)</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="text-white">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center mb-4 sm:mb-6">
          <Swords size={24} className="mr-2 sm:mr-3 text-pink-500" />
          <h1 className="text-2xl sm:text-3xl font-bold neon-text">Pokémon Battle</h1>
        </div>
        
        {showPokemonSelector && renderPokemonSelection()}
        {showOpponentSelector && renderOpponentSelection()}
        {battleStarted && renderBattleScreen()}
      </motion.div>
    </div>
  )
}

export default Battle
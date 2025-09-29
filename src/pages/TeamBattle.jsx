import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocation, useNavigate } from 'react-router-dom'
import { Users, RefreshCcw, Zap, Shield, ArrowLeft, X } from 'lucide-react'
import usePokeAPI from '../hooks/usePokeAPI'
import { useTeams } from '../contexts/TeamsContext'
import { useHistory } from '../contexts/HistoryContext'
import { 
  getPossibleMoves, 
  battleTurn, 
  selectAIMove,
  applyDifficulty,
  simulateTeamBattle
} from '../utils/battleUtils'
import { capitalize, formatPokemonId, getTypeColor } from '../utils/formatUtils'

const TeamBattle = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { addBattleToHistory } = useHistory()
  const { teams, getActiveTeam } = useTeams()
  const { fetchPokemon, pokemonList, fetchPokemonList, loading } = usePokeAPI()
  
  // Battle states
  const [playerTeam, setPlayerTeam] = useState([])
  const [opponentTeam, setOpponentTeam] = useState([])
  const [showTeamSelector, setShowTeamSelector] = useState(true)
  const [showOpponentSelector, setShowOpponentSelector] = useState(false)
  const [difficulty, setDifficulty] = useState('normal')
  const [battleStarted, setBattleStarted] = useState(false)
  const [battleEnded, setBattleEnded] = useState(false)
  const [winner, setWinner] = useState(null)
  const [battleLog, setBattleLog] = useState([])
  
  // Active Pokemon indices
  const [activePlayerPokemonIndex, setActivePlayerPokemonIndex] = useState(0)
  const [activeOpponentPokemonIndex, setActiveOpponentPokemonIndex] = useState(0)
  
  // Battle state
  const [currentTurn, setCurrentTurn] = useState(0)
  const [isPlayerTurn, setIsPlayerTurn] = useState(true)
  const [animatingAttack, setAnimatingAttack] = useState(false)
  const [lastMoveResult, setLastMoveResult] = useState(null)
  const [showSwitchPokemonMenu, setShowSwitchPokemonMenu] = useState(false)
  
  // Pokemon HP states
  const [playerTeamHP, setPlayerTeamHP] = useState([])
  const [opponentTeamHP, setOpponentTeamHP] = useState([])
  
  // Check if a team ID was passed in the URL
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const teamId = params.get('team')
    
    if (teamId) {
      const team = teams.find(t => t.id === teamId)
      if (team && team.pokemon.length > 0) {
        setPlayerTeam(team.pokemon)
        setShowTeamSelector(false)
        setShowOpponentSelector(true)
      }
    }
    
    // Load list of Pokemon for opponent selection
    fetchPokemonList()
  }, [location, teams, fetchPokemonList])
  
  // Initialize HP when teams are set
  useEffect(() => {
    if (playerTeam.length > 0 && opponentTeam.length > 0) {
      // Initialize player team HP
      const playerHP = playerTeam.map(pokemon => {
        const hp = pokemon.stats.find(s => s.stat.name === 'hp').base_stat
        return { current: hp, max: hp }
      })
      setPlayerTeamHP(playerHP)
      
      // Initialize opponent team HP
      const opponentHP = opponentTeam.map(pokemon => {
        const hp = pokemon.stats.find(s => s.stat.name === 'hp').base_stat
        return { current: hp, max: hp }
      })
      setOpponentTeamHP(opponentHP)
      
      // Determine who goes first based on speed of first Pokemon
      const playerSpeed = playerTeam[0].stats.find(s => s.stat.name === 'speed').base_stat
      const opponentSpeed = opponentTeam[0].stats.find(s => s.stat.name === 'speed').base_stat
      const playerFirst = playerSpeed >= opponentSpeed
      setIsPlayerTurn(playerFirst)
    }
  }, [playerTeam, opponentTeam])
  
  // Trigger opponent's first attack if they're faster and battle just started
  useEffect(() => {
    // If opponent goes first and battle has started, trigger their attack
    if (battleStarted && !battleEnded && !isPlayerTurn && !animatingAttack && 
        playerTeam.length > 0 && opponentTeam.length > 0 && 
        playerTeamHP.length > 0 && opponentTeamHP.length > 0 &&
        currentTurn === 0 && !showSwitchPokemonMenu) {
      
      setTimeout(() => {
        handleOpponentMove();
      }, 1000);
    }
  }, [battleStarted, isPlayerTurn, playerTeamHP, opponentTeamHP]);
  
  // Handle selecting player team
  const handleSelectPlayerTeam = (team) => {
    setPlayerTeam(team.pokemon)
    setShowTeamSelector(false)
    setShowOpponentSelector(true)
  }
  
  // Handle generating random opponent team
  const handleRandomOpponentTeam = () => {
    if (pokemonList.length >= 6) {
      // Get 6 random Pokemon
      const shuffled = [...pokemonList].sort(() => 0.5 - Math.random())
      const randomTeam = shuffled.slice(0, 6)
      setOpponentTeam(randomTeam)
      setShowOpponentSelector(false)
      setBattleStarted(true)
    }
  }
  
  // Handle selecting custom opponent team
  const handleSelectOpponentTeam = (team) => {
    setOpponentTeam(team.pokemon)
    setShowOpponentSelector(false)
    setBattleStarted(true)
  }
  
  // Start a new battle
  const startNewBattle = () => {
    setBattleEnded(false)
    setWinner(null)
    setBattleLog([])
    setCurrentTurn(0)
    setActivePlayerPokemonIndex(0)
    setActiveOpponentPokemonIndex(0)
    
    // Reset HP
    if (playerTeam.length > 0 && opponentTeam.length > 0) {
      // Reset player team HP
      const playerHP = playerTeam.map(pokemon => {
        const hp = pokemon.stats.find(s => s.stat.name === 'hp').base_stat
        return { current: hp, max: hp }
      })
      setPlayerTeamHP(playerHP)
      
      // Reset opponent team HP
      const opponentHP = opponentTeam.map(pokemon => {
        const hp = pokemon.stats.find(s => s.stat.name === 'hp').base_stat
        return { current: hp, max: hp }
      })
      setOpponentTeamHP(opponentHP)
      
      // Determine who goes first based on speed
      const playerSpeed = playerTeam[0].stats.find(s => s.stat.name === 'speed').base_stat
      const opponentSpeed = opponentTeam[0].stats.find(s => s.stat.name === 'speed').base_stat
      const playerFirst = playerSpeed >= opponentSpeed
      setIsPlayerTurn(playerFirst)
    }
    
    setBattleStarted(true)
    
    // The opponent's first attack will be triggered by the useEffect when battleStarted
    // becomes true and isPlayerTurn is false
  }
  
  // Handle player move selection
  const handlePlayerMove = (move) => {
    if (animatingAttack || !isPlayerTurn || battleEnded) return
    
    setAnimatingAttack(true)
    
    // Get active Pokemon
    const activePlayerPokemon = playerTeam[activePlayerPokemonIndex]
    const activeOpponentPokemon = applyDifficulty(opponentTeam[activeOpponentPokemonIndex], difficulty)
    
    // Calculate damage
    const result = battleTurn(activePlayerPokemon, activeOpponentPokemon, move)
    
    // Update opponent HP
    const newOpponentTeamHP = [...opponentTeamHP]
    newOpponentTeamHP[activeOpponentPokemonIndex].current = Math.max(
      0, 
      newOpponentTeamHP[activeOpponentPokemonIndex].current - result.damage
    )
    
    // Add to battle log
    const logEntry = {
      turn: currentTurn + 1,
      attacker: 'player',
      attackerName: activePlayerPokemon.name,
      defenderName: activeOpponentPokemon.name,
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
      setOpponentTeamHP(newOpponentTeamHP)
      setAnimatingAttack(false)
      
      // Check if opponent Pokemon fainted
      if (newOpponentTeamHP[activeOpponentPokemonIndex].current === 0) {
        // Find next available opponent Pokemon
        let nextOpponentIndex = -1
        for (let i = 0; i < opponentTeamHP.length; i++) {
          if (i !== activeOpponentPokemonIndex && opponentTeamHP[i].current > 0) {
            nextOpponentIndex = i
            break
          }
        }
        
        // Check if all opponent Pokemon fainted
        if (nextOpponentIndex === -1) {
          // Player wins
          setBattleEnded(true)
          setWinner('player')
          
          // Add battle to history
          addBattleToHistory({
            type: 'team',
            playerTeam: playerTeam.map(pokemon => ({
              id: pokemon.id,
              name: pokemon.name,
              sprite: pokemon.sprites.front_default
            })),
            opponentTeam: opponentTeam.map(pokemon => ({
              id: pokemon.id,
              name: pokemon.name,
              sprite: pokemon.sprites.front_default
            })),
            winner: 'player',
            difficulty,
            turns: currentTurn + 1
          })
        } else {
          // Switch to next opponent Pokemon
          setActiveOpponentPokemonIndex(nextOpponentIndex)
          
          // Add switch to battle log
          setBattleLog(prevLog => [
            ...prevLog, 
            {
              turn: currentTurn + 1,
              action: 'switch',
              team: 'opponent',
              newPokemonName: opponentTeam[nextOpponentIndex].name,
              newPokemonIndex: nextOpponentIndex
            }
          ])
          
          // Switch to player's turn after a delay
          setTimeout(() => {
            setIsPlayerTurn(true)
          }, 1000)
        }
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
    if (battleEnded || animatingAttack) return
    
    setAnimatingAttack(true)
    
    // Get active Pokemon
    const activePlayerPokemon = playerTeam[activePlayerPokemonIndex]
    const activeOpponentPokemon = applyDifficulty(opponentTeam[activeOpponentPokemonIndex], difficulty)
    
    // Select a move for the opponent
    const opponentMove = selectAIMove(activeOpponentPokemon, activePlayerPokemon)
    
    // Calculate damage
    const result = battleTurn(activeOpponentPokemon, activePlayerPokemon, opponentMove)
    
    // Update player HP
    const newPlayerTeamHP = [...playerTeamHP]
    newPlayerTeamHP[activePlayerPokemonIndex].current = Math.max(
      0, 
      newPlayerTeamHP[activePlayerPokemonIndex].current - result.damage
    )
    
    // Add to battle log
    const logEntry = {
      turn: currentTurn + 1,
      attacker: 'opponent',
      attackerName: activeOpponentPokemon.name,
      defenderName: activePlayerPokemon.name,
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
      setPlayerTeamHP(newPlayerTeamHP)
      setAnimatingAttack(false)
      
      // Check if player Pokemon fainted
      if (newPlayerTeamHP[activePlayerPokemonIndex].current === 0) {
        // Find next available player Pokemon
        let nextPlayerIndex = -1
        for (let i = 0; i < playerTeamHP.length; i++) {
          if (i !== activePlayerPokemonIndex && playerTeamHP[i].current > 0) {
            nextPlayerIndex = i
            break
          }
        }
        
        // Check if all player Pokemon fainted
        if (nextPlayerIndex === -1) {
          // Opponent wins
          setBattleEnded(true)
          setWinner('opponent')
          
          // Add battle to history
          addBattleToHistory({
            type: 'team',
            playerTeam: playerTeam.map(pokemon => ({
              id: pokemon.id,
              name: pokemon.name,
              sprite: pokemon.sprites.front_default
            })),
            opponentTeam: opponentTeam.map(pokemon => ({
              id: pokemon.id,
              name: pokemon.name,
              sprite: pokemon.sprites.front_default
            })),
            winner: 'opponent',
            difficulty,
            turns: currentTurn + 1
          })
        } else {
          // Show switch Pokemon menu
          setShowSwitchPokemonMenu(true)
        }
      } else {
        // Switch back to player's turn
        setIsPlayerTurn(true)
      }
    }, 1500)
  }
  
  // Handle switching player Pokemon
  const handleSwitchPlayerPokemon = (index) => {
    if (playerTeamHP[index].current === 0) return
    
    setActivePlayerPokemonIndex(index)
    setShowSwitchPokemonMenu(false)
    
    // Add switch to battle log
    setBattleLog(prevLog => [
      ...prevLog, 
      {
        turn: currentTurn + 1,
        action: 'switch',
        team: 'player',
        newPokemonName: playerTeam[index].name,
        newPokemonIndex: index
      }
    ])
    
    // Switch to player's turn
    setIsPlayerTurn(true)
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
  
  // Render team selection screen
  const renderTeamSelection = () => {
    return (
      <div className="bg-purple-900 bg-opacity-50 rounded-lg p-6">
        <h2 className="text-xl font-bold mb-4 neon-text-secondary">Select Your Team</h2>
        
        {teams.length === 0 ? (
          <div className="text-center py-6">
            <p>You don't have any teams yet. Create a team in the Teams section first.</p>
            <button
              onClick={() => navigate('/teams')}
              className="mt-4 px-4 py-2 rounded-md bg-pink-600 hover:bg-pink-700"
            >
              Create a Team
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.filter(team => team.pokemon && team.pokemon.length > 0).map(team => (
              <motion.div
                key={team.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-black bg-opacity-50 rounded-lg p-4 cursor-pointer border border-purple-800 hover:border-pink-500"
                onClick={() => handleSelectPlayerTeam(team)}
              >
                <h3 className="font-bold mb-2">{team.name}</h3>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-1">
                  {team.pokemon.map(pokemon => (
                    <div key={pokemon.id} className="text-center">
                      <img
                        src={pokemon.sprites.front_default}
                        alt={pokemon.name}
                        className="w-12 h-12 mx-auto pixel-art"
                      />
                      <p className="text-xs truncate">{capitalize(pokemon.name)}</p>
                    </div>
                  ))}
                  
                  {/* Empty slots */}
                  {Array.from({ length: 6 - team.pokemon.length }).map((_, index) => (
                    <div 
                      key={`empty-${index}`}
                      className="bg-purple-800 bg-opacity-30 rounded-md p-1 flex items-center justify-center min-h-12"
                    >
                      <p className="text-xs text-gray-500">+</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    )
  }
  
  // Render opponent selection
  const renderOpponentSelection = () => {
    return (
      <div className="bg-purple-900 bg-opacity-50 rounded-lg p-6">
        <h2 className="text-xl font-bold mb-4 neon-text-secondary">Select Opponent Team</h2>
        
        <div className="mb-6">
          <h3 className="text-md font-semibold mb-2">Difficulty</h3>
          <div className="flex space-x-3">
            {['easy', 'normal', 'hard', 'expert'].map(level => (
              <button
                key={level}
                onClick={() => setDifficulty(level)}
                className={`px-3 py-1 rounded-full text-sm ${
                  difficulty === level ? 'neon-border-secondary' : 'bg-purple-800'
                }`}
              >
                {capitalize(level)}
              </button>
            ))}
          </div>
        </div>
        
        <div className="mb-4 flex space-x-3">
          <button
            onClick={handleRandomOpponentTeam}
            className="px-4 py-2 rounded-md bg-pink-600 hover:bg-pink-700 flex items-center"
          >
            <RefreshCcw size={16} className="mr-2" />
            Random Opponent Team
          </button>
          
          <button
            onClick={() => {
              setShowOpponentSelector(false)
              setShowTeamSelector(true)
            }}
            className="px-4 py-2 rounded-md bg-gray-700 hover:bg-gray-600 flex items-center"
          >
            <ArrowLeft size={16} className="mr-2" />
            Back
          </button>
        </div>
        
        {teams.length > 0 && (
          <>
            <h3 className="text-md font-semibold mb-2">Or select one of your teams as opponent:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teams.filter(team => team.pokemon && team.pokemon.length > 0).map(team => (
                <motion.div
                  key={team.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-black bg-opacity-50 rounded-lg p-4 cursor-pointer border border-purple-800 hover:border-pink-500"
                  onClick={() => handleSelectOpponentTeam(team)}
                >
                  <h3 className="font-bold mb-2">{team.name}</h3>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-1">
                    {team.pokemon.map(pokemon => (
                      <div key={pokemon.id} className="text-center">
                        <img
                          src={pokemon.sprites.front_default}
                          alt={pokemon.name}
                          className="w-12 h-12 mx-auto pixel-art"
                        />
                        <p className="text-xs truncate">{capitalize(pokemon.name)}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    )
  }
  
  // Render battle screen
  const renderBattleScreen = () => {
    if (!playerTeam.length || !opponentTeam.length) return null
    
    const activePlayerPokemon = playerTeam[activePlayerPokemonIndex]
    const activeOpponentPokemon = opponentTeam[activeOpponentPokemonIndex]
    const playerMoves = getPossibleMoves(activePlayerPokemon)
    
    return (
      <div className="bg-purple-900 bg-opacity-50 rounded-lg p-6 relative overflow-hidden">
        {/* Battle Grid Background */}
        <div className="absolute inset-0 synthwave-grid opacity-30"></div>
        
        <div className="relative">
          {/* Battle Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold neon-text-secondary">Team Battle</h2>
            <div className="flex items-center space-x-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  navigate('/')
                }}
                className="p-2 rounded-md bg-gray-700 hover:bg-gray-600"
              >
                <X size={16} />
              </motion.button>
            </div>
          </div>
          
          {/* Team Status Indicators */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            {/* Player Team Status */}
            <div className="bg-black bg-opacity-30 rounded-lg p-3">
              <h3 className="text-sm font-semibold mb-2">Your Team</h3>
              <div className="flex flex-wrap gap-2">
                {playerTeam.map((pokemon, index) => (
                  <div 
                    key={index} 
                    className={`relative rounded-full p-1 ${
                      index === activePlayerPokemonIndex 
                        ? 'neon-border-secondary' 
                        : playerTeamHP[index]?.current === 0 
                          ? 'opacity-50' 
                          : ''
                    }`}
                  >
                    <img 
                      src={pokemon.sprites.front_default} 
                      alt={pokemon.name} 
                      className="w-10 h-10 pixel-art"
                    />
                    {/* HP Indicator */}
                    <div className="absolute -bottom-1 left-0 right-0 h-1 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${getHPColor(getHPPercentage(
                          playerTeamHP[index]?.current || 0, 
                          playerTeamHP[index]?.max || 1
                        ))}`}
                        style={{ width: `${getHPPercentage(
                          playerTeamHP[index]?.current || 0, 
                          playerTeamHP[index]?.max || 1
                        )}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Opponent Team Status */}
            <div className="bg-black bg-opacity-30 rounded-lg p-3">
              <h3 className="text-sm font-semibold mb-2">Opponent Team</h3>
              <div className="flex flex-wrap gap-2">
                {opponentTeam.map((pokemon, index) => (
                  <div 
                    key={index} 
                    className={`relative rounded-full p-1 ${
                      index === activeOpponentPokemonIndex 
                        ? 'neon-border' 
                        : opponentTeamHP[index]?.current === 0 
                          ? 'opacity-50' 
                          : ''
                    }`}
                  >
                    <img 
                      src={pokemon.sprites.front_default} 
                      alt={pokemon.name} 
                      className="w-10 h-10 pixel-art"
                    />
                    {/* HP Indicator */}
                    <div className="absolute -bottom-1 left-0 right-0 h-1 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${getHPColor(getHPPercentage(
                          opponentTeamHP[index]?.current || 0, 
                          opponentTeamHP[index]?.max || 1
                        ))}`}
                        style={{ width: `${getHPPercentage(
                          opponentTeamHP[index]?.current || 0, 
                          opponentTeamHP[index]?.max || 1
                        )}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Battle Arena */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 relative">
            {/* Player Pokemon */}
            <div className="bg-black bg-opacity-30 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <h3 className="font-bold">{capitalize(activePlayerPokemon.name)}</h3>
                  <p className="text-xs text-gray-400">{formatPokemonId(activePlayerPokemon.id)}</p>
                </div>
                <div className="flex space-x-1">
                  {activePlayerPokemon.types.map(type => (
                    <span
                      key={type.type.name}
                      className="px-2 py-0.5 rounded-full text-xs"
                      style={{ backgroundColor: getTypeColor(type.type.name) }}
                    >
                      {capitalize(type.type.name)}
                    </span>
                  ))}
                </div>
              </div>
              
              {/* HP Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1">
                  <span>HP</span>
                  <span>
                    {playerTeamHP[activePlayerPokemonIndex]?.current || 0}/
                    {playerTeamHP[activePlayerPokemonIndex]?.max || 0}
                  </span>
                </div>
                <div className="h-2 w-full bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    animate={{ 
                      width: `${getHPPercentage(
                        playerTeamHP[activePlayerPokemonIndex]?.current || 0, 
                        playerTeamHP[activePlayerPokemonIndex]?.max || 1
                      )}%` 
                    }}
                    className={`h-full ${getHPColor(getHPPercentage(
                      playerTeamHP[activePlayerPokemonIndex]?.current || 0, 
                      playerTeamHP[activePlayerPokemonIndex]?.max || 1
                    ))}`}
                  ></motion.div>
                </div>
              </div>
              
              {/* Pokemon Image */}
              <div className="flex justify-center">
                <motion.img
                  animate={{
                    x: animatingAttack && !isPlayerTurn ? [0, -10, 10, -10, 0] : 0,
                    opacity: playerTeamHP[activePlayerPokemonIndex]?.current === 0 ? 0.5 : 1
                  }}
                  transition={{ duration: 0.5 }}
                  src={activePlayerPokemon.sprites.back_default}
                  alt={activePlayerPokemon.name}
                  className="w-32 h-32 object-contain pixel-art"
                />
              </div>
            </div>
            
            {/* Opponent Pokemon */}
            <div className="bg-black bg-opacity-30 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <h3 className="font-bold">{capitalize(activeOpponentPokemon.name)}</h3>
                  <p className="text-xs text-gray-400">{formatPokemonId(activeOpponentPokemon.id)}</p>
                </div>
                <div className="flex space-x-1">
                  {activeOpponentPokemon.types.map(type => (
                    <span
                      key={type.type.name}
                      className="px-2 py-0.5 rounded-full text-xs"
                      style={{ backgroundColor: getTypeColor(type.type.name) }}
                    >
                      {capitalize(type.type.name)}
                    </span>
                  ))}
                </div>
              </div>
              
              {/* HP Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1">
                  <span>HP</span>
                  <span>
                    {opponentTeamHP[activeOpponentPokemonIndex]?.current || 0}/
                    {opponentTeamHP[activeOpponentPokemonIndex]?.max || 0}
                  </span>
                </div>
                <div className="h-2 w-full bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    animate={{ 
                      width: `${getHPPercentage(
                        opponentTeamHP[activeOpponentPokemonIndex]?.current || 0, 
                        opponentTeamHP[activeOpponentPokemonIndex]?.max || 1
                      )}%` 
                    }}
                    className={`h-full ${getHPColor(getHPPercentage(
                      opponentTeamHP[activeOpponentPokemonIndex]?.current || 0, 
                      opponentTeamHP[activeOpponentPokemonIndex]?.max || 1
                    ))}`}
                  ></motion.div>
                </div>
              </div>
              
              {/* Pokemon Image */}
              <div className="flex justify-center">
                <motion.img
                  animate={{
                    x: animatingAttack && isPlayerTurn ? [0, -10, 10, -10, 0] : 0,
                    opacity: opponentTeamHP[activeOpponentPokemonIndex]?.current === 0 ? 0.5 : 1
                  }}
                  transition={{ duration: 0.5 }}
                  src={activeOpponentPokemon.sprites.front_default}
                  alt={activeOpponentPokemon.name}
                  className="w-32 h-32 object-contain pixel-art"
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
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="bg-black bg-opacity-70 p-4 rounded-md text-center">
                    <p className="font-bold">
                      {isPlayerTurn 
                        ? capitalize(activePlayerPokemon.name) 
                        : capitalize(activeOpponentPokemon.name)} used{' '}
                      <span className="neon-text">{lastMoveResult?.move}</span>!
                    </p>
                    {lastMoveResult?.effectivenessText && (
                      <p className="text-sm mt-1">{lastMoveResult.effectivenessText}</p>
                    )}
                    {lastMoveResult?.criticalText && (
                      <p className="text-sm mt-1 text-yellow-400">{lastMoveResult.criticalText}</p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Battle Controls */}
          <div className="bg-black bg-opacity-50 rounded-lg p-4">
            {battleEnded ? (
              <div className="text-center">
                <h3 className="text-2xl font-bold mb-4 neon-text">
                  {winner === 'player' ? 'You Win!' : 'You Lose!'}
                </h3>
                <p className="mb-4">
                  {winner === 'player'
                    ? `Your team defeated the opponent team!`
                    : `Your team was defeated by the opponent team!`}
                </p>
                <div className="flex justify-center space-x-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={startNewBattle}
                    className="px-4 py-2 rounded-md bg-pink-600 hover:bg-pink-700 flex items-center"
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
                    className="px-4 py-2 rounded-md bg-purple-700 hover:bg-purple-600 flex items-center"
                  >
                    <Users size={16} className="mr-2" />
                    New Team Battle
                  </motion.button>
                </div>
              </div>
            ) : showSwitchPokemonMenu ? (
              <div>
                <h3 className="font-bold mb-3">Switch Pokémon</h3>
                <p className="text-sm mb-3">Your {capitalize(activePlayerPokemon.name)} fainted! Choose your next Pokémon:</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                  {playerTeam.map((pokemon, index) => (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleSwitchPlayerPokemon(index)}
                      disabled={playerTeamHP[index].current === 0 || index === activePlayerPokemonIndex}
                      className={`p-2 rounded-md text-center ${
                        playerTeamHP[index].current === 0 || index === activePlayerPokemonIndex
                          ? 'bg-gray-700 opacity-50 cursor-not-allowed'
                          : 'bg-purple-700 hover:bg-purple-600'
                      }`}
                    >
                      <img
                        src={pokemon.sprites.front_default}
                        alt={pokemon.name}
                        className="w-12 h-12 mx-auto pixel-art"
                      />
                      <p className="text-xs font-medium truncate">{capitalize(pokemon.name)}</p>
                      <div className="mt-1 h-1 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${getHPColor(getHPPercentage(
                            playerTeamHP[index].current,
                            playerTeamHP[index].max
                          ))}`}
                          style={{ width: `${getHPPercentage(
                            playerTeamHP[index].current,
                            playerTeamHP[index].max
                          )}%` }}
                        ></div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold">
                    {isPlayerTurn ? 'Your Turn' : `${capitalize(activeOpponentPokemon.name)}'s Turn`}
                  </h3>
                  {isPlayerTurn && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowSwitchPokemonMenu(true)}
                      disabled={animatingAttack}
                      className={`px-3 py-1 rounded-md text-sm ${
                        animatingAttack ? 'bg-gray-700 cursor-not-allowed' : 'bg-purple-700 hover:bg-purple-600'
                      }`}
                    >
                      Switch Pokémon
                    </motion.button>
                  )}
                </div>
                
                {isPlayerTurn ? (
                  <div className="grid grid-cols-2 gap-2">
                    {playerMoves.map((move, index) => (
                      <motion.button
                        key={index}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handlePlayerMove(move)}
                        disabled={animatingAttack || !isPlayerTurn}
                        className={`px-4 py-3 rounded-md flex items-center justify-between ${
                          animatingAttack || !isPlayerTurn
                            ? 'bg-gray-700 cursor-not-allowed'
                            : 'hover:bg-purple-600'
                        }`}
                        style={{
                          backgroundColor: !animatingAttack && isPlayerTurn ? getTypeColor(move.type) : undefined
                        }}
                      >
                        <span className="font-medium">{move.name}</span>
                        <div className="flex items-center">
                          {index % 2 === 0 ? (
                            <Zap size={16} className="ml-2" />
                          ) : (
                            <Shield size={16} className="ml-2" />
                          )}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p>Waiting for opponent's move...</p>
                  </div>
                )}
              </>
            )}
          </div>
          
          {/* Battle Log */}
          <div className="mt-6">
            <h3 className="font-bold mb-2">Battle Log</h3>
            <div className="bg-black bg-opacity-50 rounded-lg p-4 max-h-40 overflow-y-auto">
              {battleLog.length === 0 ? (
                <p className="text-center text-gray-500">Battle log will appear here...</p>
              ) : (
                <div className="space-y-2">
                  {battleLog.map((log, index) => (
                    <div key={index} className="text-sm">
                      {log.action === 'switch' ? (
                        <span>
                          <span className="text-gray-400">Turn {index + 1}:</span>{' '}
                          <span className={log.team === 'player' ? 'text-cyan-400' : 'text-pink-400'}>
                            {log.team === 'player' ? 'You' : 'Opponent'}
                          </span>{' '}
                          switched to <span className="font-bold">{capitalize(log.newPokemonName)}</span>
                        </span>
                      ) : (
                        <span>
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
                        </span>
                      )}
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
        <div className="flex items-center mb-6">
          <Users size={28} className="mr-3 text-cyan-500" />
          <h1 className="text-3xl font-bold neon-text">Team Battle</h1>
        </div>
        
        {showTeamSelector && renderTeamSelection()}
        {showOpponentSelector && renderOpponentSelection()}
        {battleStarted && renderBattleScreen()}
      </motion.div>
    </div>
  )
}

export default TeamBattle
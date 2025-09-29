import { useState } from 'react'
import { motion } from 'framer-motion'
import { History as HistoryIcon, Trash2, Filter, ChevronDown, ChevronUp } from 'lucide-react'
import { useHistory } from '../contexts/HistoryContext'
import { capitalize, formatTimestamp } from '../utils/formatUtils'
import { Link } from 'react-router-dom'

const History = () => {
  const { battleHistory, clearHistory } = useHistory()
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    type: 'all',
    result: 'all',
    difficulty: 'all'
  })
  const [sortBy, setSortBy] = useState('newest')
  const [confirmClear, setConfirmClear] = useState(false)
  const [expandedBattleId, setExpandedBattleId] = useState(null)
  
  // Toggle filters visibility
  const toggleFilters = () => {
    setShowFilters(!showFilters)
  }
  
  // Handle filter change
  const handleFilterChange = (filterType, value) => {
    setFilters({ ...filters, [filterType]: value })
  }
  
  // Handle sort change
  const handleSortChange = (value) => {
    setSortBy(value)
  }
  
  // Toggle battle details expanded view
  const toggleBattleDetails = (battleId) => {
    if (expandedBattleId === battleId) {
      setExpandedBattleId(null)
    } else {
      setExpandedBattleId(battleId)
    }
  }
  
  // Apply filters and sorting to battle history
  const getFilteredAndSortedHistory = () => {
    // Apply filters
    let filteredHistory = [...battleHistory]
    
    if (filters.type !== 'all') {
      filteredHistory = filteredHistory.filter(battle => battle.type === filters.type)
    }
    
    if (filters.result !== 'all') {
      filteredHistory = filteredHistory.filter(battle => battle.winner === filters.result)
    }
    
    if (filters.difficulty !== 'all') {
      filteredHistory = filteredHistory.filter(battle => battle.difficulty === filters.difficulty)
    }
    
    // Apply sorting
    filteredHistory.sort((a, b) => {
      const aTime = new Date(a.timestamp).getTime()
      const bTime = new Date(b.timestamp).getTime()
      
      if (sortBy === 'newest') {
        return bTime - aTime
      } else {
        return aTime - bTime
      }
    })
    
    return filteredHistory
  }

  const filteredAndSortedHistory = getFilteredAndSortedHistory()

  return (
    <div className="text-white">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <HistoryIcon size={28} className="mr-3 text-cyan-500" />
            <h1 className="text-3xl font-bold neon-text">Battle History</h1>
          </div>
          
          <div className="flex items-center space-x-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleFilters}
              className="px-3 py-2 rounded-md bg-purple-900 hover:bg-purple-800 flex items-center"
            >
              <Filter size={16} className="mr-2" />
              Filters
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setConfirmClear(true)}
              className="px-3 py-2 rounded-md bg-red-900 hover:bg-red-800 flex items-center"
              disabled={battleHistory.length === 0}
            >
              <Trash2 size={16} className="mr-2" />
              Clear History
            </motion.button>
          </div>
        </div>
        
        {/* Filters Panel */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-6 p-4 bg-purple-900 bg-opacity-70 rounded-md"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <h3 className="text-sm font-semibold mb-2">Battle Type</h3>
                <select
                  value={filters.type}
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                  className="w-full p-2 bg-purple-800 rounded-md"
                >
                  <option value="all">All Types</option>
                  <option value="1v1">1v1 Battle</option>
                  <option value="team">Team Battle</option>
                </select>
              </div>
              
              <div>
                <h3 className="text-sm font-semibold mb-2">Result</h3>
                <select
                  value={filters.result}
                  onChange={(e) => handleFilterChange('result', e.target.value)}
                  className="w-full p-2 bg-purple-800 rounded-md"
                >
                  <option value="all">All Results</option>
                  <option value="player">Victories</option>
                  <option value="opponent">Defeats</option>
                </select>
              </div>
              
              <div>
                <h3 className="text-sm font-semibold mb-2">Difficulty</h3>
                <select
                  value={filters.difficulty}
                  onChange={(e) => handleFilterChange('difficulty', e.target.value)}
                  className="w-full p-2 bg-purple-800 rounded-md"
                >
                  <option value="all">All Difficulties</option>
                  <option value="easy">Easy</option>
                  <option value="normal">Normal</option>
                  <option value="hard">Hard</option>
                  <option value="expert">Expert</option>
                </select>
              </div>
              
              <div>
                <h3 className="text-sm font-semibold mb-2">Sort By</h3>
                <select
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="w-full p-2 bg-purple-800 rounded-md"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}
        
        {/* Battle History List */}
        {battleHistory.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-purple-900 bg-opacity-50 rounded-lg p-6 text-center"
          >
            <HistoryIcon size={64} className="mx-auto mb-4 text-gray-500" />
            <h2 className="text-xl font-semibold mb-2">No Battle History</h2>
            <p className="text-gray-400 mb-4">
              Your battle history will appear here after you've completed some battles.
            </p>
            <Link to="/battle">
              <button
                className="px-4 py-2 rounded-md bg-pink-600 hover:bg-pink-700 inline-flex items-center"
              >
                Start a Battle
              </button>
            </Link>
          </motion.div>
        ) : filteredAndSortedHistory.length === 0 ? (
          <div className="text-center p-4 bg-purple-900 bg-opacity-30 rounded-md">
            No battles match your filters. Try different filter settings.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAndSortedHistory.map((battle, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`bg-purple-900 bg-opacity-50 rounded-lg overflow-hidden border ${
                  battle.winner === 'player' 
                    ? 'border-cyan-700' 
                    : 'border-pink-700'
                }`}
              >
                {/* Battle Summary */}
                <div 
                  className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center cursor-pointer"
                  onClick={() => toggleBattleDetails(index)}
                >
                  <div className="flex items-center mb-3 md:mb-0">
                    <div 
                      className={`mr-3 px-2 py-1 rounded-md text-xs font-semibold ${
                        battle.type === '1v1' ? 'bg-purple-700' : 'bg-blue-700'
                      }`}
                    >
                      {battle.type === '1v1' ? '1v1 Battle' : 'Team Battle'}
                    </div>
                    <div 
                      className={`mr-3 px-2 py-1 rounded-md text-xs font-semibold ${
                        battle.winner === 'player' ? 'bg-green-700' : 'bg-red-700'
                      }`}
                    >
                      {battle.winner === 'player' ? 'Victory' : 'Defeat'}
                    </div>
                    <div className="mr-3 px-2 py-1 bg-gray-700 rounded-md text-xs font-semibold">
                      {capitalize(battle.difficulty)}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between w-full md:w-auto">
                    <div className="text-sm text-gray-400">
                      {formatTimestamp(battle.timestamp)}
                    </div>
                    <div className="ml-4">
                      {expandedBattleId === index ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Battle Details (expanded view) */}
                {expandedBattleId === index && (
                  <div className="px-4 pb-4 pt-2 border-t border-purple-700">
                    {battle.type === '1v1' ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-black bg-opacity-30 p-3 rounded-md">
                          <h3 className="text-sm font-semibold mb-2 text-cyan-400">Your Pokémon</h3>
                          <div className="flex items-center">
                            <img 
                              src={battle.playerPokemon.sprite} 
                              alt={battle.playerPokemon.name}
                              className="w-16 h-16 mr-3 pixel-art" 
                            />
                            <div>
                              <p className="font-medium">{capitalize(battle.playerPokemon.name)}</p>
                              <p className="text-xs text-gray-400">#{battle.playerPokemon.id}</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="bg-black bg-opacity-30 p-3 rounded-md">
                          <h3 className="text-sm font-semibold mb-2 text-pink-400">Opponent Pokémon</h3>
                          <div className="flex items-center">
                            <img 
                              src={battle.opponentPokemon.sprite} 
                              alt={battle.opponentPokemon.name}
                              className="w-16 h-16 mr-3 pixel-art" 
                            />
                            <div>
                              <p className="font-medium">{capitalize(battle.opponentPokemon.name)}</p>
                              <p className="text-xs text-gray-400">#{battle.opponentPokemon.id}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                          <div className="bg-black bg-opacity-30 p-3 rounded-md">
                            <h3 className="text-sm font-semibold mb-2 text-cyan-400">Your Team</h3>
                            <div className="flex flex-wrap gap-2">
                              {battle.playerTeam.map((pokemon, idx) => (
                                <div key={idx} className="text-center">
                                  <img 
                                    src={pokemon.sprite} 
                                    alt={pokemon.name}
                                    className="w-12 h-12 pixel-art" 
                                  />
                                  <p className="text-xs truncate max-w-10">{capitalize(pokemon.name)}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                          
                          <div className="bg-black bg-opacity-30 p-3 rounded-md">
                            <h3 className="text-sm font-semibold mb-2 text-pink-400">Opponent Team</h3>
                            <div className="flex flex-wrap gap-2">
                              {battle.opponentTeam.map((pokemon, idx) => (
                                <div key={idx} className="text-center">
                                  <img 
                                    src={pokemon.sprite} 
                                    alt={pokemon.name}
                                    className="w-12 h-12 pixel-art" 
                                  />
                                  <p className="text-xs truncate max-w-10">{capitalize(pokemon.name)}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div className="mt-3 text-sm text-gray-400">
                      Battle completed in {battle.turns} turns
                    </div>
                    
                    <div className="mt-3 flex justify-end">
                      {battle.type === '1v1' ? (
                        <Link to={`/battle?pokemon=${battle.playerPokemon.id}`}>
                          <button className="px-3 py-1 rounded-md bg-purple-700 hover:bg-purple-600 text-sm">
                            Battle Again
                          </button>
                        </Link>
                      ) : (
                        <Link to="/team-battle">
                          <button className="px-3 py-1 rounded-md bg-purple-700 hover:bg-purple-600 text-sm">
                            Team Battle
                          </button>
                        </Link>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
      
      {/* Clear History Confirmation Modal */}
      {confirmClear && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-purple-900 rounded-lg p-6 max-w-sm mx-4"
          >
            <h3 className="text-xl font-bold mb-4 neon-text-secondary">Clear Battle History?</h3>
            <p className="mb-6">
              Are you sure you want to clear your entire battle history? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setConfirmClear(false)}
                className="px-4 py-2 rounded-md bg-gray-700 hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  clearHistory()
                  setConfirmClear(false)
                }}
                className="px-4 py-2 rounded-md bg-red-600 hover:bg-red-700"
              >
                Clear
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default History
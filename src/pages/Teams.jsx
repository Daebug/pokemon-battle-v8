import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, Plus, Trash2, Edit2, X, Swords, Check, Loader } from 'lucide-react'
import { useTeams } from '../contexts/TeamsContext'
import { Link } from 'react-router-dom'
import { capitalize, formatPokemonId, getTypeColor } from '../utils/formatUtils'

const Teams = () => {
  const { 
    teams, 
    createTeam, 
    deleteTeam, 
    removePokemonFromTeam, 
    updateTeamName,
    setActiveTeam,
    loading,
    error
  } = useTeams()
  
  const [isCreatingTeam, setIsCreatingTeam] = useState(false)
  const [newTeamName, setNewTeamName] = useState('')
  const [confirmDeleteTeam, setConfirmDeleteTeam] = useState(false)
  const [teamToDelete, setTeamToDelete] = useState(null)
  const [editingTeam, setEditingTeam] = useState(null)
  const [editedTeamName, setEditedTeamName] = useState('')
  const [notification, setNotification] = useState(null)
  
  // Handle create team
  const handleCreateTeam = () => {
    if (newTeamName.trim()) {
      createTeam(newTeamName.trim())
      setNewTeamName('')
      setIsCreatingTeam(false)
    }
  }
  
  // Open delete team confirmation
  const openDeleteTeamConfirm = (teamId) => {
    setTeamToDelete(teamId)
    setConfirmDeleteTeam(true)
  }
  
  // Close delete team confirmation
  const closeDeleteTeamConfirm = () => {
    setTeamToDelete(null)
    setConfirmDeleteTeam(false)
  }
  
  // Handle delete team confirmation
  const handleDeleteTeamConfirm = () => {
    if (teamToDelete) {
      deleteTeam(teamToDelete)
      closeDeleteTeamConfirm()
    }
  }
  
  // Start editing team name
  const startEditingTeam = (team) => {
    setEditingTeam(team.id)
    setEditedTeamName(team.name)
  }
  
  // Save edited team name
  const saveEditedTeam = async (teamId) => {
    if (!editedTeamName.trim()) {
      setNotification({
        type: 'error',
        message: 'Team name cannot be empty'
      })
      setTimeout(() => setNotification(null), 3000)
      return
    }
    
    try {
      const success = await updateTeamName(teamId, editedTeamName.trim())
      
      if (success) {
        setEditingTeam(null)
        setEditedTeamName('')
        setNotification({
          type: 'success',
          message: 'Team name updated successfully!'
        })
        setTimeout(() => setNotification(null), 3000)
      } else {
        setNotification({
          type: 'error',
          message: 'Failed to update team name. Please try again.'
        })
        setTimeout(() => setNotification(null), 3000)
      }
    } catch (error) {
      console.error('Error updating team name:', error)
      setNotification({
        type: 'error',
        message: 'Failed to update team name. Please try again.'
      })
      setTimeout(() => setNotification(null), 3000)
    }
  }
  
  // Cancel editing team name
  const cancelEditingTeam = () => {
    setEditingTeam(null)
    setEditedTeamName('')
  }
  
  // Set as active team for battles
  const handleSetActiveTeam = (teamId) => {
    setActiveTeam(teamId)
  }
  
  if (loading) {
    return (
      <div className="text-white flex justify-center items-center h-64">
        <div className="flex flex-col items-center">
          <Loader className="w-10 h-10 animate-spin text-pink-500 mb-2" />
          <p>Loading teams...</p>
        </div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="text-white bg-red-800 bg-opacity-50 rounded-lg p-4 text-center">
        <p className="mb-2">{error}</p>
        <p className="text-sm">Please try refreshing the page.</p>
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
        <div className="flex items-center justify-between mb-4 sm:mb-6 flex-wrap gap-3">
          <div className="flex items-center">
            <Users size={24} className="mr-2 sm:mr-3 text-cyan-500" />
            <h1 className="text-2xl sm:text-3xl font-bold neon-text">Teams</h1>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsCreatingTeam(true)}
            className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-md bg-pink-600 hover:bg-pink-700 flex items-center text-xs sm:text-sm"
            disabled={isCreatingTeam}
          >
            <Plus size={16} className="mr-1" />
            New Team
          </motion.button>
        </div>
        
        {/* Create Team Form */}
        <AnimatePresence>
          {isCreatingTeam && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 p-3 sm:p-4 bg-purple-900 bg-opacity-70 rounded-md"
            >
              <h2 className="text-base sm:text-lg font-semibold mb-3 neon-text-secondary">Create New Team</h2>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
                <input
                  type="text"
                  placeholder="Enter team name..."
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  className="flex-1 py-2 px-4 rounded-md sm:rounded-l-md sm:rounded-r-none bg-purple-800 border border-purple-700 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
                  autoFocus
                />
                <div className="flex">
                  <button
                    onClick={handleCreateTeam}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-l-md sm:rounded-l-none sm:rounded-r-none bg-pink-600 hover:bg-pink-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-sm"
                    disabled={!newTeamName.trim()}
                  >
                    Create
                  </button>
                  <button
                    onClick={() => setIsCreatingTeam(false)}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-r-md sm:rounded-l-none bg-gray-700 hover:bg-gray-600 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Teams List */}
        {teams.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-purple-900 bg-opacity-50 rounded-lg p-4 sm:p-6 text-center"
          >
            <Users size={48} className="mx-auto mb-4 text-gray-500" />
            <h2 className="text-lg sm:text-xl font-semibold mb-2">No Teams Yet</h2>
            <p className="text-gray-400 mb-4 text-sm sm:text-base">
              You haven't created any teams yet. Create a team and add Pokémon to it for battles.
            </p>
            <button
              onClick={() => setIsCreatingTeam(true)}
              className="px-4 py-2 rounded-md bg-pink-600 hover:bg-pink-700 inline-flex items-center text-sm sm:text-base"
            >
              <Plus size={18} className="mr-1" />
              Create Your First Team
            </button>
          </motion.div>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            {teams.map(team => (
              <motion.div
                key={team.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-purple-900 bg-opacity-50 rounded-lg overflow-hidden neon-border"
              >
                {/* Team Header */}
                <div className="p-3 sm:p-4 bg-black bg-opacity-50 flex items-center justify-between flex-wrap gap-2">
                  {editingTeam === team.id ? (
                    <div className="flex items-center flex-1 min-w-0">
                      <input
                        type="text"
                        value={editedTeamName}
                        onChange={(e) => setEditedTeamName(e.target.value)}
                        className="flex-1 py-1 px-2 rounded-md bg-purple-800 border border-purple-700 focus:outline-none text-sm"
                        autoFocus
                      />
                      <button
                        onClick={() => saveEditedTeam(team.id)}
                        className="ml-2 p-1 rounded-md bg-green-600 hover:bg-green-700"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        onClick={cancelEditingTeam}
                        className="ml-1 p-1 rounded-md bg-gray-700 hover:bg-gray-600"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <h2 className="text-base sm:text-xl font-bold neon-text-secondary truncate pr-2">{team.name}</h2>
                  )}
                  
                  <div className="flex items-center space-x-2">
                    <Link to={`/team-battle?team=${team.id}`}>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-1.5 sm:p-2 rounded-md bg-purple-800 hover:bg-purple-700"
                        title="Battle with this team"
                      >
                        <Swords size={16} />
                      </motion.button>
                    </Link>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => startEditingTeam(team)}
                      className="p-1.5 sm:p-2 rounded-md bg-purple-800 hover:bg-purple-700"
                      title="Edit team name"
                    >
                      <Edit2 size={16} />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => openDeleteTeamConfirm(team.id)}
                      className="p-1.5 sm:p-2 rounded-md bg-purple-800 hover:bg-purple-700 text-red-400"
                      title="Delete team"
                    >
                      <Trash2 size={16} />
                    </motion.button>
                  </div>
                </div>
                
                {/* Team Pokemon */}
                <div className="p-3 sm:p-4">
                  {team.pokemon && team.pokemon.length === 0 ? (
                    <p className="text-center text-gray-400 py-4 sm:py-6 text-sm sm:text-base">
                      No Pokémon in this team yet. Add Pokémon from the Pokédex.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3">
                      {team.pokemon && team.pokemon.map(pokemon => (
                        <div key={pokemon.id} className="relative group">
                          <Link to={`/pokemon/${pokemon.id}`}>
                            <motion.div
                              whileHover={{ scale: 1.05 }}
                              className="bg-purple-800 bg-opacity-50 rounded-lg p-2 text-center"
                            >
                              <img
                                src={pokemon.sprites.front_default}
                                alt={pokemon.name}
                                className="w-16 h-16 sm:w-20 sm:h-20 mx-auto pixel-art"
                              />
                              <p className="text-xs sm:text-sm font-medium truncate">{capitalize(pokemon.name)}</p>
                              <p className="text-[10px] sm:text-xs text-gray-400">{formatPokemonId(pokemon.id)}</p>
                              <div className="mt-1 flex justify-center gap-1">
                                {pokemon.types.map(type => (
                                  <span
                                    key={type.type.name}
                                    className="px-1 py-0.5 rounded-full text-[8px] sm:text-xs"
                                    style={{ backgroundColor: getTypeColor(type.type.name) }}
                                  >
                                    {type.type.name.charAt(0).toUpperCase()}
                                  </span>
                                ))}
                              </div>
                            </motion.div>
                          </Link>
                          
                          {/* Remove Button */}
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            className="absolute top-1 right-1 p-1 sm:p-1.5 rounded-full bg-black bg-opacity-70 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => removePokemonFromTeam(team.id, pokemon.id)}
                          >
                            <X size={12} className="sm:w-4 sm:h-4" />
                          </motion.button>
                        </div>
                      ))}
                      
                      {/* Empty Slots */}
                      {team.pokemon && Array.from({ length: 6 - team.pokemon.length }).map((_, index) => (
                        <div 
                          key={`empty-${index}`}
                          className="bg-purple-800 bg-opacity-30 rounded-lg p-2 flex items-center justify-center border border-dashed border-purple-700 min-h-16 sm:min-h-24"
                        >
                          <p className="text-[10px] sm:text-xs text-gray-500">Empty Slot</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
      
      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-20 left-1/2 transform -translate-x-1/2 px-4 py-2 rounded-md z-50 ${
              notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'
            }`}
          >
            <p className="text-white text-sm">{notification.message}</p>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Delete Team Confirmation Modal */}
      {confirmDeleteTeam && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-purple-900 rounded-lg p-4 sm:p-6 max-w-sm w-full"
          >
            <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 neon-text-secondary">Delete Team?</h3>
            <p className="mb-4 sm:mb-6 text-sm sm:text-base">
              Are you sure you want to delete this team? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={closeDeleteTeamConfirm}
                className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-md bg-gray-700 hover:bg-gray-600 text-sm sm:text-base"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteTeamConfirm}
                className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-md bg-red-600 hover:bg-red-700 text-sm sm:text-base"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default Teams
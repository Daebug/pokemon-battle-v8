import { createContext, useState, useEffect, useContext } from 'react'
import { 
  getTeams, 
  createTeam as createTeamOnServer, 
  updateTeam as updateTeamOnServer,
  deleteTeam as deleteTeamOnServer,
  initializeDatabase
} from '../services/jsonServer'

const TeamsContext = createContext()

export const useTeams = () => useContext(TeamsContext)

export const TeamsProvider = ({ children }) => {
  const [teams, setTeams] = useState([])
  const [activeTeamId, setActiveTeamId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Initialize database and load teams on mount
  useEffect(() => {
    const initializeAndLoad = async () => {
      try {
        setLoading(true)
        // Initialize the database if needed
        await initializeDatabase()
        
        // Load teams from server
        const teamsData = await getTeams()
        setTeams(teamsData)
        setLoading(false)
      } catch (err) {
        console.error('Error initializing teams:', err)
        setError('Failed to load teams. Using local storage as fallback.')
        
        // Fallback to localStorage if server fails
        const storedTeams = localStorage.getItem('pokemonTeams')
        if (storedTeams) {
          setTeams(JSON.parse(storedTeams))
        }
        setLoading(false)
      }
    }
    
    initializeAndLoad()
  }, [])
  
  // Save teams to localStorage as a backup whenever they change
  useEffect(() => {
    localStorage.setItem('pokemonTeams', JSON.stringify(teams))
  }, [teams])
  
  // Create a new team
  const createTeam = async (teamName) => {
    try {
      const newTeam = {
        name: teamName,
        pokemon: []
      }
      
      // Create team on server
      const createdTeam = await createTeamOnServer(newTeam)
      
      // Update local state
      setTeams([...teams, createdTeam])
      return createdTeam.id
    } catch (err) {
      console.error('Error creating team:', err)
      
      // Fallback to local creation if server fails
      const localTeam = {
        id: Date.now().toString(),
        name: teamName,
        pokemon: []
      }
      setTeams([...teams, localTeam])
      return localTeam.id
    }
  }
  
  // Delete a team
  const deleteTeam = async (teamId) => {
    try {
      // Delete team on server
      await deleteTeamOnServer(teamId)
      
      // Update local state
      setTeams(teams.filter(team => team.id !== teamId))
      if (activeTeamId === teamId) {
        setActiveTeamId(null)
      }
    } catch (err) {
      console.error('Error deleting team:', err)
      
      // Optimistic update even if server fails
      setTeams(teams.filter(team => team.id !== teamId))
      if (activeTeamId === teamId) {
        setActiveTeamId(null)
      }
    }
  }
  
  // Update team name
  const updateTeamName = async (teamId, newName) => {
    try {
      const teamToUpdate = teams.find(team => team.id === teamId)
      
      if (!teamToUpdate) return false
      
      if (!newName.trim()) {
        throw new Error('Team name cannot be empty')
      }
      
      const updatedTeam = { 
        ...teamToUpdate, 
        name: newName.trim() 
      }
      
      // Update team on server
      await updateTeamOnServer(teamId, updatedTeam)
      
      // Update local state
      setTeams(teams.map(team => team.id === teamId ? updatedTeam : team))
      return true
    } catch (err) {
      console.error('Error updating team name:', err)
      return false
    }
  }
  
  // Add a Pokemon to a team
  const addPokemonToTeam = async (teamId, pokemon) => {
    const teamToUpdate = teams.find(team => team.id === teamId)
    
    if (!teamToUpdate) return
    
    // Only add if team has less than 6 Pokemon and Pokemon isn't already in team
    if (teamToUpdate.pokemon.length >= 6 || teamToUpdate.pokemon.some(p => p.id === pokemon.id)) {
      console.log("Cannot add pokemon to team:", 
                  teamToUpdate.pokemon.length >= 6 ? "Team is full" : "Pokemon already in team")
      return
    }
    
    try {
      const updatedTeam = { 
        ...teamToUpdate, 
        pokemon: [...teamToUpdate.pokemon, pokemon] 
      }
      
      // Update team on server
      await updateTeamOnServer(teamId, updatedTeam)
      
      // Update local state
      setTeams(teams.map(team => team.id === teamId ? updatedTeam : team))
    } catch (err) {
      console.error('Error adding pokemon to team:', err)
      
      // Optimistic update even if server fails
      setTeams(teams.map(team => {
        if (team.id === teamId) {
          return { ...team, pokemon: [...team.pokemon, pokemon] }
        }
        return team
      }))
    }
  }
  
  // Remove a Pokemon from a team
  const removePokemonFromTeam = async (teamId, pokemonId) => {
    const teamToUpdate = teams.find(team => team.id === teamId)
    
    if (!teamToUpdate) return
    
    try {
      const updatedTeam = { 
        ...teamToUpdate, 
        pokemon: teamToUpdate.pokemon.filter(p => p.id !== pokemonId) 
      }
      
      // Update team on server
      await updateTeamOnServer(teamId, updatedTeam)
      
      // Update local state
      setTeams(teams.map(team => team.id === teamId ? updatedTeam : team))
    } catch (err) {
      console.error('Error removing pokemon from team:', err)
      
      // Optimistic update even if server fails
      setTeams(teams.map(team => {
        if (team.id === teamId) {
          return { ...team, pokemon: team.pokemon.filter(p => p.id !== pokemonId) }
        }
        return team
      }))
    }
  }
  
  // Set the active team
  const setActiveTeam = (teamId) => {
    setActiveTeamId(teamId)
  }
  
  // Get the active team
  const getActiveTeam = () => {
    return teams.find(team => team.id === activeTeamId) || null
  }
  
  return (
    <TeamsContext.Provider value={{ 
      teams, 
      createTeam, 
      deleteTeam, 
      addPokemonToTeam, 
      removePokemonFromTeam,
      updateTeamName,
      setActiveTeam,
      getActiveTeam,
      activeTeamId,
      loading,
      error
    }}>
      {children}
    </TeamsContext.Provider>
  )
}
import { createContext, useState, useEffect, useContext } from 'react'
import { 
  getBattleHistory, 
  addBattleHistory as addBattleToServer, 
  clearBattleHistory as clearHistoryOnServer,
  initializeDatabase
} from '../services/jsonServer'

const HistoryContext = createContext()

export const useHistory = () => useContext(HistoryContext)

export const HistoryProvider = ({ children }) => {
  const [battleHistory, setBattleHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Initialize database and load battle history on mount
  useEffect(() => {
    const initializeAndLoad = async () => {
      try {
        setLoading(true)
        // Initialize the database if needed
        await initializeDatabase()
        
        // Load battle history from server
        const historyData = await getBattleHistory()
        setBattleHistory(historyData)
        setLoading(false)
      } catch (err) {
        console.error('Error initializing battle history:', err)
        setError('Failed to load battle history. Using local storage as fallback.')
        
        // Fallback to localStorage if server fails
        const storedHistory = localStorage.getItem('pokemonBattleHistory')
        if (storedHistory) {
          setBattleHistory(JSON.parse(storedHistory))
        }
        setLoading(false)
      }
    }
    
    initializeAndLoad()
  }, [])
  
  // Save battle history to localStorage as a backup whenever it changes
  useEffect(() => {
    localStorage.setItem('pokemonBattleHistory', JSON.stringify(battleHistory))
  }, [battleHistory])
  
  // Add a battle to history
  const addBattleToHistory = async (battle) => {
    const battleWithTimestamp = {
      ...battle,
      timestamp: new Date().toISOString()
    }
    
    try {
      // Add to server
      const addedBattle = await addBattleToServer(battleWithTimestamp)
      
      // Update local state
      setBattleHistory([addedBattle, ...battleHistory])
    } catch (err) {
      console.error('Error adding battle to history:', err)
      
      // Optimistic update even if server fails
      setBattleHistory([battleWithTimestamp, ...battleHistory])
    }
  }
  
  // Clear battle history
  const clearHistory = async () => {
    try {
      // Clear on server
      await clearHistoryOnServer()
      
      // Update local state
      setBattleHistory([])
    } catch (err) {
      console.error('Error clearing battle history:', err)
      
      // Optimistic update even if server fails
      setBattleHistory([])
    }
  }
  
  return (
    <HistoryContext.Provider value={{ 
      battleHistory, 
      addBattleToHistory, 
      clearHistory,
      loading,
      error
    }}>
      {children}
    </HistoryContext.Provider>
  )
}
import { initializeDatabase } from './jsonServer'

// Initialize the database as soon as the application loads
export const initializeApp = async () => {
  try {
    console.log('Initializing database...')
    await initializeDatabase()
    console.log('Database initialized successfully!')
  } catch (error) {
    console.error('Failed to initialize database:', error)
    console.warn('App will fall back to localStorage for data persistence')
  }
}

// Export a single instance to be used in the application
export default { initializeApp }
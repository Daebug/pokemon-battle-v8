import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Zap, Heart, Users, Swords, History, Database } from 'lucide-react'
import { useState, useEffect } from 'react'

const Layout = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const location = useLocation()
  
  const navItems = [
    { path: '/', label: 'Pokedex', icon: <Database className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { path: '/favorites', label: 'Favorites', icon: <Heart className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { path: '/teams', label: 'Teams', icon: <Users className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { path: '/battle', label: 'Battle', icon: <Swords className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { path: '/team-battle', label: 'Team Battle', icon: <Zap className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { path: '/history', label: 'History', icon: <History className="w-4 h-4 sm:w-5 sm:h-5" /> }
  ]

  // Handle scroll for header styling
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }
    
    window.addEventListener('scroll', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMenuOpen(false)
  }, [location.pathname])

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)
  
  return (
    <div className="min-h-screen synthwave-grid">
      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 ${
        isScrolled ? 'bg-black bg-opacity-80' : 'bg-opacity-50 bg-black'
      } backdrop-blur-md transition-all duration-300`}>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex justify-between h-14 sm:h-16 items-center">
            <div className="flex items-center">
              <Link to="/" className="flex items-center">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center"
                >
                  <span className="text-base sm:text-xl font-bold neon-text mr-1 sm:mr-2">Synthwave</span>
                  <span className="text-base sm:text-xl font-bold neon-text-secondary">Pokémon</span>
                </motion.div>
              </Link>
            </div>
            
            {/* Desktop navigation */}
            <nav className="hidden md:flex space-x-1 lg:space-x-4">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-2 lg:px-3 py-2 rounded-md text-xs lg:text-sm font-medium hover:bg-purple-800 hover:bg-opacity-50 transition-colors
                    ${location.pathname === item.path ? 'neon-text-secondary' : 'text-gray-300'}`}
                >
                  {item.icon}
                  <span className="ml-1 lg:ml-2">{item.label}</span>
                </Link>
              ))}
            </nav>
            
            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={toggleMenu}
                className="text-gray-300 hover:text-white focus:outline-none p-1"
                aria-label="Toggle menu"
              >
                {isMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>
        </div>
        
        {/* Mobile navigation */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden"
            >
              <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-purple-900 bg-opacity-90">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center px-3 py-2 rounded-md text-sm font-medium hover:bg-purple-800
                      ${location.pathname === item.path ? 'neon-text-secondary' : 'text-gray-300'}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.icon}
                    <span className="ml-2">{item.label}</span>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      
      {/* Main content */}
      <main className="pt-16 sm:pt-20 pb-10 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-screen">
        {children}
      </main>
      
      {/* Footer */}
      <footer className="bg-purple-900 bg-opacity-70 py-4 text-white text-center text-xs">
        <p>© 2025 Synthwave Pokémon Battle Game</p>
        <p className="mt-1">Powered by PokeAPI</p>
        <p className="mt-2">
          <a 
            href="http://localhost:3001" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-cyan-300 hover:text-cyan-100 underline"
          >
            JSON Server API
          </a>
        </p>
      </footer>
    </div>
  )
}

export default Layout
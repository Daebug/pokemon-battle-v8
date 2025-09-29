import { Routes, Route } from 'react-router-dom'
import { FavoritesProvider } from './contexts/FavoritesContext'
import { TeamsProvider } from './contexts/TeamsContext'
import { HistoryProvider } from './contexts/HistoryContext'
import Layout from './components/Layout/Layout'
import Pokedex from './pages/Pokedex'
import PokemonDetail from './pages/PokemonDetail'
import Favorites from './pages/Favorites'
import Teams from './pages/Teams'
import Battle from './pages/Battle'
import TeamBattle from './pages/TeamBattle'
import History from './pages/History'

function App() {
  return (
    <FavoritesProvider>
      <TeamsProvider>
        <HistoryProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<Pokedex />} />
              <Route path="/pokemon/:id" element={<PokemonDetail />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/teams" element={<Teams />} />
              <Route path="/battle" element={<Battle />} />
              <Route path="/team-battle" element={<TeamBattle />} />
              <Route path="/history" element={<History />} />
            </Routes>
          </Layout>
        </HistoryProvider>
      </TeamsProvider>
    </FavoritesProvider>
  )
}

export default App
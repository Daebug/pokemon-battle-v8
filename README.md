# Pokemon Synthwave Battle

A retro-styled Pokemon battle application with synthwave aesthetics, built with React, featuring a complete Pokedex, team management, and turn-based battle system.

## Features

### Core Features
- **Pokedex**: Browse and search through all Pokemon with pagination
- **Pokemon Details**: View detailed information including stats, types, abilities, and evolution chains
- **Favorites**: Save your favorite Pokemon for quick access
- **Team Builder**: Create and manage custom teams (up to 6 Pokemon per team)
- **Battle System**:
  - Single Pokemon vs Pokemon battles
  - Team vs Team battles (6v6)
  - Turn-based combat with move selection
  - Type effectiveness calculations
  - Multiple difficulty levels (Easy, Normal, Hard)
- **Battle History**: Track all your past battles with detailed results

### Technical Features
- Data persistence using JSON Server
- PokeAPI integration with client-side caching (24-hour cache duration)
- Responsive design with Tailwind CSS
- Smooth animations with Framer Motion
- Context API for state management
- React Router for navigation

## Tech Stack

- **Frontend**: React 19.0.0
- **Styling**: Tailwind CSS 4.1.4
- **Animations**: Framer Motion 12.7.4
- **Routing**: React Router DOM 7.5.1
- **HTTP Client**: Axios 1.8.4
- **Backend**: JSON Server 1.0.0-beta.3 (local database)
- **Build Tool**: Vite 6.3.1
- **Icons**: Lucide React & React Icons

## Project Structure

```
src/
├── components/
│   ├── Layout/
│   │   └── Layout.jsx          # Main layout with navigation
│   └── pokedex/
│       ├── PokemonCard.jsx     # Pokemon card component
│       └── Pagination.jsx      # Pagination controls
├── contexts/
│   ├── FavoritesContext.jsx    # Favorites state management
│   ├── TeamsContext.jsx        # Teams state management
│   └── HistoryContext.jsx      # Battle history state management
├── hooks/
│   └── usePokeAPI.js           # Custom hook for PokeAPI integration
├── pages/
│   ├── Pokedex.jsx             # Main Pokedex page
│   ├── PokemonDetail.jsx       # Pokemon detail page
│   ├── Favorites.jsx           # Favorites page
│   ├── Teams.jsx               # Team management page
│   ├── Battle.jsx              # Single battle page
│   ├── TeamBattle.jsx          # Team battle page
│   └── History.jsx             # Battle history page
├── services/
│   ├── pokeAPI.js              # PokeAPI service with caching
│   ├── jsonServer.js           # JSON Server integration
│   └── dbInitializer.js        # Database initialization
├── utils/
│   ├── battleUtils.js          # Battle mechanics and calculations
│   └── formatUtils.js          # Formatting utilities
├── App.jsx                     # Main app component with routes
├── main.jsx                    # Application entry point
└── index.css                   # Global styles
```

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

## Running the Application

### Development Mode

Run both the Vite dev server and JSON Server concurrently:
```bash
npm run dev:all
```

Or run them separately:
```bash
# Terminal 1 - Vite dev server
npm run dev

# Terminal 2 - JSON Server (API on port 3001)
npm run server
```

### Other Commands

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## API Integration

The application uses:
- **PokeAPI** (`https://pokeapi.co/api/v2`) for Pokemon data
- **JSON Server** (port 3001) for local data persistence (favorites, teams, battle history)

### Caching
- Pokemon data is cached client-side for 24 hours to minimize API requests
- Cache is automatically cleared for expired entries every hour

### JSON Server Endpoints

- `GET /favorites` - Get all favorite Pokemon
- `POST /favorites` - Add a Pokemon to favorites
- `DELETE /favorites/:id` - Remove a Pokemon from favorites
- `GET /teams` - Get all teams
- `POST /teams` - Create a new team
- `PUT /teams/:id` - Update a team
- `DELETE /teams/:id` - Delete a team
- `GET /battleHistory` - Get battle history
- `POST /battleHistory` - Add a battle to history

## Battle System

### Battle Mechanics
- Turn-based combat system
- Type effectiveness calculations using official Pokemon type chart
- Damage calculations based on:
  - Attacker/defender stats (Attack, Defense, Special Attack, Special Defense)
  - Move power and type
  - Type effectiveness multipliers
  - Critical hits and STAB (Same Type Attack Bonus)
- AI opponent with difficulty-based move selection:
  - **Easy**: Random move selection
  - **Normal**: Balanced strategy
  - **Hard**: Optimal move selection for maximum damage

### Battle Flow
1. Select your Pokemon and opponent
2. Choose difficulty level
3. Select moves during your turn
4. Watch the battle unfold with animations
5. View battle results and save to history

## Data Persistence

Data is stored in `public/db.json` and includes:
- Favorites list
- Custom teams with up to 6 Pokemon each
- Battle history with complete battle logs

## Routes

- `/` - Pokedex (main page)
- `/pokemon/:id` - Pokemon details
- `/favorites` - Favorite Pokemon
- `/teams` - Team management
- `/battle` - Single battle
- `/team-battle` - Team battle
- `/history` - Battle history

## Styling

The application features a retro synthwave aesthetic with:
- Press Start 2P font for authentic retro feel
- Purple/pink gradient themes
- Neon glow effects
- Smooth animations and transitions
- Responsive design for all screen sizes

## Acknowledgements

- [PokeAPI](https://pokeapi.co/) - Pokemon data
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Framer Motion](https://www.framer.com/motion/) - Animations
- [Lucide Icons](https://lucide.dev/) - Icons
- [JSON Server](https://github.com/typicode/json-server) - Mock API

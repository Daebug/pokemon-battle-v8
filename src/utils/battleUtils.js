import { getPokemonTypeEffectiveness } from '../services/pokeAPI'

// Type effectiveness matrix
const TYPE_EFFECTIVENESS = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fighting: 2, poison: 0.5, bug: 0.5, dragon: 2, dark: 2, steel: 0.5 }
}

// Get move effectiveness multiplier
export const getMoveEffectiveness = (moveType, defenderTypes) => {
  let effectiveness = 1
  
  defenderTypes.forEach(defenderType => {
    const typeEffectiveness = TYPE_EFFECTIVENESS[moveType.toLowerCase()]
    if (typeEffectiveness && typeEffectiveness[defenderType.toLowerCase()] !== undefined) {
      effectiveness *= typeEffectiveness[defenderType.toLowerCase()]
    }
  })
  
  return effectiveness
}

// Calculate damage based on attack, defense, and effectiveness
export const calculateDamage = (attacker, defender, move) => {
  // Extract types from defender
  const defenderTypes = defender.types.map(type => type.type.name)
  
  // Base damage formula (simplified from the games)
  const level = 50 // Default level
  
  // Determine if physical or special move
  // For simplicity, let's say odd index moves are physical, even are special
  const isPhysical = move.index % 2 === 0 
  
  // Get attacker's attack stat and defender's defense stat
  const attackStat = isPhysical ? attacker.stats.find(s => s.stat.name === 'attack').base_stat : 
                                attacker.stats.find(s => s.stat.name === 'special-attack').base_stat
  
  const defenseStat = isPhysical ? defender.stats.find(s => s.stat.name === 'defense').base_stat : 
                                 defender.stats.find(s => s.stat.name === 'special-defense').base_stat
  
  // Calculate move effectiveness
  const effectiveness = getMoveEffectiveness(move.type, defenderTypes)
  
  // Base power (would normally come from the move data)
  const basePower = move.power || 60
  
  // Calculate damage using a simplified version of the Pokémon damage formula
  let damage = Math.floor(
    ((2 * level / 5 + 2) * basePower * attackStat / defenseStat / 50) + 2
  )
  
  // Apply type effectiveness
  damage = Math.floor(damage * effectiveness)
  
  // Critical hit (10% chance)
  const isCritical = Math.random() < 0.1
  if (isCritical) {
    damage = Math.floor(damage * 1.5)
  }
  
  // Random factor (85-100%)
  const randomFactor = 0.85 + (Math.random() * 0.15)
  damage = Math.floor(damage * randomFactor)
  
  return {
    damage,
    effectiveness,
    isCritical
  }
}

// Get a list of possible moves for a Pokemon
export const getPossibleMoves = (pokemon, count = 4) => {
  // In a real implementation, we'd fetch actual move data
  // For simplicity, we'll generate some moves based on the Pokemon's types
  const moveTypes = pokemon.types.map(type => type.type.name)
  
  // Generate some moves
  const moves = []
  for (let i = 0; i < count; i++) {
    const moveType = moveTypes[i % moveTypes.length]
    
    moves.push({
      index: i,
      name: `${moveType.charAt(0).toUpperCase() + moveType.slice(1)} ${i % 2 === 0 ? 'Attack' : 'Beam'}`,
      type: moveType,
      power: 40 + (i * 20), // Power increases with index
      accuracy: 95 - (i * 5) // Accuracy decreases with index
    })
  }
  
  return moves
}

// Conduct a battle turn
export const battleTurn = (attacker, defender, move) => {
  const { damage, effectiveness, isCritical } = calculateDamage(attacker, defender, move)
  
  let effectivenessText = ''
  if (effectiveness > 1) {
    effectivenessText = "It's super effective!"
  } else if (effectiveness < 1 && effectiveness > 0) {
    effectivenessText = "It's not very effective..."
  } else if (effectiveness === 0) {
    effectivenessText = "It has no effect..."
  }
  
  const criticalText = isCritical ? "A critical hit!" : ""
  
  return {
    damage,
    effectiveness,
    isCritical,
    effectivenessText,
    criticalText
  }
}

// AI move selection for opponent
export const selectAIMove = (aiPokemon, playerPokemon) => {
  const possibleMoves = getPossibleMoves(aiPokemon)
  
  // Get player Pokemon types
  const playerTypes = playerPokemon.types.map(type => type.type.name)
  
  // Calculate potential damage for each move
  const movesWithDamage = possibleMoves.map(move => {
    const effectiveness = getMoveEffectiveness(move.type, playerTypes)
    return {
      ...move,
      potentialEffectiveness: effectiveness
    }
  })
  
  // Sort by effectiveness, then by power for equally effective moves
  movesWithDamage.sort((a, b) => {
    if (b.potentialEffectiveness !== a.potentialEffectiveness) {
      return b.potentialEffectiveness - a.potentialEffectiveness
    }
    return b.power - a.power
  })
  
  // Add some randomness (don't always pick the best move)
  const randomFactor = Math.random()
  
  // 70% of the time, pick the most effective move
  if (randomFactor < 0.7) {
    return movesWithDamage[0]
  } 
  // 30% of the time, pick a random move
  else {
    const randomIndex = Math.floor(Math.random() * movesWithDamage.length)
    return movesWithDamage[randomIndex]
  }
}

// Determine battle difficulty factors
export const applyDifficulty = (pokemon, difficulty) => {
  let statMultiplier = 1
  
  switch (difficulty) {
    case 'easy':
      statMultiplier = 0.8
      break
    case 'normal':
      statMultiplier = 1
      break
    case 'hard':
      statMultiplier = 1.2
      break
    case 'expert':
      statMultiplier = 1.5
      break
    default:
      statMultiplier = 1
  }
  
  // Clone the Pokemon and adjust its stats
  const adjustedPokemon = JSON.parse(JSON.stringify(pokemon))
  
  adjustedPokemon.stats = adjustedPokemon.stats.map(stat => ({
    ...stat,
    base_stat: Math.floor(stat.base_stat * statMultiplier)
  }))
  
  return adjustedPokemon
}

// Simulate a complete single battle
export const simulateSingleBattle = (playerPokemon, aiPokemon, difficulty = 'normal') => {
  // Apply difficulty adjustments to AI Pokemon
  const adjustedAiPokemon = applyDifficulty(aiPokemon, difficulty)
  
  // Get max HP for both Pokemon
  const playerMaxHP = playerPokemon.stats.find(s => s.stat.name === 'hp').base_stat
  const aiMaxHP = adjustedAiPokemon.stats.find(s => s.stat.name === 'hp').base_stat
  
  // Current HP
  let playerCurrentHP = playerMaxHP
  let aiCurrentHP = aiMaxHP
  
  // Battle log
  const battleLog = []
  
  // Generate moves for both Pokemon
  const playerMoves = getPossibleMoves(playerPokemon)
  
  // Keep battling until one faints
  let isPlayerTurn = playerPokemon.stats.find(s => s.stat.name === 'speed').base_stat >= 
                     adjustedAiPokemon.stats.find(s => s.stat.name === 'speed').base_stat
  
  while (playerCurrentHP > 0 && aiCurrentHP > 0) {
    if (isPlayerTurn) {
      // For simulation, randomly select a player move
      const randomMoveIndex = Math.floor(Math.random() * playerMoves.length)
      const selectedMove = playerMoves[randomMoveIndex]
      
      // Calculate damage
      const turnResult = battleTurn(playerPokemon, adjustedAiPokemon, selectedMove)
      
      // Apply damage
      aiCurrentHP = Math.max(0, aiCurrentHP - turnResult.damage)
      
      // Add to battle log
      battleLog.push({
        turn: battleLog.length + 1,
        attacker: 'player',
        attackerName: playerPokemon.name,
        defenderName: aiPokemon.name,
        move: selectedMove.name,
        damage: turnResult.damage,
        effectiveness: turnResult.effectiveness,
        isCritical: turnResult.isCritical,
        effectivenessText: turnResult.effectivenessText,
        criticalText: turnResult.criticalText,
        playerHP: playerCurrentHP,
        playerMaxHP: playerMaxHP,
        aiHP: aiCurrentHP,
        aiMaxHP: aiMaxHP
      })
    } else {
      // AI selects a move
      const selectedMove = selectAIMove(adjustedAiPokemon, playerPokemon)
      
      // Calculate damage
      const turnResult = battleTurn(adjustedAiPokemon, playerPokemon, selectedMove)
      
      // Apply damage
      playerCurrentHP = Math.max(0, playerCurrentHP - turnResult.damage)
      
      // Add to battle log
      battleLog.push({
        turn: battleLog.length + 1,
        attacker: 'ai',
        attackerName: aiPokemon.name,
        defenderName: playerPokemon.name,
        move: selectedMove.name,
        damage: turnResult.damage,
        effectiveness: turnResult.effectiveness,
        isCritical: turnResult.isCritical,
        effectivenessText: turnResult.effectivenessText,
        criticalText: turnResult.criticalText,
        playerHP: playerCurrentHP,
        playerMaxHP: playerMaxHP,
        aiHP: aiCurrentHP,
        aiMaxHP: aiMaxHP
      })
    }
    
    // Switch turns
    isPlayerTurn = !isPlayerTurn
  }
  
  // Determine winner
  const winner = playerCurrentHP > 0 ? 'player' : 'ai'
  
  return {
    battleLog,
    winner,
    playerFinalHP: playerCurrentHP,
    aiFinalHP: aiCurrentHP
  }
}

// Simulate a team battle
export const simulateTeamBattle = (playerTeam, aiTeam, difficulty = 'normal') => {
  // Battle log
  const battleLog = []
  
  // Active Pokemon indices
  let playerActivePokemonIndex = 0
  let aiActivePokemonIndex = 0
  
  // Clone the teams to avoid modifying originals
  const playerTeamClone = JSON.parse(JSON.stringify(playerTeam))
  const aiTeamClone = JSON.parse(JSON.stringify(aiTeam))
  
  // Apply difficulty to all AI Pokemon
  aiTeamClone.forEach((pokemon, index) => {
    aiTeamClone[index] = applyDifficulty(pokemon, difficulty)
  })
  
  // Set current HP for all Pokemon
  playerTeamClone.forEach(pokemon => {
    pokemon.currentHP = pokemon.stats.find(s => s.stat.name === 'hp').base_stat
    pokemon.maxHP = pokemon.currentHP
  })
  
  aiTeamClone.forEach(pokemon => {
    pokemon.currentHP = pokemon.stats.find(s => s.stat.name === 'hp').base_stat
    pokemon.maxHP = pokemon.currentHP
  })
  
  // Determine first turn based on speed
  let isPlayerTurn = playerTeamClone[0].stats.find(s => s.stat.name === 'speed').base_stat >= 
                     aiTeamClone[0].stats.find(s => s.stat.name === 'speed').base_stat
  
  // Generate moves for all Pokemon
  playerTeamClone.forEach(pokemon => {
    pokemon.moves = getPossibleMoves(pokemon)
  })
  
  // Continue until one team has no Pokemon left
  while (playerTeamClone.some(p => p.currentHP > 0) && aiTeamClone.some(p => p.currentHP > 0)) {
    // Get active Pokemon
    const playerActivePokemon = playerTeamClone[playerActivePokemonIndex]
    const aiActivePokemon = aiTeamClone[aiActivePokemonIndex]
    
    if (isPlayerTurn) {
      // For simulation, randomly select a player move
      const randomMoveIndex = Math.floor(Math.random() * playerActivePokemon.moves.length)
      const selectedMove = playerActivePokemon.moves[randomMoveIndex]
      
      // Calculate damage
      const turnResult = battleTurn(playerActivePokemon, aiActivePokemon, selectedMove)
      
      // Apply damage
      aiActivePokemon.currentHP = Math.max(0, aiActivePokemon.currentHP - turnResult.damage)
      
      // Add to battle log
      battleLog.push({
        turn: battleLog.length + 1,
        attacker: 'player',
        attackerName: playerActivePokemon.name,
        defenderName: aiActivePokemon.name,
        move: selectedMove.name,
        damage: turnResult.damage,
        effectiveness: turnResult.effectiveness,
        isCritical: turnResult.isCritical,
        effectivenessText: turnResult.effectivenessText,
        criticalText: turnResult.criticalText,
        playerPokemon: playerActivePokemonIndex,
        aiPokemon: aiActivePokemonIndex,
        playerHP: playerActivePokemon.currentHP,
        playerMaxHP: playerActivePokemon.maxHP,
        aiHP: aiActivePokemon.currentHP,
        aiMaxHP: aiActivePokemon.maxHP
      })
      
      // Check if AI Pokemon fainted
      if (aiActivePokemon.currentHP === 0) {
        // Find next available AI Pokemon
        let nextAiPokemonIndex = -1
        for (let i = 0; i < aiTeamClone.length; i++) {
          if (aiTeamClone[i].currentHP > 0) {
            nextAiPokemonIndex = i
            break
          }
        }
        
        // If found, switch to that Pokemon
        if (nextAiPokemonIndex !== -1) {
          aiActivePokemonIndex = nextAiPokemonIndex
          
          // Add switching to battle log
          battleLog.push({
            turn: battleLog.length + 1,
            action: 'switch',
            team: 'ai',
            newPokemonName: aiTeamClone[aiActivePokemonIndex].name,
            newPokemonIndex: aiActivePokemonIndex
          })
        }
      }
    } else {
      // AI selects a move
      const selectedMove = selectAIMove(aiActivePokemon, playerActivePokemon)
      
      // Calculate damage
      const turnResult = battleTurn(aiActivePokemon, playerActivePokemon, selectedMove)
      
      // Apply damage
      playerActivePokemon.currentHP = Math.max(0, playerActivePokemon.currentHP - turnResult.damage)
      
      // Add to battle log
      battleLog.push({
        turn: battleLog.length + 1,
        attacker: 'ai',
        attackerName: aiActivePokemon.name,
        defenderName: playerActivePokemon.name,
        move: selectedMove.name,
        damage: turnResult.damage,
        effectiveness: turnResult.effectiveness,
        isCritical: turnResult.isCritical,
        effectivenessText: turnResult.effectivenessText,
        criticalText: turnResult.criticalText,
        playerPokemon: playerActivePokemonIndex,
        aiPokemon: aiActivePokemonIndex,
        playerHP: playerActivePokemon.currentHP,
        playerMaxHP: playerActivePokemon.maxHP,
        aiHP: aiActivePokemon.currentHP,
        aiMaxHP: aiActivePokemon.maxHP
      })
      
      // Check if player Pokemon fainted
      if (playerActivePokemon.currentHP === 0) {
        // Find next available player Pokemon
        let nextPlayerPokemonIndex = -1
        for (let i = 0; i < playerTeamClone.length; i++) {
          if (playerTeamClone[i].currentHP > 0) {
            nextPlayerPokemonIndex = i
            break
          }
        }
        
        // If found, switch to that Pokemon
        if (nextPlayerPokemonIndex !== -1) {
          playerActivePokemonIndex = nextPlayerPokemonIndex
          
          // Add switching to battle log
          battleLog.push({
            turn: battleLog.length + 1,
            action: 'switch',
            team: 'player',
            newPokemonName: playerTeamClone[playerActivePokemonIndex].name,
            newPokemonIndex: playerActivePokemonIndex
          })
        }
      }
    }
    
    // Switch turns
    isPlayerTurn = !isPlayerTurn
  }
  
  // Determine winner
  const winner = playerTeamClone.some(p => p.currentHP > 0) ? 'player' : 'ai'
  
  // Final team status
  const playerTeamStatus = playerTeamClone.map(pokemon => ({
    name: pokemon.name,
    id: pokemon.id,
    currentHP: pokemon.currentHP,
    maxHP: pokemon.maxHP,
    fainted: pokemon.currentHP === 0
  }))
  
  const aiTeamStatus = aiTeamClone.map(pokemon => ({
    name: pokemon.name,
    id: pokemon.id,
    currentHP: pokemon.currentHP,
    maxHP: pokemon.maxHP,
    fainted: pokemon.currentHP === 0
  }))
  
  return {
    battleLog,
    winner,
    playerTeamStatus,
    aiTeamStatus
  }
}
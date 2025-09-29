// Format Pokemon ID with leading zeros
export const formatPokemonId = (id) => {
    return `#${String(id).padStart(3, '0')}`
  }
  
  // Capitalize first letter of a string
  export const capitalize = (string) => {
    if (!string) return ''
    return string.charAt(0).toUpperCase() + string.slice(1)
  }
  
  // Format Pokemon types with proper styling
  export const getTypeColor = (type) => {
    const typeColors = {
      normal: '#A8A77A',
      fire: '#EE8130',
      water: '#6390F0',
      electric: '#F7D02C',
      grass: '#7AC74C',
      ice: '#96D9D6',
      fighting: '#C22E28',
      poison: '#A33EA1',
      ground: '#E2BF65',
      flying: '#A98FF3',
      psychic: '#F95587',
      bug: '#A6B91A',
      rock: '#B6A136',
      ghost: '#735797',
      dragon: '#6F35FC',
      dark: '#705746',
      steel: '#B7B7CE',
      fairy: '#D685AD'
    }
    
    return typeColors[type] || '#777'
  }
  
  // Format Pokemon stats for display
  export const formatStats = (stats) => {
    return stats.map(stat => {
      // Format stat name for display
      let statName = stat.stat.name
        .replace('special-attack', 'Sp. Atk')
        .replace('special-defense', 'Sp. Def')
        .replace('attack', 'Attack')
        .replace('defense', 'Defense')
        .replace('speed', 'Speed')
        .replace('hp', 'HP')
      
      // Calculate percentage for stat bar (max 255)
      const percentage = Math.min(100, (stat.base_stat / 255) * 100)
      
      // Determine color based on stat value
      let color = ''
      if (stat.base_stat < 50) color = '#ff7675'
      else if (stat.base_stat < 90) color = '#fdcb6e'
      else color = '#00b894'
      
      return {
        name: statName,
        value: stat.base_stat,
        percentage,
        color
      }
    })
  }
  
  // Convert decimeters to feet and inches
  export const heightToFeetInches = (heightInDecimeters) => {
    const heightInInches = heightInDecimeters * 3.937
    const feet = Math.floor(heightInInches / 12)
    const inches = Math.round(heightInInches % 12)
    return `${feet}'${inches}"`
  }
  
  // Convert hectograms to pounds
  export const weightToPounds = (weightInHectograms) => {
    const pounds = Math.round(weightInHectograms / 4.536)
    return `${pounds} lbs`
  }
  
  // Format ability name for display
  export const formatAbilityName = (abilityName) => {
    return abilityName
      .split('-')
      .map(capitalize)
      .join(' ')
  }
  
  // Format move name for display
  export const formatMoveName = (moveName) => {
    return moveName
      .split('-')
      .map(capitalize)
      .join(' ')
  }
  
  // Format timestamp for battle history display
  export const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp)
    const now = new Date()
    
    // Today
    if (date.toDateString() === now.toDateString()) {
      return `Today at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    }
    
    // Yesterday
    const yesterday = new Date(now)
    yesterday.setDate(yesterday.getDate() - 1)
    if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    }
    
    // Older
    return date.toLocaleDateString([], { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric'
    })
  }
  
  // Get RGB values from hex color
  export const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null
  }
  
  // Generate synthwave gradient based on pokemon type
  export const getSynthwaveGradient = (type) => {
    const baseColor = getTypeColor(type)
    const rgb = hexToRgb(baseColor)
    
    if (!rgb) return 'linear-gradient(45deg, #ff41a4, #00f0ff)'
    
    // Generate complementary-ish color for gradient
    const complement = {
      r: 255 - rgb.r,
      g: 255 - rgb.g,
      b: 255 - rgb.b
    }
    
    // Convert back to hex
    const complementHex = `#${complement.r.toString(16).padStart(2, '0')}${complement.g.toString(16).padStart(2, '0')}${complement.b.toString(16).padStart(2, '0')}`
    
    return `linear-gradient(45deg, ${baseColor}, ${complementHex})`
  }
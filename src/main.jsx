import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import { initializeApp } from './services/dbInitializer'

// Add the Press Start 2P font for retro feel
const fontLink = document.createElement('link')
fontLink.href = 'https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap'
fontLink.rel = 'stylesheet'
document.head.appendChild(fontLink)

// Initialize the database
initializeApp().then(() => {
  console.log('App initialization complete')
}).catch(error => {
  console.error('App initialization failed:', error)
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
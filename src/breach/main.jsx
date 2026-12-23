import React from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import './breach.css'
import './breachSite.css'
import App from './App.jsx'
import { tint } from '../components/dither.js'

tint([91, 157, 255]) // --accent in breach.css

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>)

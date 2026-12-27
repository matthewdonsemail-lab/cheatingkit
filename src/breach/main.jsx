import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '../index.css'
import './breach.css'
import './breachSite.css'
import App from './App.jsx'
import { startTracking } from '../components/track.js'
import { tint } from '../components/dither.js'

startTracking()
tint([91, 157, 255]) // --accent in breach.css

// The built pages already hold their text (vite.breach.config.js); in dev they start empty.
const root = document.getElementById('root')
const app = <React.StrictMode><App /></React.StrictMode>
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)

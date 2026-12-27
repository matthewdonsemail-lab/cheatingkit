import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '../index.css'
import './cyber.css'
import CyberPage from './CyberPage.jsx'
import { startTracking } from '../components/track.js'
import { tint } from '../components/dither.js'

startTracking()
tint([255, 138, 61]) // --accent in cyber.css

// The built page already holds its text (vite.cyber.config.js); in dev it starts empty.
const root = document.getElementById('root')
const app = <React.StrictMode><CyberPage /></React.StrictMode>
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)

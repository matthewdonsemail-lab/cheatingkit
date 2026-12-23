import React from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import './cyber.css'
import CyberPage from './CyberPage.jsx'
import { tint } from '../components/dither.js'

tint([255, 138, 61]) // --accent in cyber.css

createRoot(document.getElementById('root')).render(<React.StrictMode><CyberPage /></React.StrictMode>)

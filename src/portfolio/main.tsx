import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/alexandria/400.css'
import '@fontsource/alexandria/700.css'
import './portfolio.css'
import { Portfolio } from './Portfolio'

createRoot(document.getElementById('root')!).render(<StrictMode><Portfolio /></StrictMode>)

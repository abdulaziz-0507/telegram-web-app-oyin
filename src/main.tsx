import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import App from './app/App'
import './styles/global.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing app root')
createRoot(root).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter><App /></BrowserRouter>
    </MotionConfig>
  </StrictMode>,
)

import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './i18n.js'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense fallback={<div style={{color:'white', background:'#030610', height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.5rem'}}>Loading Application...</div>}>
      <App />
    </Suspense>
  </StrictMode>,
)

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// createRoot: tells React "this <div> is where the whole app lives".
// React then takes over the DOM from here on - we never touch the DOM
// manually again (except through refs, see App.jsx).
//
// StrictMode: a DEV-only helper. It double-runs effects and renders in
// development so React can catch bugs (e.g. effects that forget cleanup).
// You'll notice the fetch runs twice in dev - that's StrictMode on purpose.
// In production builds it does nothing.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

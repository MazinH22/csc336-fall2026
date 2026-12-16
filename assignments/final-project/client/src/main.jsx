// This is the entry point of the React application. It renders the main App component into the HTML document.

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Registers the service worker on supported browsers for web app functionality.
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker
            .register("/service-worker.js")
            .catch(error =>
                console.error("Service worker registration failed:", error)
            );
    });
}

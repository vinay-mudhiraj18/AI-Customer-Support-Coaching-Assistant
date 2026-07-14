import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#181A21',
            color: '#F2F1ED',
            border: '1px solid #262832',
            borderRadius: '10px',
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#4dab99', secondary: '#181A21' },
          },
          error: {
            iconTheme: { primary: '#C97B4A', secondary: '#181A21' },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)

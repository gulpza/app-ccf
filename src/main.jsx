import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import axios from 'axios'

// ทุก endpoint คืน JSON array ถ้าได้อย่างอื่น (ค่าว่าง, หน้า error, object) ให้ถือว่าผิดพลาด
axios.interceptors.response.use((response) => {
  if (!Array.isArray(response.data)) {
    throw new Error(`Invalid response from ${response.config.url}`)
  }
  return response
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

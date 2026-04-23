import React, { useEffect, useState, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './index.css'

// Import components
import { Header, Footer } from './components/Layout'
import { HomePage } from './pages/Home'
import { PredictPage } from './pages/Predict'
import { UploadPage } from './pages/Upload'
import { DashboardPage } from './pages/Dashboard'
import { apiClient } from './api/client'

const LoadingFallback = () => (
  <div style={{ padding: '50px', textAlign: 'center', fontSize: '18px', color: '#666' }}>
    Loading...
  </div>
)

function App() {
  const [apiStatus, setApiStatus] = useState('checking')

  useEffect(() => {
    const checkAPI = async () => {
      try {
        await apiClient.health()
        setApiStatus('connected')
      } catch {
        setApiStatus('disconnected')
      }
    }

    checkAPI()
    const interval = setInterval(checkAPI, 10000) // Check every 10s

    return () => clearInterval(interval)
  }, [])

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Suspense fallback={<LoadingFallback />}>
          <Header />
        </Suspense>

        {apiStatus === 'disconnected' && (
          <div className="bg-red-50 border-b border-red-200 px-4 py-3">
            <div className="max-w-7xl mx-auto">
              <p className="text-red-800">
                <strong>⚠️ Backend API is not connected.</strong> Make sure the backend is running on http://localhost:8000
              </p>
            </div>
          </div>
        )}

        <main className="flex-grow">
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/predict" element={<PredictPage />} />
              <Route path="/upload" element={<UploadPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
            </Routes>
          </Suspense>
        </main>

        <Suspense fallback={<div />}>
          <Footer />
        </Suspense>
      </div>
    </Router>
  )
}

export default App

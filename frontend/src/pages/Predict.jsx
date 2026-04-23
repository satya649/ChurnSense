import React, { useState } from 'react'
import { apiClient } from '../api/client'
import { RiskBadge, LoadingSpinner, ErrorAlert, SuccessAlert } from '../components/CommonComponents'
import { Gauge, MessageSquare, Mail } from 'lucide-react'

export function PredictPage() {
  const [formData, setFormData] = useState({
    customer_id: 'CUST001',
    customer_name: 'John Doe',
    message: 'I\'m considering switching to a competitor because your service has been unreliable lately.'
  })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.customer_id || !formData.customer_name || !formData.message) {
      setError('Please fill in all fields')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.predictSingle(formData)
      setResult(response.data)
      setError(null)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to get prediction. Make sure the backend is running.')
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">👤 Single Customer Prediction</h1>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Form */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-6">Customer Information</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Customer ID
                </label>
                <input
                  type="text"
                  name="customer_id"
                  value={formData.customer_id}
                  onChange={handleChange}
                  placeholder="e.g., CUST001"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Customer Name
                </label>
                <input
                  type="text"
                  name="customer_name"
                  value={formData.customer_name}
                  onChange={handleChange}
                  placeholder="e.g., John Doe"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Customer Message / Feedback
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Enter customer feedback here..."
                  rows="6"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Analyzing...' : '🔍 Predict Churn Risk'}
              </button>
            </form>
          </div>

          {/* Results */}
          <div>
            {error && <ErrorAlert message={error} />}

            {loading && <LoadingSpinner />}

            {result && !loading && (
              <div className="space-y-4">
                <SuccessAlert message="✅ Prediction complete!" />

                <div className="card">
                  <h3 className="text-lg font-bold mb-4">Customer Details</h3>
                  <div className="space-y-2 text-sm">
                    <div><span className="text-gray-600">ID:</span> {result.customer_id}</div>
                    <div><span className="text-gray-600">Name:</span> {result.customer_name}</div>
                    <div><span className="text-gray-600">Message:</span> {result.message}</div>
                  </div>
                </div>

                <div className="card">
                  <h3 className="text-lg font-bold mb-4">Risk Assessment</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Risk Level:</span>
                      <RiskBadge level={result.risk_level} />
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-600">Risk Score:</span>
                        <span className="font-bold">{result.risk_score}/100</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-gradient-to-r from-success to-danger"
                          style={{ width: `${result.risk_score}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <h3 className="text-lg font-bold mb-4">Sentiment Analysis</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Sentiment:</span>
                      <span className="font-medium">{result.sentiment_label}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Score:</span>
                      <span className="font-medium">{result.sentiment_score.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {result.warning_phrases && result.warning_phrases.length > 0 && (
                  <div className="card border-l-4 border-warning">
                    <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                      <span>⚠️</span> Warning Phrases
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.warning_phrases.map((phrase, idx) => (
                        <span key={idx} className="px-3 py-1 bg-warning bg-opacity-20 text-warning rounded-full text-sm font-medium">
                          {phrase}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="card bg-blue-50 border-l-4 border-primary">
                  <h3 className="text-lg font-bold mb-2 text-primary">Recommended Action</h3>
                  <p className="text-gray-700">{result.action}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

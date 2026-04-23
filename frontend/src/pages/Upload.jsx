import React, { useState } from 'react'
import { Upload as UploadIcon, Download, Eye } from 'lucide-react'
import { apiClient } from '../api/client'
import { LoadingSpinner, ErrorAlert, SuccessAlert, RiskBadge } from '../components/CommonComponents'
import { StatCard } from '../components/CommonComponents'

export function UploadPage() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    if (!selectedFile.name.endsWith('.csv')) {
      setError('Please select a CSV file')
      return
    }

    setFile(selectedFile)
    setError(null)

    // Read and preview CSV
    const reader = new FileReader()
    reader.onload = (event) => {
      const csv = event.target?.result
      const lines = csv.split('\n').slice(0, 11) // First 10 rows
      setPreview(lines)
    }
    reader.readAsText(selectedFile)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) {
      setError('Please select a file')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.predictCsv(file)
      setResults(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to process file')
    } finally {
      setLoading(false)
    }
  }

  const downloadSampleCSV = () => {
    const csv = `customer_id,customer_name,message
CUST001,John Doe,I'm considering switching to a competitor because your service has been unreliable lately.
CUST002,Jane Smith,Your support team was helpful! Very satisfied with the service.
CUST003,Bob Wilson,I've been with you for 5 years but the prices are getting too high. Need to cancel soon.
CUST004,Alice Johnson,Great experience overall. Love the customer service.
CUST005,Charlie Brown,Switching providers next month due to better competitor offers.`

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sample_customers.csv'
    a.click()
  }

  const downloadResults = () => {
    if (!results?.results) return

    const data = results.results
    const headers = ['Customer ID', 'Name', 'Risk Level', 'Risk Score', 'Sentiment', 'Action']
    const csv = [
      headers.join(','),
      ...data.map(r => [
        r.customer_id,
        r.customer_name,
        r.risk_level,
        r.risk_score,
        r.sentiment_label,
        r.action
      ].map(v => `"${v}"`).join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'churn_predictions.csv'
    a.click()
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">📤 CSV Upload & Bulk Prediction</h1>

        {!results ? (
          <div className="card mb-8">
            <h2 className="text-2xl font-bold mb-6">Upload CSV File</h2>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-700">
                <strong>Required Columns:</strong>
              </p>
              <ul className="text-sm text-gray-600 mt-2 space-y-1">
                <li>• <code>customer_id</code> - Unique customer identifier</li>
                <li>• <code>customer_name</code> - Customer name</li>
                <li>• <code>message</code> - Customer feedback/message</li>
              </ul>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-primary transition-colors">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-input"
                />
                <label htmlFor="file-input" className="cursor-pointer">
                  <UploadIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-700">
                    {file ? file.name : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">CSV files only</p>
                </label>
              </div>

              <div className="flex gap-4 justify-center">
                <button
                  type="submit"
                  disabled={loading || !file}
                  className="btn-primary disabled:opacity-50"
                >
                  {loading ? 'Processing...' : '🚀 Run Predictions'}
                </button>
                <button
                  type="button"
                  onClick={downloadSampleCSV}
                  className="btn-secondary"
                >
                  <Download className="w-4 h-4 inline mr-2" />
                  Sample CSV
                </button>
              </div>
            </form>

            {preview && (
              <div className="mt-8">
                <h3 className="text-lg font-bold mb-4">📋 Preview</h3>
                <div className="overflow-x-auto bg-gray-900 rounded-lg p-4">
                  <pre className="text-gray-100 text-xs whitespace-pre-wrap break-words">
                    {preview.join('\n')}
                  </pre>
                </div>
              </div>
            )}

            {error && <div className="mt-6"><ErrorAlert message={error} /></div>}
            {loading && <div className="mt-6"><LoadingSpinner /></div>}
          </div>
        ) : (
          <div className="space-y-8">
            <SuccessAlert message={`✅ Predictions complete for ${results.total_customers} customers!`} />

            {/* Stats */}
            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Total" value={results.total_customers} />
              <StatCard label="High Risk" value={results.high_risk_count} color="danger" />
              <StatCard label="Medium Risk" value={results.medium_risk_count} color="warning" />
              <StatCard label="Low Risk" value={results.low_risk_count} color="success" />
            </div>

            {/* Results Table */}
            <div className="card">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold">Results</h3>
                <button onClick={downloadResults} className="btn-secondary">
                  <Download className="w-4 h-4 inline mr-2" />
                  Download CSV
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold">Customer</th>
                      <th className="text-left py-3 px-4 font-semibold">ID</th>
                      <th className="text-left py-3 px-4 font-semibold">Risk</th>
                      <th className="text-left py-3 px-4 font-semibold">Score</th>
                      <th className="text-left py-3 px-4 font-semibold">Sentiment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.results.map((result, idx) => (
                      <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">{result.customer_name}</td>
                        <td className="py-3 px-4 text-sm text-gray-500">{result.customer_id}</td>
                        <td className="py-3 px-4">
                          <RiskBadge level={result.risk_level} />
                        </td>
                        <td className="py-3 px-4">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className="h-2 rounded-full bg-gradient-to-r from-success to-danger"
                              style={{ width: `${result.risk_score}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm">{result.sentiment_label}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* High Risk Customers */}
            {results.results.filter(r => r.risk_level === 'High').length > 0 && (
              <div className="card border-l-4 border-danger">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  🔴 High Risk Customers ({results.high_risk_count})
                </h3>
                <div className="space-y-4">
                  {results.results.filter(r => r.risk_level === 'High').slice(0, 5).map((customer, idx) => (
                    <div key={idx} className="p-4 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-lg">{customer.customer_name}</h4>
                        <span className="text-2xl font-bold text-danger">{customer.risk_score}%</span>
                      </div>
                      <p className="text-gray-600 text-sm mb-2">{customer.message}</p>
                      <p className="text-sm text-gray-700"><strong>Action:</strong> {customer.action}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => {
                setResults(null)
                setFile(null)
                setPreview(null)
              }}
              className="btn-secondary w-full"
            >
              Upload Another File
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

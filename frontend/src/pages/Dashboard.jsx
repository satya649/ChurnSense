import React, { useState, useEffect } from 'react'
import { BarChart3, PieChart, TrendingUp } from 'lucide-react'
import { Doughnut, Bar, Line } from 'react-chartjs-2'
import Chart from 'chart.js/auto'
import { StatCard, RiskBadge } from '../components/CommonComponents'

export function DashboardPage() {
  const [results, setResults] = useState(null)

  useEffect(() => {
    // In a real app, you'd fetch results from the previous upload/prediction
    // For now, we'll show sample data
    const sampleResults = {
      total_customers: 100,
      high_risk_count: 25,
      medium_risk_count: 35,
      low_risk_count: 40,
      results: [
        { customer_id: 'C001', customer_name: 'John Doe', risk_level: 'High', risk_score: 85, sentiment_score: -0.8, sentiment_label: 'Negative' },
        { customer_id: 'C002', customer_name: 'Jane Smith', risk_level: 'Low', risk_score: 15, sentiment_score: 0.9, sentiment_label: 'Positive' },
        { customer_id: 'C003', customer_name: 'Bob Wilson', risk_level: 'High', risk_score: 90, sentiment_score: -0.95, sentiment_label: 'Negative' },
        { customer_id: 'C004', customer_name: 'Alice Johnson', risk_level: 'Low', risk_score: 10, sentiment_score: 0.85, sentiment_label: 'Positive' },
        { customer_id: 'C005', customer_name: 'Charlie Brown', risk_level: 'Medium', risk_score: 55, sentiment_score: -0.3, sentiment_label: 'Negative' }
      ]
    }
    setResults(sampleResults)
  }, [])

  if (!results) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="card text-center py-12">
            <p className="text-gray-600">No results to display. Go to Upload or Predict page first.</p>
          </div>
        </div>
      </div>
    )
  }

  // Chart configurations
  const riskDistributionData = {
    labels: ['High Risk', 'Medium Risk', 'Low Risk'],
    datasets: [{
      data: [results.high_risk_count, results.medium_risk_count, results.low_risk_count],
      backgroundColor: ['#ef553b', '#ff9800', '#26a69a'],
      borderColor: '#ffffff',
      borderWidth: 2
    }]
  }

  const riskScoresData = {
    labels: results.results.map(r => r.customer_name.split(' ')[0]),
    datasets: [{
      label: 'Risk Score',
      data: results.results.map(r => r.risk_score),
      backgroundColor: results.results.map(r => {
        if (r.risk_level === 'High') return '#ef553b'
        if (r.risk_level === 'Medium') return '#ff9800'
        return '#26a69a'
      })
    }]
  }

  const sentimentData = {
    labels: results.results.map(r => r.customer_name.split(' ')[0]),
    datasets: [{
      label: 'Sentiment Score',
      data: results.results.map(r => (r.sentiment_score * 50) + 50),
      borderColor: '#667eea',
      backgroundColor: '#667eea20',
      tension: 0.4,
      fill: true
    }]
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">📊 Analytics Dashboard</h1>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Customers" value={results.total_customers} />
          <StatCard label="High Risk" value={results.high_risk_count} color="danger" />
          <StatCard label="Medium Risk" value={results.medium_risk_count} color="warning" />
          <StatCard label="Low Risk" value={results.low_risk_count} color="success" />
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Risk Distribution */}
          <div className="card">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <PieChart className="w-5 h-5" />
              Risk Distribution
            </h3>
            <div style={{ maxWidth: '300px', margin: '0 auto' }}>
              <Doughnut data={riskDistributionData} options={{
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                  legend: {
                    position: 'bottom'
                  }
                }
              }} />
            </div>
          </div>

          {/* Risk Score Bar Chart */}
          <div className="card">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Customer Risk Scores
            </h3>
            <Bar data={riskScoresData} options={{
              indexAxis: 'y',
              responsive: true,
              plugins: {
                legend: { display: false }
              },
              scales: {
                x: { beginAtZero: true, max: 100 }
              }
            }} />
          </div>
        </div>

        {/* Sentiment Trend */}
        <div className="card mb-8">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Sentiment Analysis
          </h3>
          <Line data={sentimentData} options={{
            responsive: true,
            plugins: {
              legend: { display: true }
            },
            scales: {
              y: {
                beginAtZero: true,
                max: 100,
                ticks: {
                  callback: function(value) {
                    return ((value - 50) / 50).toFixed(1)
                  }
                }
              }
            }
          }} />
        </div>

        {/* Results Table */}
        <div className="card">
          <h3 className="text-2xl font-bold mb-6">Detailed Results</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-4 px-4 font-semibold">Customer</th>
                  <th className="text-left py-4 px-4 font-semibold">ID</th>
                  <th className="text-left py-4 px-4 font-semibold">Risk Level</th>
                  <th className="text-left py-4 px-4 font-semibold">Risk Score</th>
                  <th className="text-left py-4 px-4 font-semibold">Sentiment</th>
                </tr>
              </thead>
              <tbody>
                {results.results.map((result, idx) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4 font-medium">{result.customer_name}</td>
                    <td className="py-4 px-4 text-sm text-gray-500">{result.customer_id}</td>
                    <td className="py-4 px-4">
                      <RiskBadge level={result.risk_level} />
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full bg-gradient-to-r from-success to-danger"
                            style={{ width: `${result.risk_score}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">{result.risk_score}%</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm">{result.sentiment_label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

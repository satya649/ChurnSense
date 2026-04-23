import React from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, Users, Upload, Zap, Shield, TrendingUp } from 'lucide-react'
import { StatCard } from '../components/CommonComponents'

export function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary via-secondary to-primary text-white">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Predict Customer Churn Before It Happens
          </h1>
          <p className="text-xl md:text-2xl opacity-90 mb-8 max-w-2xl mx-auto">
            ChurnSense uses AI and sentiment analysis to identify at-risk customers in real-time
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/predict"
              className="px-8 py-4 bg-white text-primary rounded-lg font-bold hover:shadow-xl transition-all"
            >
              Start Predicting
            </Link>
            <Link
              to="/upload"
              className="px-8 py-4 border-2 border-white text-white rounded-lg font-bold hover:bg-white hover:bg-opacity-10 transition-all"
            >
              Bulk Upload
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="card">
              <Shield className="w-12 h-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-3">Real-Time Analysis</h3>
              <p className="text-gray-600">
                Analyze customer messages instantly using advanced sentiment analysis and keyword detection.
              </p>
            </div>
            <div className="card">
              <TrendingUp className="w-12 h-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-3">ML Predictions</h3>
              <p className="text-gray-600">
                XGBoost-powered model trained on historical churn data for accurate predictions.
              </p>
            </div>
            <div className="card">
              <BarChart3 className="w-12 h-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-3">Rich Analytics</h3>
              <p className="text-gray-600">
                Interactive dashboards showing risk distributions, trends, and actionable insights.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-primary to-secondary rounded-2xl p-12 text-white">
          <h2 className="text-4xl font-bold mb-6">Ready to Reduce Churn?</h2>
          <p className="text-lg opacity-90 mb-8">
            Choose how you want to get started with ChurnSense
          </p>
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="bg-white bg-opacity-10 rounded-lg p-6">
              <Users className="w-8 h-8 mb-4" />
              <h3 className="text-xl font-bold mb-2">Single Prediction</h3>
              <p className="text-sm opacity-90 mb-4">
                Analyze one customer at a time with detailed insights
              </p>
              <Link
                to="/predict"
                className="inline-block px-4 py-2 bg-white text-primary rounded font-medium hover:shadow-lg"
              >
                Go to Predict
              </Link>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-6">
              <Upload className="w-8 h-8 mb-4" />
              <h3 className="text-xl font-bold mb-2">Bulk Upload</h3>
              <p className="text-sm opacity-90 mb-4">
                Upload CSV files for batch processing of multiple customers
              </p>
              <Link
                to="/upload"
                className="inline-block px-4 py-2 bg-white text-primary rounded font-medium hover:shadow-lg"
              >
                Go to Upload
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">Why ChurnSense?</h2>
          <div className="grid md:grid-cols-4 gap-8">
            <StatCard label="Accuracy" value="95%+" subtext="ML Model Performance" />
            <StatCard label="Processing" value="<1s" subtext="Per Prediction" color="success" />
            <StatCard label="Languages" value="Multiple" subtext="API & Web Interface" color="warning" />
            <StatCard label="Uptime" value="99.9%" subtext="Reliability" color="danger" />
          </div>
        </div>
      </section>
    </div>
  )
}

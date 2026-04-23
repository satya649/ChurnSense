import React from 'react'
import { BarChart3, AlertTriangle, TrendingUp, Users } from 'lucide-react'

export function StatCard({ icon: Icon, label, value, subtext, color = 'primary' }) {
  const colorClass = {
    primary: 'from-indigo-500 to-purple-600',
    danger: 'from-red-500 to-pink-600',
    warning: 'from-amber-400 to-orange-500',
    success: 'from-emerald-400 to-teal-500'
  }[color] || 'from-indigo-500 to-purple-600'

  return (
    <div className={`card bg-gradient-to-br ${colorClass} p-6 text-white border-none shadow-lg transform hover:scale-105 transition-all duration-300`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white text-opacity-80 text-sm font-medium uppercase tracking-wider">{label}</p>
          <p className="text-3xl font-extrabold mt-2">{value}</p>
          {subtext && <p className="text-white text-opacity-70 text-xs mt-1 italic">{subtext}</p>}
        </div>
        {Icon && <Icon className="w-12 h-12 text-white text-opacity-30" />}
      </div>
    </div>
  )
}

export function RiskBadge({ level }) {
  const config = {
    High: { bg: 'bg-red-100', text: 'text-red-800', icon: '🔴' },
    Medium: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: '🟡' },
    Low: { bg: 'bg-green-100', text: 'text-green-800', icon: '🟢' }
  }

  const { bg, text, icon } = config[level] || config.Low

  return (
    <span className={`${bg} ${text} px-3 py-1 rounded-full text-sm font-medium`}>
      {icon} {level} Risk
    </span>
  )
}

export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-8">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 bg-gradient-to-r from-primary to-secondary rounded-full animate-spin" />
        <div className="absolute inset-1 bg-white rounded-full" />
      </div>
    </div>
  )
}

export function ErrorAlert({ message }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
      <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
      <div>
        <h3 className="font-semibold text-red-800">Error</h3>
        <p className="text-red-700 text-sm mt-1">{message}</p>
      </div>
    </div>
  )
}

export function SuccessAlert({ message }) {
  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
      <div className="w-5 h-5 bg-green-500 rounded-full mt-0.5 flex-shrink-0" />
      <div>
        <h3 className="font-semibold text-green-800">Success</h3>
        <p className="text-green-700 text-sm mt-1">{message}</p>
      </div>
    </div>
  )
}

import type { LucideIcon } from 'lucide-react'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  change: string
  icon: LucideIcon
  color: string
  trend: 'up' | 'down'
}

function StatCard({
  title,
  value,
  change,
  icon: Icon,
  color,
  trend,
}: StatCardProps) {
  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition">

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{title}</p>

        <div className={`p-2 rounded-lg ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <h3 className="text-3xl font-bold text-white mt-4">
        {value}
      </h3>

      <div className="flex items-center gap-2 mt-3">
        {trend === 'up' ? (
          <TrendingUp size={16} className="text-green-400" />
        ) : (
          <TrendingDown size={16} className="text-red-400" />
        )}

        <span className={`text-xs ${
          trend === 'up' ? 'text-green-400' : 'text-red-400'
        }`}>
          {change}
        </span>

        <span className="text-xs text-gray-500">
          vs last week
        </span>
      </div>

    </div>
  )
}

export default StatCard
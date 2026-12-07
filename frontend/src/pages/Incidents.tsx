
import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  AlertCircle,
  Clock,
  CheckCircle,
  Search,
  Bot,
} from 'lucide-react'
import apiRequest from '../services/api'

export interface Incident {
  id: string
  project_id: string
  commit_sha: string | null
  title: string
  error_message: string
  status: string
  reproduction_status: string | null
  root_cause: string | null
  created_at: string
}

function Incidents({
  onSelectIncident,
}: {
  onSelectIncident: (incident: Incident) => void
}) {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchIncidents() {
      try {
        setLoading(true)
        setError('')
        const data = await apiRequest<Incident[]>('/incidents')
        setIncidents(data)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to load incidents'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchIncidents()
  }, [])

  const filteredIncidents = useMemo(() => {
    const query = search.toLowerCase()

    return incidents.filter((incident) =>
      [
        incident.title,
        incident.error_message,
        incident.status,
        incident.reproduction_status || '',
        incident.id,
        incident.project_id,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query)
    )
  }, [incidents, search])

  const detectedCount = incidents.filter(
    (incident) => incident.status.toLowerCase() === 'detected'
  ).length

  const verifiedCount = incidents.filter(
    (incident) => incident.status.toLowerCase() === 'verified'
  ).length

  const reproducedCount = incidents.filter(
    (incident) =>
      incident.reproduction_status?.toUpperCase() === 'REPRODUCED'
  ).length

  const statusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case 'verified':
        return 'bg-green-500/10 text-green-400'
      case 'detected':
        return 'bg-yellow-500/10 text-yellow-400'
      default:
        return 'bg-gray-500/10 text-gray-400'
    }
  }

  const formatDate = (value: string) => {
    const date = new Date(value)
    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleString()
  }

  return (
    <div className="space-y-7">

      <div>
        <h1 className="text-2xl font-bold text-white">Incidents</h1>
        <p className="text-gray-400 mt-2">
          Monitor and investigate repository incidents recorded by AutoSRE.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <AlertTriangle className="text-purple-400" size={23} />
          <p className="text-gray-400 text-sm mt-4">Total Incidents</p>
          <h2 className="text-white text-2xl font-bold mt-2">
            {incidents.length}
          </h2>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <AlertCircle className="text-yellow-400" size={23} />
          <p className="text-gray-400 text-sm mt-4">Detected</p>
          <h2 className="text-white text-2xl font-bold mt-2">
            {detectedCount}
          </h2>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <CheckCircle className="text-green-400" size={23} />
          <p className="text-gray-400 text-sm mt-4">Verified</p>
          <h2 className="text-white text-2xl font-bold mt-2">
            {verifiedCount}
          </h2>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <Bot className="text-blue-400" size={23} />
          <p className="text-gray-400 text-sm mt-4">Reproduced</p>
          <h2 className="text-white text-2xl font-bold mt-2">
            {reproducedCount}
          </h2>
        </div>

      </div>

      {/* Incident List */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6">

        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">

          <div>
            <h2 className="text-white font-semibold text-lg">
              Recorded Incidents
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              {filteredIncidents.length} incident(s) found
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="absolute left-3 top-3 text-gray-500"
              size={17}
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search incidents..."
              className="w-full bg-[#080d18] border border-gray-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white outline-none focus:border-purple-500"
            />
          </div>

        </div>

        {loading ? (
          <p className="text-gray-400 text-sm py-8 text-center">
            Loading incidents...
          </p>
        ) : error ? (
          <p className="text-red-400 text-sm py-8 text-center">
            {error}
          </p>
        ) : filteredIncidents.length === 0 ? (
          <p className="text-gray-400 text-sm py-8 text-center">
            No incidents found.
          </p>
        ) : (
          <div className="space-y-4">
            {filteredIncidents.map((incident) => (
              <div
                key={incident.id}
                className="border border-gray-800 rounded-xl p-5 hover:border-purple-500/40 transition"
              >
                <div className="flex flex-col lg:flex-row justify-between gap-5">

                  <div className="flex-1 min-w-0">

                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-white font-semibold">
                        {incident.title}
                      </h3>

                      <span
                        className={`text-xs px-2.5 py-1 rounded-full ${statusStyle(incident.status)}`}
                      >
                        {incident.status}
                      </span>
                    </div>

                    <p className="text-gray-400 text-sm mt-2 whitespace-pre-wrap break-words">
                      {incident.error_message}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 mt-3">
                      <span className="text-xs text-gray-500">
                        ID: {incident.id.slice(0, 8)}
                      </span>

                      <span className="text-xs text-gray-500">
                        Project: {incident.project_id.slice(0, 8)}
                      </span>

                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock size={13} />
                        {formatDate(incident.created_at)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-4 mt-3">
                      <span className="text-xs text-gray-400">
                        Reproduction: {incident.reproduction_status || 'Not available'}
                      </span>

                      {incident.commit_sha && (
                        <span className="text-xs text-gray-500">
                          Commit: {incident.commit_sha.slice(0, 8)}
                        </span>
                      )}
                    </div>

                    {incident.root_cause && (
                      <p className="text-sm text-purple-300 mt-3">
                        Root cause: {incident.root_cause}
                      </p>
                    )}

                  </div>

                  <div className="flex flex-col items-start lg:items-end gap-3">
                    <button
                      onClick={() => onSelectIncident(incident)}
                      className="flex items-center gap-2 text-purple-400 text-sm hover:text-purple-300"
                    >
                      <Bot size={16} />
                      View Details
                    </button>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  )
}

export default Incidents

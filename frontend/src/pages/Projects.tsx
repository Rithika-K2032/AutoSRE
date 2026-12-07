
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  FolderGit2,
  GitBranch,
  Activity,
  Plus,
  X,
} from 'lucide-react'
import apiRequest from '../services/api'

interface Project {
  id: string
  name: string
  repository_url: string
  default_branch: string | null
  commit_sha: string | null
  language: string | null
  framework: string | null
  status: string
}

interface Incident {
  id: string
  project_id: string
  status: string
}

function Projects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [connecting, setConnecting] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [repository, setRepository] = useState('')

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const [projectData, incidentData] = await Promise.all([
        apiRequest<Project[]>('/projects'),
        apiRequest<Incident[]>('/incidents'),
      ])

      setProjects(projectData)
      setIncidents(incidentData)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load project data'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  async function handleConnect(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setConnecting(true)
    setError('')

    try {
      await apiRequest('/projects/connect', {
        method: 'POST',
        body: JSON.stringify({
          repository_url: repository,
        }),
      })

      setRepository('')
      setShowForm(false)
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to connect repository'
      )
    } finally {
      setConnecting(false)
    }
  }

  const connectedProjects = projects.filter(
    (project) => project.status?.toLowerCase() === 'connected'
  ).length

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Projects</h1>
          <p className="text-gray-400 mt-2">
            Manage your connected GitHub repositories.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-500"
        >
          <Plus size={18} />
          Connect Project
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-lg p-4">
          {error}
        </div>
      )}

      {showForm && (
        <div className="bg-[#111827] border border-gray-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">
              Connect GitHub Repository
            </h2>

            <button
              onClick={() => setShowForm(false)}
              className="text-gray-400 hover:text-white"
            >
              <X size={22} />
            </button>
          </div>

          <form onSubmit={handleConnect} className="space-y-5">
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                GitHub Repository URL
              </label>

              <input
                type="url"
                value={repository}
                onChange={(e) => setRepository(e.target.value)}
                placeholder="https://github.com/username/repository"
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={connecting}
                className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-500 disabled:opacity-50"
              >
                {connecting ? 'Connecting...' : 'Connect Project'}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-700 text-white px-5 py-2.5 rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <FolderGit2 className="text-blue-400" size={22} />
          <p className="text-gray-400 text-sm mt-4">Total Projects</p>
          <h2 className="text-3xl font-bold text-white mt-2">
            {projects.length}
          </h2>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <Activity className="text-green-400" size={22} />
          <p className="text-gray-400 text-sm mt-4">Connected Projects</p>
          <h2 className="text-3xl font-bold text-white mt-2">
            {connectedProjects}
          </h2>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <Activity className="text-red-400" size={22} />
          <p className="text-gray-400 text-sm mt-4">Recorded Incidents</p>
          <h2 className="text-3xl font-bold text-white mt-2">
            {incidents.length}
          </h2>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-400">Loading projects...</p>
      ) : projects.length === 0 ? (
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 text-gray-400">
          No projects have been connected yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {projects.map((project) => {
            const projectIncidentCount = incidents.filter(
              (incident) => incident.project_id === project.id
            ).length

            return (
              <div
                key={project.id}
                className="bg-[#111827] border border-gray-800 rounded-xl p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <FolderGit2 className="text-blue-400" size={25} />
                    <h3 className="text-white font-semibold">
                      {project.name}
                    </h3>
                  </div>

                  <span className="text-xs text-gray-300 bg-gray-800 px-3 py-1 rounded-full">
                    {project.status || 'Unknown'}
                  </span>
                </div>

                <a
                  href={project.repository_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 mt-5 text-blue-400 text-sm break-all hover:underline"
                >
                  <GitBranch size={16} className="shrink-0" />
                  {project.repository_url}
                </a>

                <div className="text-gray-400 text-sm mt-4 space-y-2">
                  <p>Branch: {project.default_branch || 'Not available'}</p>
                  <p>Language: {project.language || 'Not detected'}</p>
                  <p>Framework: {project.framework || 'Not detected'}</p>
                </div>

                <div className="border-t border-gray-800 mt-5 pt-5">
                  <p className="text-xs text-gray-500">Recorded Incidents</p>
                  <p className="text-white font-semibold mt-1">
                    {projectIncidentCount}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Projects

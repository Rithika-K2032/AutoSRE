import { useState } from 'react'
import {
  FolderGit2,
  GitBranch,
  Activity,
  Plus,
  X,
} from 'lucide-react'

interface Project {
  name: string
  description: string
  repository: string
  status: string
  incidents: number
}

const initialProjects: Project[] = [
  {
    name: 'Payment Service',
    description: 'Handles payment processing and transactions.',
    repository: 'sample/payment-service',
    status: 'Healthy',
    incidents: 0,
  },
  {
    name: 'User Management API',
    description: 'Manages user authentication and profiles.',
    repository: 'sample/user-management',
    status: 'Degraded',
    incidents: 2,
  },
  {
    name: 'Notification Service',
    description: 'Handles email and application notifications.',
    repository: 'sample/notification-service',
    status: 'Failed',
    incidents: 1,
  },
]

function Projects() {
  const [projects, setProjects] = useState(initialProjects)
  const [showForm, setShowForm] = useState(false)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [repository, setRepository] = useState('')

  const handleConnect = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const newProject: Project = {
      name,
      description,
      repository,
      status: 'Not Checked',
      incidents: 0,
    }

    setProjects((previous) => [...previous, newProject])

    setName('')
    setDescription('')
    setRepository('')
    setShowForm(false)
  }

  const healthyProjects = projects.filter(
    (project) => project.status === 'Healthy'
  ).length

  const activeIssues = projects.reduce(
    (total, project) => total + project.incidents,
    0
  )

  return (
    <div className="space-y-8">

      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Projects</h1>
          <p className="text-gray-400 mt-2">
            Manage and monitor your connected applications.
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

      {/* Connect Project Form */}
      {showForm && (
        <div className="bg-[#111827] border border-gray-700 rounded-xl p-6">

          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">
              Connect New Project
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
                Project Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter project name"
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>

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

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Project Description
              </label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your application"
                required
                rows={3}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-500"
              >
                Connect Project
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

      {/* Project Statistics */}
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
          <p className="text-gray-400 text-sm mt-4">Healthy Projects</p>
          <h2 className="text-3xl font-bold text-white mt-2">
            {healthyProjects}
          </h2>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <Activity className="text-red-400" size={22} />
          <p className="text-gray-400 text-sm mt-4">Active Issues</p>
          <h2 className="text-3xl font-bold text-white mt-2">
            {activeIssues}
          </h2>
        </div>

      </div>

      {/* Project Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {projects.map((project) => (
          <div
            key={project.name}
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
                {project.status}
              </span>
            </div>

            <p className="text-gray-400 text-sm mt-5">
              {project.description}
            </p>

            <div className="flex items-center gap-2 mt-5 text-gray-400 text-sm break-all">
              <GitBranch size={16} className="shrink-0" />
              {project.repository}
            </div>

            <div className="border-t border-gray-800 mt-5 pt-5">
              <p className="text-xs text-gray-500">Active Incidents</p>
              <p className="text-white font-semibold mt-1">
                {project.incidents}
              </p>
            </div>
          </div>
        ))}

      </div>

    </div>
  )
}

export default Projects
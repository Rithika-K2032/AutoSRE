import {
  FolderGit2,
  Activity,
  AlertTriangle,
  ShieldCheck,
  Server,
  Cpu,
  Bot,
} from 'lucide-react'

import StatCard from '../components/StatCard'
import IncidentTable from '../components/IncidentTable'
import AIInvestigationPanel from '../components/AIInvestigationPanel'

function Dashboard() {
  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          Welcome to AutoSRE
        </h1>

        <p className="text-gray-400 mt-2">
          Your AI-powered infrastructure monitoring and recovery platform.
        </p>
      </div>

      {/* System Status */}
      <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/10 border border-blue-500/20 rounded-xl p-5 flex items-center justify-between">

        <div className="flex items-center gap-4">
          <div className="bg-green-500/10 p-3 rounded-xl">
            <Activity className="text-green-400" size={26} />
          </div>

          <div>
            <h3 className="text-white font-semibold">
              Monitoring System Active
            </h3>
            <p className="text-gray-400 text-sm mt-1">
              AutoSRE is monitoring your connected applications.
            </p>
          </div>
        </div>

        <span className="bg-green-500/10 text-green-400 px-3 py-2 rounded-full text-sm">
          ● Operational
        </span>
      </div>

      {/* Statistics */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-5">
          System Overview
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

          <StatCard
            title="Total Projects"
            value="12"
            change="+2.5%"
            icon={FolderGit2}
            color="bg-blue-500/10 text-blue-400"
            trend="up"
          />

          <StatCard
            title="Healthy Services"
            value="9"
            change="+12%"
            icon={ShieldCheck}
            color="bg-green-500/10 text-green-400"
            trend="up"
          />

          <StatCard
            title="Active Incidents"
            value="3"
            change="+1"
            icon={AlertTriangle}
            color="bg-red-500/10 text-red-400"
            trend="down"
          />

          <StatCard
            title="Successful Recoveries"
            value="24"
            change="+18%"
            icon={Activity}
            color="bg-purple-500/10 text-purple-400"
            trend="up"
          />

        </div>
      </div>

      {/* Lower Dashboard */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Incidents */}
        <div className="xl:col-span-2">
          <IncidentTable />
        </div>

        {/* AI Activity */}
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">

          <div className="flex items-center gap-3 mb-6">
            <div className="bg-purple-500/10 p-2 rounded-lg">
              <Bot className="text-purple-400" size={23} />
            </div>

            <div>
              <h3 className="text-white font-semibold">
                AI Automation
              </h3>
              <p className="text-gray-500 text-xs">
                Automated system activity
              </p>
            </div>
          </div>

          <div className="space-y-6">

            <div className="flex gap-3">
              <div className="bg-green-500/10 p-2 rounded-lg h-fit">
                <ShieldCheck size={17} className="text-green-400" />
              </div>

              <div>
                <p className="text-sm text-white">Recovery completed</p>
                <p className="text-xs text-gray-500 mt-1">
                  Sample API service restored
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  10 minutes ago
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="bg-blue-500/10 p-2 rounded-lg h-fit">
                <Bot size={17} className="text-blue-400" />
              </div>

              <div>
                <p className="text-sm text-white">AI analysis completed</p>
                <p className="text-xs text-gray-500 mt-1">
                  Root cause identified
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  25 minutes ago
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="bg-orange-500/10 p-2 rounded-lg h-fit">
                <Server size={17} className="text-orange-400" />
              </div>

              <div>
                <p className="text-sm text-white">Health check completed</p>
                <p className="text-xs text-gray-500 mt-1">
                  Application status checked
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  40 minutes ago
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="bg-purple-500/10 p-2 rounded-lg h-fit">
                <Cpu size={17} className="text-purple-400" />
              </div>

              <div>
                <p className="text-sm text-white">System analysis running</p>
                <p className="text-xs text-gray-500 mt-1">
                  Monitoring application resources
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  1 hour ago
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* LLM Investigation Engine */}
      <AIInvestigationPanel />

    </div>
  )
}

export default Dashboard